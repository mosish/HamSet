import {equipmentMix,styleMatch} from './equipmentMix.ts'
import {assistance} from './coaching.ts'
import {availableAt} from './review.ts'
import {levelFor,rule,holdSeconds,homeGear,sameAction,swapAction} from './coaching.ts'
import type {ExerciseKey as Key} from './catalog'
import type {Policy} from './compatibility'
import type {Preferences} from './planner'
import type {Work,Plan,Target} from './migration'
import {labels,warmups,cooldowns,isMill,duration,addCooldown} from './extras.ts'
import {eligibleSlot,perSide} from './foundation.ts'
import {moderate,recoveryGuard,readiness,easeToday,workload,movementGroups} from './readiness.ts'
import {floorCalf,priority,lower,lowerExtras,pattern,dynamicCore,dose,recentSet} from './coach.ts'

export type Settings={home:boolean,groups:number[],full:boolean,minutes:number,level:number,rest:number,excluded:number[],warm:boolean,cool:boolean}
export const names=[...labels,'ساعد','کول','پایین کمر']
export const whole=[6,0,4,8,1,7,3,5,2,9]
const additions:Record<number,string[]>={
  0:['incline-dumbbell-bench-press','cable-crossover'],
  1:['standing-dumbbell-shoulder-press','dumbbell-bent-over-lateral-raise','band-lateral-raise'],
  2:['lying-dumbbell-tricep-extension','cable-rope-tricep-extension'],
  3:['dead-bug','bird-dog'],
  4:['incline-row','t-bar-row-machine','lat-pulldown-machine'],
  5:['dumbbell-hammer-curl','band-hammer-curl'],
  6:['landmine-squat','dumbbell-backward-lunge'],7:['dumbbell-stiff-leg-deadlift'],
  8:['barbell-hip-thrust'],10:['dumbbell-reverse-curl','barbell-reverse-curl','ez-bar-reverse-curl'],
  11:['dumbbell-shrug','barbell-shrug','cable-shrug'],12:['back-extension','back-extension-machine','lying-back-extension']
}
const canonical=(id:Key,p:Policy)=>p.byId.get(id)?.id??id
export function groupFor(id:Key,p:Policy){
  const k=canonical(id,p)
  if(rule(k))return rule(k)!.focus
  if(k===820)return 12
  if(k===floorCalf)return 9
  for(const [g,list] of Object.entries(additions))if(list.some(s=>'planfit:'+s===k))return Number(g)
  return p.muscles.get(k)
}
export const needs=(id:Key,p:Policy)=>p.needs.get(canonical(id,p))??[]
export const equipmentFor=(plan:Plan,p:Policy)=>[...new Set([...plan.before,...plan.ids,...plan.after].flatMap(id=>needs(id,p)))]
const fits=(id:Key,s:Settings,p:Policy,profileOnly=false)=>p.suggest&&availableAt(canonical(id,p),s.home)&&!p.reason(id)&&
  needs(id,p).every(n=>(!s.home||homeGear(n))&&(profileOnly||!s.excluded.includes(n)))
export function choicesFor(g:number,s:Settings,p:Policy,profileOnly=false){
  const native=(p.expanded[g]??[]).map(([id])=>id)
  if(g===12&&s.home)native.push(820)
  for(const [id,row] of p.byId){
    const r=rule(id)
    if(id===row.id&&r?.focus===g&&r.level<=s.level&&p.approved(id))native.push(id)
  }
  const more=(additions[g]??[]).map(slug=>('planfit:'+slug) as Key)
  return [...new Set([...native,...more,...(g===9?[floorCalf as Key]:[])].map(id=>canonical(id,p)))].filter(id=>(levelFor(id)??Infinity)<=s.level&&p.approved(id)&&(!rule(id)?.optIn||s.rest>=120)&&eligibleSlot(id,g,false)&&fits(id,s,p,profileOnly))
}
export function hamstringHint(s:Settings,p:Policy){
  const curl='planfit:standing-leg-curl'
  if(!s.home||!p.suggest||!p.approved(curl)||choicesFor(7,s,p).length)return
  if(p.reason(curl))return 'برای پشت ران، اگر به دیوار دسترسی داری آن را در تجهیزات پروفایل انتخاب کن تا پشت پا ایستاده با تکیه به دیوار در دسترس باشد.'
  if(s.excluded.includes(52))return 'برای پشت پا ایستاده، دیوار را در وسایل این جلسه دوباره انتخاب کن.'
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
  if(holdSeconds(id))return holdSeconds(id)!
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
export const lastSet=recentSet
export type Context={work:Work,today:string,date:string,prefs:Preferences,policy:Policy,tired:number[]}
function target(id:Key,s:Settings,c:Context){
  if(rule(id)?.optIn)return {sets:2,reps:id===29097?2:4}
  const prev=lastSet(c.work,id,c.today)
  const kind=pattern(id,groupFor(id,c.policy)??3,c.policy)
  const {reps:base,high}=dose(kind,s.level,c.prefs.goal)
  const limited=prev&&(!prev.done||prev.reserve===0||prev.min<base)
  const progress=!assistance(id)&&prev?.done&&prev.consistent&&prev.min>=base&&(prev.reserve??0)>=2
  const reps=limited?Math.min(base,prev.min||base):progress?Math.min(high,prev.min+1):base
  return {sets:Math.min(s.level+2,c.prefs.returning?2:4,limited?Math.max(1,prev.count):4,kind==='back'?3:4),reps}
}
export function adapt(plan:Plan,c:Context){
  const adjusted=moderate(plan,readiness(c.work,c.policy,c.date),c.policy).plan
  return c.tired.length?easeToday(plan,adjusted,c.policy,c.tired):adjusted
}
export function withPhase(plan:Plan,phase:'before'|'after',on:boolean,p:Policy):Plan{
  const base={...plan,[phase]:plan[phase].filter(isMill)}
  if(!on)return base
  const areas=plan.ids.map(k=>groupFor(k,p)??-1)
  const upper={...base,ids:base.ids.filter((_,i)=>!lower(areas[i]!))}
  const used=new Set([...base.ids,...base.before,...base.after].map(id=>canonical(id,p)))
  const legs=areas.some(lower)?lowerExtras(areas,phase==='before'):[]
  const torso=(phase==='before'?warmups:cooldowns)(upper,p).ids
  const candidates:Key[]=[]
  for(let i=0;i<Math.max(legs.length,torso.length);i++){
    if(i<legs.length)candidates.push(legs[i]!)
    if(i<torso.length)candidates.push(torso[i]!)
  }
  const ids=[...new Set(candidates.map(id=>canonical(id,p)))].filter(id=>p.suggest&&p.approved(id)&&availableAt(id,plan.creator?.home??p.home)&&!used.has(id)&&!p.reason(id,plan.creator))
  if(plan.creator)ids.splice(Math.min(6,Math.floor(plan.creator.minutes/5)))
  else if(areas.every(lower))ids.splice(6)
  return phase==='before'?{...base,before:[...base.before,...ids]}:addCooldown(base,ids)
}
function overlaps(a:string,b:string){
  return a===b||dynamicCore(a)&&dynamicCore(b)||
    (a==='splitSquat'&&b==='lunge')||(a==='lunge'&&b==='splitSquat')
}
export function generateSession(s:Settings,c:Context,previous?:Plan){
  const {policy:p,prefs}=c
  const groups=priority.filter(g=>(s.full?whole:s.groups).includes(g))
  const missing:number[]=[]
  const ids:Key[]=[],targetsById:Record<string,Target>={}
  const seed:Plan={creator:s,ids,targetsById,before:previous?.before.filter(isMill)??[],after:previous?.after.filter(isMill)??[],
    treadmillMinutes:previous?.treadmillMinutes,rest:s.rest,sets:s.level+2,reps:10}
  if(!p.suggest||prefs.risk.length||!groups.length)return {missing:groups,plan:undefined}
  const phases=()=>withPhase(withPhase(seed,'before',s.warm,p),'after',s.cool,p)
  const overhead=(plan:Plan)=>[...plan.before,...plan.after].reduce<number>((n,id)=>n+duration(plan,id),0)
  const limit=s.minutes*60+s.rest
  let budget=limit-overhead(seed),remainingSets=[14,22,24][s.level]??14
  const states=readiness(c.work,p,c.date)
  const weekly=workload(c.work.history.filter(h=>h.date<=c.today&&h.date<c.date&&Date.parse(c.date)-Date.parse(h.date)<7*86400000),p)
  const fatigued=(id:Key)=>movementGroups({...seed,ids:[id]},p).some(g=>{
    const v=weekly[g]!
    return c.tired.includes(g)||states[g]!.remaining>0||v.direct+v.assists*0.5>=8
  })
  // Rotate repeated accessories only among otherwise comparable choices.
  const recent=c.work.history.filter(h=>h.date<=c.today&&h.date<c.date&&
    Date.parse(c.date)-Date.parse(h.date)<=14*86400000)
    .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2)
  const lists=[...groups].sort((a,b)=>Number(prefs.focus.includes(b))-Number(prefs.focus.includes(a))).map(g=>{
    const options=choicesFor(g,s,p)
    const rank=(id:Key)=>{
      const kit=needs(id,p)
      const row=p.byId.get(id)!
      const style=styleMatch(prefs.style,kit)||prefs.style===3&&rule(id)?.bodyweight
      const kind=pattern(id,g,p)
      const grip=swapAction(id)
      const reverseCurl=grip==='reversePreacher'||grip==='reverseCurl'
      const rotate=!previous?.ids.includes(id)&&!c.tired.includes(-1)&&!fatigued(id)&&
        !rule(id)?.compound&&(reverseCurl||['uprightRow','pullover','straightPull','front','rear','lateral','shrug','hammer','fly','triceps','calf','abduction','sideBend','wristFlexion','wristExtension','bicycle'].includes(kind))&&
        recent.length===2&&recent.every(h=>h.done&&h.log.some(x=>x.j&&(!x.time||x.actual!==0)&&canonical(x.id,p)===id))&&
        recent.every(h=>!h.log.some(x=>x.j&&canonical(x.id,p)===id&&x.rir===0))&&
        !prefs.likes?.includes(Number(id))&&
        options.some(k=>k!==id&&sameAction(id,k)&&pattern(k,g,p)===kind&&!fatigued(k)&&!rule(k)?.optIn)
      // After two successful floor crunch sessions, offer alternating trunk work.
      const alternate=id==='planfit:bicycle-crunch'&&s.home&&s.minutes>=50&&!previous&&
        !prefs.likes?.includes(192)&&!c.tired.includes(-1)&&!fatigued(id)&&
        recent.length===2&&recent.every(h=>h.done&&!h.log.some(x=>x.id===id)&&
          h.log.some(x=>x.id===192&&x.j&&x.reps&&x.rir!==0)&&!h.log.some(x=>x.id===192&&x.rir===0))
      // Vary unweighted floor presses only after two comfortable sessions at the rep ceiling.
      const wide=id==='planfit:wide-push-up'&&s.home&&!previous&&options.includes(580)&&
        !prefs.likes?.includes(580)&&!c.tired.includes(-1)&&!fatigued(id)&&recent.length===2&&
        recent.every(h=>{
          const sets=h.log.filter(x=>x.id===580&&x.j)
          return h.done&&sets.length>0&&!h.log.some(x=>x.id===id)&&sets.every(x=>
            x.kg===0&&(x.rir??0)>=2&&(x.reps??0)>=dose('press',s.level,prefs.goal).high)
        })
      const technique=alternate||wide?2.5:kind==='lunge'&&id==='planfit:dumbbell-backward-lunge'?2:
        kind==='hinge'&&s.level>0&&groups.includes(12)?-2:kind==='legPress'?2:0
      const unilateral=s.minutes>=50&&s.level>0&&[1,4,5,8].includes(g)&&perSide(id)?1:0
      const compound=g<=4&&['row','pull','press'].includes(kind)&&g!==2?2:0
      // Break ties on fresh sessions without displacing a preference or a progressing lift.
      const fresh=!previous&&!recent.length&&!prefs.returning&&!c.tired.length&&!fatigued(id)
      const guided=prefs.goal===2&&row.equipment==='machine'&&rule(id)?.level!==2
      const coordination=prefs.goal===3&&s.minutes>=50&&s.level>0&&
        (perSide(id)||['stepUp','stability','lunge'].includes(kind))
      const simple=prefs.goal===4&&(!kit.length||kit.every(k=>k===54))
      const fitBonus=fresh&&(guided||coordination||simple)?0.75:0
      return technique+fitBonus-Number(rotate)*2.5+unilateral+compound-Number(kind==='rotation')*3-Number(fatigued(id))*5+Number(!!p.byId.get(id)?.hd)*2+Number(kit.length>0&&prefs.goal!==4)+Number(prefs.likes?.includes(Number(id))??false)*12+Number(previous?.ids.includes(id)??false)*6+
        Number(style??false)*4+Number(lastSet(c.work,id,c.today)?.done??false)*2+Number(!!p.byId.get(id)?.hd)+
        Number(prefs.goal===4&&!kit.length||prefs.goal===1&&kit.length>0)*2
    }
    const list=options.map(id=>({id,rank:rank(id)})).sort((a,b)=>b.rank-a.rank)
    return {g,list}
  })
  const mix=equipmentMix(c.work.history,c.date,id=>needs(id,p))
  function ranked(list:{id:Key,rank:number}[]){
    if(s.home||previous||prefs.returning||prefs.style===3||c.tired.length||groups.length===1&&prefs.style!==2)return list
    // Keep each movement pattern in its original position. Only reorder peers.
    const peers=new Map<string,typeof list>()
    const key=(x:typeof list[number])=>x.rank+':'+pattern(x.id,groupFor(x.id,p)!,p)
    for(const x of list){
      const k=key(x)
      if(!peers.has(k))peers.set(k,[])
      peers.get(k)!.push(x)
    }
    for(const group of peers.values())group.sort((a,b)=>mix.score(needs(b.id,p))-mix.score(needs(a.id,p)))
    return list.map(x=>peers.get(key(x))!.shift()!)
  }
  // Give each target an opportunity before assigning extra sets or accessories.
  function add(id:Key,first:boolean){
    if(rule(id)?.optIn&&(fatigued(id)||s.rest<120||c.tired.includes(-1)))return false
    const t=target(id,s,c)
    const cost=exerciseSeconds(id,{...seed,targetsById:{[id]:t}},p)+s.rest
    if(!remainingSets||budget<cost)return false
    const before=overhead(phases())
    ids.push(id)
    const available=budget+before-overhead(phases())
    const sets=Math.min(remainingSets,first?1:t.sets,Math.floor(available/cost))
    if(sets<1){ids.pop();return false}
    budget=available-cost*sets
    remainingSets-=sets
    mix.include(needs(id,p))
    targetsById[id]={...t,sets}
    return true
  }
  for(const {g,list} of lists)if(!ranked(list).some(({id})=>!ids.includes(id)&&add(id,true)))missing.push(g)
  if(!ids.length)return {missing,plan:undefined}
  for(let n=2;n<=4;n++)for(const id of ids){
    const cost=exerciseSeconds(id,seed,p)+s.rest
    if(remainingSets&&target(id,s,c).sets>=n&&budget>=cost){remainingSets--;budget-=cost;targetsById[id]!.sets=n}
  }
  // A time budget is a ceiling. Add at most one complementary pattern per
  // group, never another variant of a movement already prescribed.
  if(!s.full&&!prefs.returning&&!c.tired.includes(-1))for(const {g,list} of lists){
    if(ids.length>=Math.min(8,groups.length+2))break
    const primary=ids.filter(id=>groupFor(id,p)===g)
    const volume=weekly[p.muscles.get(primary[0]!)??g]
    if(volume&&volume.direct+volume.assists*0.5>=8)continue
    if(!primary.length||states[p.muscles.get(primary[0]!)??g]?.remaining||c.tired.includes(g))continue
    if(primary.some(fatigued))continue
    const kinds=primary.map(id=>pattern(id,g,p))
    const complementary=g===3&&kinds.some(dynamicCore)
      ?[...list].sort((a,b)=>Number(['stability','hold'].includes(pattern(b.id,g,p)))-Number(['stability','hold'].includes(pattern(a.id,g,p))))
      :ranked(list)
    complementary.some(({id})=>{
      const kind=pattern(id,g,p)
      if(fatigued(id)||kinds.some(other=>overlaps(kind,other))||!p.byId.get(id)?.hd)return false
      if(groups.length>=4&&lower(g)&&!['lunge','kick','curl','abduction'].includes(kind))return false
      if((kind==='squat'&&kinds.includes('legPress'))||(kind==='legPress'&&kinds.includes('squat')))return false
      return !ids.includes(id)&&add(id,false)
    })
  }
  ids.sort((a,b)=>{
    const rank=(k:Key)=>rule(k)?.optIn?-1:pattern(k,groupFor(k,p)!,p)==='lunge'?2.5:priority.indexOf(groupFor(k,p)!)
    return rank(a)-rank(b)
  })
  const plan=phases()
  const adjusted=adapt(plan,c)
  // Limit additional direct work when recent volume is already high.
  for(const id of adjusted.ids){
    const group=p.muscles.get(id)
    const v=group===undefined?undefined:weekly[group]
    const t=adjusted.targetsById?.[id]
    if(v&&t?.sets&&v.direct+v.assists*0.5>=8)t.sets=Math.min(t.sets,2)
  }
  return {plan:adjusted,missing}
}
export type Phase='ids'|'before'|'after'
export function replacements(plan:Plan,phase:Phase,index:number,s:Settings,p:Policy,c?:Context){
  const id=plan[phase][index]!
  if(!p.suggest||isMill(id))return []
  const used=new Set([...plan.before,...plan.ids,...plan.after].map(x=>canonical(x,p)))
  if(phase!=='ids'){
    const areas=plan.ids.map(k=>groupFor(k,p)??-1)
    if(areas.every(lower))return lowerExtras(areas,phase==='before').map(k=>canonical(k,p)).filter(k=>p.approved(k)&&!rule(k)?.optIn&&!used.has(k)&&fits(k,s,p))
    const related=plan.ids.flatMap(k=>{
      const single={...plan,ids:[k],before:[],after:[]}
      return (phase==='before'?warmups:cooldowns)(single,p).ids
    })
    const extra=phase==='before'?['marching-on-spot','walking','circles-arm-triceps','shoulder-external-and-internal-rotation','stepback-handraise']:
      ['standing-hamstring-stretch','standing-quadriceps-stretch','kneeling-lat-stretch','above-head-chest-stretch','seated-calf-stretch']
    const groups=plan.ids.map(k=>groupFor(k,p))
    const relevant=extra.filter((_,i)=>phase==='before'?i<2||groups.some(g=>g!==undefined&&(i===4?g>=6&&g<=9:g<=5)):
      groups.includes([7,6,4,0,9][i]!)).map(k=>('planfit:'+k) as Key)
    return [...new Set([...related,...relevant].map(k=>canonical(k,p)))].filter(k=>p.approved(k)&&!rule(k)?.optIn&&!used.has(k)&&fits(k,s,p))
  }
  const g=plan.foundation?.groups[id]??groupFor(id,p)
  if(g===undefined)return []
  const recovery=c&&readiness(c.work,p,c.date)
  const allowed=recovery&&recoveryGuard(p,recovery,c?.tired)
  const original=pattern(id,g,p)
  const score=(k:Key)=>Number(original===pattern(k,g,p))*10+
    Number(needs(k,p).some(n=>needs(id,p).includes(n)))*3+Number(!!p.byId.get(k)?.hd)+
    Number(perSide(id)===perSide(k))-Number(!!c&&movementGroups({...plan,ids:[k]},p).some(i=>recovery?.[i]?.remaining||c.tired.includes(i)))*4+Number(!!c&&!!lastSet(c.work,k,c.today)?.done)*2
  const others=plan.ids.filter((key,i)=>i!==index&&groupFor(key,p)===g)
  return choicesFor(g,s,p).filter(k=>!rule(k)?.optIn&&!used.has(k)&&
    sameAction(canonical(id,p),k)&&(!allowed||allowed(id,k))&&
    (!plan.creator||!others.some(x=>overlaps(pattern(x,g,p),pattern(k,g,p))))&&(!plan.foundation||
    p.expanded[g]?.some(([key])=>key===k)&&eligibleSlot(k,g,plan.foundation.rest[id]===120))).sort((a,b)=>score(b)-score(a))
}
export function replaceExercise(plan:Plan,phase:Phase,index:number,id:Key,s:Settings,c:Context){
  if(!replacements(plan,phase,index,s,c.policy,c).includes(id))return plan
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
    const limit=Math.max(s.minutes,estimate(plan,c.policy))
    const changed=targets[id]!
    while(estimate(next,c.policy)>limit){
      if(!changed.sets||changed.sets<=1)return plan
      changed.sets--
    }
  }
  return next
}
