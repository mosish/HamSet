import {activation} from './activation.ts'
import {rule} from './coaching.ts'
import type {ExerciseKey} from './catalog'
import type {Plan,Work} from './migration'
import type {Policy} from './compatibility'
import {labels} from './extras.ts'

const days=(key:string)=>Date.parse(key+'T00:00:00Z')/86400000
type Lift={date:string,id:ExerciseKey,title:string,kg:number,reps:number,previous?:number}
type State={label:string,date?:string,sets:number,assists:number,remaining:number,window:number,lift?:Lift}
function involved(policy:Policy,id:ExerciseKey){
  const row=policy.byId.get(id)
  if(!row)return []
  const group=policy.muscles.get(row.id)??(row.part==='lower_back'?4:undefined)
  if(rule(row.id)&&group!==undefined){
    const act=activation(row)
    return [...new Set([group,...act.primary,...act.secondary].filter(n=>n<10))]
  }
  const name=row.name.toLowerCase()
  if(group==null&&row.part==='leg'){
    if(/calf/.test(name))return [9]
    if(/leg curl|deadlift/.test(name))return [7,8]
    if(/glute|hip thrust|bridge/.test(name))return [8,7]
    if(/squat|lunge|leg press/.test(name))return [6,8]
  }
  if(group==null||group>9)return []
  if(group===0&&/press|push.?up/.test(name))return [0,2,1]
  if(group===1&&/press/.test(name))return [1,2]
  if(group===4&&/row|pulldown|pull.up|chin.up/.test(name))return [4,5]
  if(group===6&&/press|squat|lunge/.test(name))return [6,8]
  if(group===7&&/deadlift/.test(name))return [7,8,4]
  if(group===8&&/bridge|hip thrust/.test(name))return [8,7]
  return [group]
}

// Calendar-day planning heuristic. Logs have no reliable time-of-day or velocity.
export function readiness(work:Work,policy:Policy,key:string){
  const states:State[]=labels.map(label=>({label,sets:0,assists:0,remaining:0,window:0}))
  const lifts=new Map<string,Lift>()
  const today=days(key)
  const sessions=work.run?[...work.history,work.run]:[...work.history]
  for(const session of sessions.filter(h=>days(h.date)<=today).sort((a,b)=>a.date.localeCompare(b.date))){
    for(const s of session.log){
      if(!s.j||s.time&&s.actual===0)continue
      const row=policy.byId.get(s.id)
      if(!row||['cardio','sports','mobility'].includes(row.part))continue
      const groups=involved(policy,row.id)
      groups.forEach((g,i)=>{
        const m=states[g]!
        if(m.date!==session.date){m.date=session.date;m.sets=0;m.assists=0}
        if(i)m.assists++
        else m.sets++
        const window=m.sets+m.assists*0.5>=8?3:2
        const remaining=window-(today-days(session.date))
        if(remaining>=m.remaining){m.remaining=remaining;m.window=window}
      })
      if(!groups.length||s.time||!s.kg||!s.reps)continue
      const k=row.id+':'+s.reps,old=lifts.get(k)
      if(old?.date===session.date&&old.kg>=s.kg)continue
      const lift={id:row.id,title:row.title,date:session.date,kg:s.kg,reps:s.reps,
        previous:old?.date===session.date?old.previous:old?.kg}
      lifts.set(k,lift)
      const m=states[groups[0]!]!
      if(m.lift?.date!==lift.date||lift.previous||!m.lift?.previous)m.lift=lift
    }
  }
  return states
}
export function moderate(p:Plan,states:State[],policy:Policy){
  const affected=new Set<string>(),targetsById={...p.targetsById}
  const raise={...p.foundation?.raise}
  let seconds=p.foundation?.seconds??30
  if(policy.suggest)for(const id of p.ids){
    const row=policy.byId.get(id)
    if(!row||['cardio','sports','mobility'].includes(row.part))continue
    const active=involved(policy,id).map(g=>states[g]!).filter(m=>m.remaining>0)
    if(!active.length)continue
    const target=targetsById[id],sets=target?.sets??p.sets
    if(p.foundation){delete raise[id];if(id===551)seconds=20}
    if(sets<=1&&!p.foundation)continue
    const lower=active.some(m=>m.lift?.id===row.id&&m.lift.date===m.date&&m.lift.previous&&m.lift.kg<m.lift.previous)
    const count=lower||active.some(m=>m.remaining>=2)?Math.max(1,Math.floor(sets/2)):Math.max(1,sets-1)
    targetsById[id]={...target,sets:count,...(p.foundation&&target?.reps?{reps:Math.min(target.reps,p.foundation.rest[id]===120?8:10)}:{})}
    for(const m of active)affected.add(m.label)
  }
  return {plan:affected.size?{...p,targetsById,...(p.foundation?{foundation:{...p.foundation,raise,seconds}}:{})}:p,affected:[...affected]}
}

// This edit is local to the selected workout. Never stack reductions for
// multiple groups of the same movement, or apply a second recovery cut.
export function easeToday(original:Plan,adjusted:Plan,policy:Policy,groups:number[]){
  const targets={...adjusted.targetsById},changed:ExerciseKey[]=[]
  const raise={...adjusted.foundation?.raise}
  for(const id of adjusted.ids){
    if(!groups.includes(-1)&&!involved(policy,id).some(g=>groups.includes(g)))continue
    const base=original.targetsById?.[id]?.sets??original.sets
    const target=targets[id],sets=target?.sets??adjusted.sets
    const reduced=Math.min(sets,Math.max(1,base-1))
    targets[id]={...target,sets:reduced,...(adjusted.foundation&&target?.reps?{reps:Math.min(target.reps,adjusted.foundation.rest[id]===120?8:10)}:{})}
    delete raise[id]
    changed.push(id)
  }
  return {...adjusted,targetsById:targets,...(adjusted.foundation?{foundation:{...adjusted.foundation,raise,seconds:changed.includes(551)?20:adjusted.foundation.seconds}}:{}),changed}
}

export function workload(entries:Work['history'],policy:Policy){
  const result=labels.map(label=>({label,direct:0,assists:0,partial:0,days:new Set<string>()}))
  for(const h of entries)for(const step of h.log){
    if(!step.j||step.time&&step.actual===0)continue
    const item=policy.byId.get(step.id)
    if(!item||['cardio','sports','mobility'].includes(item.part))continue
    involved(policy,item.id).forEach((group,i)=>{
      const m=result[group]!
      if(i)m.assists++
      else {m.direct++;if(!h.done)m.partial++}
      m.days.add(h.date)
    })
  }
  return result
}
export function movementGroups(plan:Plan,policy:Policy){
  return [...new Set(plan.ids.flatMap(id=>involved(policy,id)))]
}

// Do not add work for a recovering muscle that the original movement spared.
// Shared fatigue is handled by the existing set and load adjustments.
export function recoveryGuard(p:Policy,states:State[],tired:number[]=[]){
  return (from:ExerciseKey,to:ExerciseKey)=>{
    const original=involved(p,from)
    return involved(p,to).every(g=>original.includes(g)||(!states[g]?.remaining&&!tired.includes(g)&&!tired.includes(-1)))
  }
}
