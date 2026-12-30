import type {ExerciseKey as Key} from './catalog'
import type {Policy} from './compatibility'
import type {Preferences} from './planner'
import type {Work,Plan,Target} from './migration'
import {labels,warmups,cooldowns,isMill,duration,addCooldown} from './extras.ts'
import {eligibleSlot,perSide} from './foundation.ts'
import {moderate,readiness,easeToday} from './readiness.ts'
import {dateKey,shift} from './week.ts'

export type Settings={home:boolean,groups:number[],full:boolean,minutes:number,level:number,rest:number,excluded:number[],warm:boolean,cool:boolean}
export const names=[...labels,'ساعد','کول','پایین کمر']
export const whole=[6,0,4,8,1,7,3,5,2,9]
const additions:Record<number,string[]>={
  8:['barbell-hip-thrust'],10:['dumbbell-reverse-curl','barbell-reverse-curl','ez-bar-reverse-curl'],
  11:['dumbbell-shrug','barbell-shrug','cable-shrug'],12:['back-extension','back-extension-machine','lying-back-extension']
}
const canonical=(id:Key,p:Policy)=>p.byId.get(id)?.id??id
export function groupFor(id:Key,p:Policy){
  const k=canonical(id,p)
  for(const [g,list] of Object.entries(additions))if(list.some(s=>'planfit:'+s===k))return Number(g)
  return p.muscles.get(k)
}
export const needs=(id:Key,p:Policy)=>p.needs.get(canonical(id,p))??[]
export const equipmentFor=(plan:Plan,p:Policy)=>[...new Set([...plan.before,...plan.ids,...plan.after].flatMap(id=>needs(id,p)))]
const fits=(id:Key,s:Settings,p:Policy,profileOnly=false)=>p.suggest&&!p.reason(id)&&
  needs(id,p).every(n=>(!s.home||n<6||n>=50)&&(profileOnly||!s.excluded.includes(n)))
export function choicesFor(g:number,s:Settings,p:Policy,profileOnly=false){
  const native=(p.expanded[g]??[]).map(([id])=>id)
  const more=(additions[g]??[]).map(slug=>('planfit:'+slug) as Key)
  return [...new Set([...native,...more].map(id=>canonical(id,p)))].filter(id=>eligibleSlot(id,g,false)&&fits(id,s,p,profileOnly))
}
export function activeGear(s:Settings,p:Policy){
  // A candidate contributes gear only if its entire kit is in the profile.
  // Temporary exclusions stay reversible and never widen the profile.
  return [...new Set((s.full?whole:s.groups).flatMap(g=>choicesFor(g,s,p,true).flatMap(id=>needs(id,p))))].sort((a,b)=>a-b)
}
export function initialSettings(plan:Plan|undefined,p:Policy,prefs:Preferences):Settings{
  if(plan?.creator)return {...plan.creator,home:!!prefs.home||plan.creator.home,rest:plan.rest,
    warm:plan.before.some(id=>!isMill(id)),cool:plan.after.some(id=>!isMill(id))}
  const groups=[...new Set((plan?.ids??[]).flatMap(id=>{
    const i=groupFor(id,p);return i!==undefined&&names[i]?[i]:[]
  }))]
  return {groups:groups.length?groups:whole,full:!groups.length||groups.length===whole.length,home:!!prefs.home,
    rest:plan?.rest??prefs.rest,minutes:prefs.min,level:prefs.level,excluded:[],
    warm:plan?plan.before.some(id=>!isMill(id)):true,cool:plan?plan.after.some(id=>!isMill(id)):true}
}
export const exerciseSeconds=(id:Key,plan:Plan,p:Policy)=>{
  const row=p.byId.get(id)
  if(id===551)return plan.foundation?.seconds??30
  if(row&&['cardio','sports'].includes(row.part))return 30
  return (plan.targetsById?.[id]?.reps??plan.reps)*4*(perSide(id)?2:1)
}
export function estimate(plan:Plan,p:Policy){
  let total=[...plan.before,...plan.after].reduce<number>((n,id)=>n+duration(plan,id),0)
  plan.ids.forEach((id,i)=>{
    const rest=plan.uniformRest?plan.rest:plan.foundation?.rest[id]??plan.rest
    total+=(exerciseSeconds(id,plan,p)+rest)*(plan.targetsById?.[id]?.sets??plan.sets)
    if(i===plan.ids.length-1)total-=rest
  })
  return Math.ceil(total/60)
}
export function lastSet(work:Work,id:Key,today:string){
  const from=dateKey(shift(new Date(today+'T12:00:00'),-27))
  const h=work.history.filter(h=>h.date>=from&&h.date<=today&&h.log.some(x=>x.id===id&&x.j))
    .sort((a,b)=>b.date.localeCompare(a.date))[0]
  if(!h)return
  const sets=h.log.filter(x=>x.id===id&&x.j)
  return {last:sets.at(-1)!,done:h.done,min:Math.min(...sets.map(x=>x.reps??0)),count:sets.length}
}
export type Context={work:Work,today:string,date:string,prefs:Preferences,policy:Policy,tired:number[]}
function target(id:Key,s:Settings,c:Context){
  const prev=lastSet(c.work,id,c.today)
  const base=[12,10,10,12,8][c.prefs.goal]??10
  const limited=prev&&(!prev.done||prev.last.rir===0||prev.min<base)
  return {sets:Math.min(s.level+2,c.prefs.returning?2:4,limited?Math.max(1,prev.count):4),
    reps:Math.max(1,limited?Math.min(base,prev.min||base):base)}
}
export function adapt(plan:Plan,c:Context){
  const adjusted=moderate(plan,readiness(c.work,c.policy,c.date),c.policy).plan
  return c.tired.length?easeToday(plan,adjusted,c.policy,c.tired):adjusted
}
export function withPhase(plan:Plan,phase:'before'|'after',on:boolean,p:Policy):Plan{
  const base={...plan,[phase]:plan[phase].filter(isMill)}
  if(!on)return base
  const ids=(phase==='before'?warmups:cooldowns)(base,p).ids.filter(id=>!p.reason(id))
  return phase==='before'?{...base,before:[...base.before,...ids]}:addCooldown(base,ids)
}
export function generateSession(s:Settings,c:Context,previous?:Plan){
  const {policy:p,prefs}=c
  const groups=s.full?whole:s.groups
  const missing:number[]=[]
  const ids:Key[]=[],targetsById:Record<string,Target>={}
  const seed:Plan={creator:s,ids,targetsById,before:previous?.before.filter(isMill)??[],after:previous?.after.filter(isMill)??[],
    treadmillMinutes:previous?.treadmillMinutes,rest:s.rest,sets:s.level+2,reps:10}
  if(!p.suggest||prefs.risk.length||!groups.length)return {missing:groups,plan:undefined}
  let budget=s.minutes*60+s.rest
  const lists=[...groups].sort((a,b)=>Number(prefs.focus.includes(b))-Number(prefs.focus.includes(a))).map(g=>{
    const rank=(id:Key)=>{
      const kit=needs(id,p)
      const style=[false,kit.some(n=>n<6),kit.some(n=>n>=12&&n<50),!kit.length][prefs.style??0]
      return Number(prefs.likes?.includes(Number(id))??false)*12+Number(previous?.ids.includes(id)??false)*6+
        Number(style??false)*4+Number(lastSet(c.work,id,c.today)?.done??false)*2+Number(!!p.byId.get(id)?.hd)+
        Number(prefs.goal===4&&!kit.length||prefs.goal===1&&kit.length>0)*2
    }
    const list=choicesFor(g,s,p).map(id=>({id,rank:rank(id)})).sort((a,b)=>b.rank-a.rank)
    return {g,list}
  })
  // Give each target an opportunity before assigning extra sets or accessories.
  function add(id:Key,first:boolean){
    const t=target(id,s,c)
    const cost=exerciseSeconds(id,{...seed,targetsById:{[id]:t}},p)+s.rest
    if(budget<cost||!first&&budget<cost*t.sets)return false
    const sets=first?1:t.sets
    budget-=cost*sets;ids.push(id);targetsById[id]={...t,sets}
    return true
  }
  for(const {g,list} of lists)if(!list.some(({id})=>!ids.includes(id)&&add(id,true)))missing.push(g)
  if(!ids.length)return {missing,plan:undefined}
  for(let n=2;n<=4;n++)for(const id of ids){
    const cost=exerciseSeconds(id,seed,p)+s.rest
    if(target(id,s,c).sets>=n&&budget>=cost){budget-=cost;targetsById[id]!.sets=n}
  }
  if(!s.full)for(const {list} of lists){
    if(ids.length>=10)break
    list.some(({id})=>!ids.includes(id)&&add(id,false))
  }
  const plan=withPhase(withPhase(seed,'before',s.warm,p),'after',s.cool,p)
  return {plan:adapt(plan,c),missing}
}
export type Phase='ids'|'before'|'after'
export function replacements(plan:Plan,phase:Phase,index:number,s:Settings,p:Policy){
  const id=plan[phase][index]!
  if(!p.suggest||isMill(id))return []
  const used=new Set([...plan.before,...plan.ids,...plan.after].map(x=>canonical(x,p)))
  if(phase!=='ids'){
    const related=plan.ids.flatMap(k=>{
      const single={...plan,ids:[k],before:[],after:[]}
      return (phase==='before'?warmups:cooldowns)(single,p).ids
    })
    const extra=phase==='before'?['marching-on-spot','walking','circles-arm-triceps','shoulder-external-and-internal-rotation','standing-hip-abduction']:
      ['standing-hamstring-stretch','standing-quadriceps-stretch','kneeling-lat-stretch','above-head-chest-stretch','seated-calf-stretch']
    const groups=plan.ids.map(k=>groupFor(k,p))
    const relevant=extra.filter((_,i)=>phase==='before'?i<2||groups.some(g=>g!==undefined&&(i===4?g>=6&&g<=9:g<=5)):
      groups.includes([7,6,4,0,9][i]!)).map(k=>('planfit:'+k) as Key)
    return [...new Set([...related,...relevant].map(k=>canonical(k,p)))].filter(k=>!used.has(k)&&fits(k,s,p))
  }
  const g=plan.foundation?.groups[id]??groupFor(id,p)
  if(g===undefined)return []
  return choicesFor(g,s,p).filter(k=>!used.has(k)&&(!plan.foundation||
    p.expanded[g]?.some(([key])=>key===k)&&eligibleSlot(k,g,plan.foundation.rest[id]===120)))
}
export function replaceExercise(plan:Plan,phase:Phase,index:number,id:Key,s:Settings,c:Context){
  if(!replacements(plan,phase,index,s,c.policy).includes(id))return plan
  const list=[...plan[phase]],old=list[index]!
  list[index]=id
  if(phase!=='ids')return {...plan,[phase]:list}
  const targets={...plan.targetsById}
  if(!list.includes(old))delete targets[old]
  const t=target(id,s,c)
  t.sets=Math.min(t.sets,plan.targetsById?.[old]?.sets??plan.sets)
  const single=adapt({...plan,ids:[id],targetsById:{[id]:t}},c)
  targets[id]=single.targetsById![id]!
  const next={...plan,ids:list,targetsById:targets}
  if(plan.creator){
    const limit=Math.max(s.minutes,estimate({...plan,before:[],after:[]},c.policy))
    const changed=targets[id]!
    while(estimate({...next,before:[],after:[]},c.policy)>limit){
      if(!changed.sets||changed.sets<=1)return plan
      changed.sets--
    }
  }
  return next
}
