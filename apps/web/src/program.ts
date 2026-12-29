import type {Work} from './migration'
import {dateKey,shift} from './week.ts'

export type Program={id:'pilot',version:1,start:string,days:number[],edits:Record<string,string|null>}
const local=(key:string)=>new Date(key+'T12:00:00')
export const endOf=(p:Program)=>dateKey(shift(local(p.start),27))
export function slots(p:Program){
  return Array.from({length:28},(_,i)=>{
    const d=shift(local(p.start),i),weekday=(d.getDay()+1)%7
    const original=dateKey(d),week=1+Math.floor(i/7)
    const id=p.id+':'+p.version+':'+p.start+':'+week+':'+weekday
    const date=Object.hasOwn(p.edits,id)?p.edits[id]!:original
    return {original,weekday,id,week,date}
  }).filter(s=>p.days.includes(s.weekday))
}
export function validateProgram(p:Program){
  const valid=(s:string)=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&dateKey(local(s))===s
  if(!p||p.id!=='pilot'||p.version!==1||!valid(p.start)||!Array.isArray(p.days)||!p.days.length||
    p.days.length>7||new Set(p.days).size!==p.days.length||p.days.some(i=>!Number.isInteger(i)||i<0||i>6)||
    !p.edits||typeof p.edits!=='object'||Array.isArray(p.edits))throw Error('Invalid program')
  const rows=slots(p),dates=rows.map(s=>s.date).filter(d=>d!==null)
  if(Object.keys(p.edits).some(id=>!rows.some(s=>s.id===id))||new Set(dates).size!==dates.length||
    dates.some(d=>!valid(d)||d<p.start||d>endOf(p)))throw Error('Invalid schedule')
}
export function enroll(w:Work,start:string,days:number[]):Work{
  if(w.program)return w
  const program:Program={id:'pilot',version:1,start,days:[...days],edits:{}}
  validateProgram(program)
  return {...w,program}
}
export const locked=(w:Work,d:string)=>!!w.plans[d]||w.run?.date===d||w.history.some(h=>h.date===d)
export function change(w:Work,id:string,to:string|null,today:string):Work{
  const p=w.program!,row=slots(p).find(s=>s.id===id)
  if(!row)throw Error('Unknown session')
  if(row.date===to)return w
  if([row.date,to].some(d=>d!==null&&(d<today||locked(w,d))))throw Error('Occupied date')
  const program={...p,edits:{...p.edits,[id]:to}}
  validateProgram(program)
  return {...w,program}
}

// Dates are evidence of activity, not proof of following a specific workout.
export function programWeeks(w:Work,today:string){
  if(!w.program)return []
  const rows=slots(w.program).map(row=>{
    const d=row.date
    const history=w.history.filter(h=>h.date===d)
    const status=!d?'skipped':w.run?.date===d?'running':history.some(h=>h.done)?'complete':
      history.length?'partial':w.plans[d]?'manual':d<today?'missed':'pending'
    return {...row,status} as const
  })
  return [1,2,3,4].map(week=>rows.filter(r=>r.week===week))
}
