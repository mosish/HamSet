import {assistance,neckPress,pressWarmup} from './coaching.ts'
import {loadHint} from './coach.ts'
import {perSide} from './foundation.ts'
import {duration} from './extras.ts'
import type {ExerciseKey} from './catalog'
import type {Work,Run,Step,Plan} from './migration'

export const seconds=(r:Run,now:number)=>Math.floor((r.elapsed+(r.since?Math.max(0,now-r.since):0))/1000)
export const remaining=(r:Run,now:number)=>Math.max(0,Math.ceil(Number(r.until)-seconds(r,now)))
import {holdSeconds,rule} from './coaching.ts'
export function begin(w:Work,p:Plan,timed:(id:ExerciseKey)=>boolean,now:number):Work{
  if(w.run)throw Error('Already running')
  const q:Step[]=[]
  const date=new Date(now-new Date(now).getTimezoneOffset()*60000).toISOString().slice(0,10)
  const spec=p.foundation?.date===date&&w.program?.id==='foundation'?p.foundation:undefined
  const stretch=(id:ExerciseKey)=>q.push({id,time:duration(p,id)})
  p.before.forEach(stretch)
  if(p.ids.includes(neckPress))for(const id of pressWarmup)if(!p.before.includes(id))stretch(id)
  for(const id of p.ids){
    const target=p.targetsById?.[id]
    let kg=0
    for(const h of spec||p.creator?w.history.filter(h=>h.date<=date).sort((a,b)=>b.date.localeCompare(a.date)):w.history){
      const last=[...h.log].reverse().find(x=>x.id===id&&x.kg!==undefined)
      if(last){kg=last.kg!;break}
    }
    if(assistance(id))kg=0
    else if(p.creator)kg=loadHint(w,id,date,target?.sets??p.sets,target?.reps??p.reps)??0
    for(let j=1;j<=(target?.sets??p.sets);j++)q.push({id,j,kg,reps:target?.reps??p.reps,time:holdSeconds(id)??(timed(id)?(id===551?p.foundation?.seconds??30:30):0),
      ...(p.creator?{coached:true}:{}),
      ...((p.creator||rule(id)?.side)&&perSide(id)?{eachSide:true}:{}),
      ...(p.foundation&&!p.uniformRest?{restAfter:p.foundation.rest[id]}:{}),
      ...(!assistance(id)&&spec?.raise[id]&&j===1&&target?.sets===p.sets?{raiseFrom:spec.raise[id]}:{})})
  }
  p.after.forEach(stretch)
  if(!q.length)throw Error('Empty plan')

  return {...w,run:{...(spec?{slot:spec.slot}:{}),date,q,log:[],i:0,rest:p.rest,resting:false,elapsed:0,since:now,until:q[0]!.time}}
}
export type Action='pause'|'resume'|'finish'|'complete'|'skip'|'extend'|'endRest'
export type SetValues={kg:number,reps:number,rir?:number,assistKg?:number}
export function transition(w:Work,action:Action,now:number,values?:SetValues):Work{
  if(!w.run)throw Error('Missing session')
  const r={...w.run,q:[...w.run.q],log:[...w.run.log]}
  const sec=seconds(r,now),x=r.q[r.i]!
  function finish():Work{
    const h={...(r.slot?{slot:r.slot}:{}),date:r.date,log:r.log,sec,total:r.q.length,done:r.log.length===r.q.length}
    return {...w,run:null,history:r.log.length?[h,...w.history]:w.history}
  }
  if(action==='finish')return finish()
  if(action==='resume')return {...w,run:{...r,since:r.since||now}}
  if(!r.since)throw Error('Paused')
  if(action==='pause')return {...w,run:{...r,since:0,elapsed:r.elapsed+Math.max(0,now-r.since)}}
  if(r.resting){
    if(action==='extend')r.until=Math.max(sec,Number(r.until))+15
    else if(action==='endRest'){r.resting=false;r.until=sec+Number(x.time)}
    else throw Error('Resting')
    return {...w,run:r}
  }
  if(action!=='complete'&&action!=='skip')throw Error('Invalid action')
  if(action==='complete'){
    const entry={...x,actual:x.time?Math.max(0,Math.min(x.time,x.time+sec-Number(r.until))):0}
    if(x.j&&!x.time){
      if(!values||!Number.isFinite(values.kg)||values.kg<0||!Number.isSafeInteger(values.reps)||values.reps<1)throw Error('Invalid set')
      if(values.rir!==undefined&&(!Number.isInteger(values.rir)||values.rir<0||values.rir>10))throw Error('Invalid RIR')
      const mode=assistance(x.id)
      if(mode&&values.kg!==0)throw Error('Assistance is not resistance')
      if(mode==='machine'?(values.assistKg===undefined||!Number.isFinite(values.assistKg)||values.assistKg<0):values.assistKg!==undefined)
        throw Error('Invalid assistance')
      Object.assign(entry,values)
    }
    r.log.push(entry)
  }
  // Skipping a prerequisite skips the press, without touching other exercises or saved plans.
  if(!x.j&&pressWarmup.includes(x.id)&&(action==='skip'||remaining(r,now)>0))
    r.q=r.q.filter((step,i)=>i<=r.i||step.id!==neckPress)
  if(++r.i===r.q.length)return finish()
  const next=r.q[r.i]!
  if(values&&action==='complete'&&x.id===next.id&&next.j)r.q[r.i]={...next,kg:values.kg,...(values.assistKg!==undefined?{assistKg:values.assistKg}:{})}
  r.resting=Boolean(action==='complete'&&x.j&&next.j&&r.rest)
  r.until=sec+(r.resting?(x.restAfter??r.rest):Number(next.time))
  return {...w,run:r}
}

// Within an open player, wall-clock adjustments must not change the measured duration.
export function playerClock(run:Run,wall:number,monotonic:number){
  const gap=run.since?wall-run.since:0
  return {
    review:gap<0||gap>6*3600000,
    time:(tick:number)=>wall+Math.max(0,Math.floor(tick-monotonic))
  }
}
export function checkpointTime(w:Work,measured:number,wall:number):Work{
  const r=w.run
  if(!r?.since)return w
  return {...w,run:{...r,elapsed:r.elapsed+Math.max(0,measured-r.since),since:wall}}
}
