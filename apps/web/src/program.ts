import type {ExerciseKey} from './catalog'
import type {Work} from './migration'
import {dateKey,shift} from './week.ts'

export type PastCycle={program:Program,closed:string}
export type Program={enrollment?:string,swaps?:Record<string,Record<string,ExerciseKey>>,id:'pilot'|'foundation',version:1,start:string,days:number[],edits:Record<string,string|null>}
const local=(key:string)=>new Date(key+'T12:00:00')
export const endOf=(p:Program)=>dateKey(shift(local(p.start),27))
export function slots(p:Program){
  return Array.from({length:28},(_,i)=>{
    const d=shift(local(p.start),i),weekday=(d.getDay()+1)%7
    const original=dateKey(d),week=1+Math.floor(i/7)
    const id=p.id+':'+p.version+':'+p.start+':'+week+':'+weekday+(p.enrollment?':'+p.enrollment:'')
    const date=Object.hasOwn(p.edits,id)?p.edits[id]!:original
    return {original,weekday,id,week,date}
  }).filter(s=>p.days.includes(s.weekday))
}
export function validateProgram(p:Program){
  const valid=(s:string)=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&dateKey(local(s))===s
  if(!p||(p.id!=='pilot'&&p.id!=='foundation')||p.id==='foundation'&&p.days?.length>4||p.version!==1||!valid(p.start)||!Array.isArray(p.days)||!p.days.length||
    p.days.length>7||new Set(p.days).size!==p.days.length||p.days.some(i=>!Number.isInteger(i)||i<0||i>6)||
    !p.edits||typeof p.edits!=='object'||Array.isArray(p.edits))throw Error('Invalid program')
  if(p.enrollment!==undefined&&(typeof p.enrollment!=='string'||!/^[a-f0-9]{32}$/.test(p.enrollment)))throw Error('Invalid enrollment')
  const rows=slots(p),dates=rows.map(s=>s.date).filter(d=>d!==null)
  if(p.swaps!==undefined){
    if(!p.swaps||typeof p.swaps!=='object'||Array.isArray(p.swaps))throw Error('Invalid replacements')
    for(const [slot,items] of Object.entries(p.swaps)){
      if(!rows.some(s=>s.id===slot)||!items||typeof items!=='object'||Array.isArray(items))throw Error('Invalid slot')
      for(const [position,id] of Object.entries(items)){
        if(!/^[0-5]$/.test(position)||!(typeof id==='number'&&Number.isSafeInteger(id)&&id>=0||
          typeof id==='string'&&/^planfit:[a-z0-9-]{1,140}$/.test(id)))throw Error('Invalid replacement')
      }
    }
  }
  if(Object.keys(p.edits).some(id=>!rows.some(s=>s.id===id))||new Set(dates).size!==dates.length||
    dates.some(d=>!valid(d)||d<p.start||d>endOf(p)))throw Error('Invalid schedule')
}
export function enroll(w:Work,start:string,days:number[],id:Program['id']='pilot'):Work{
  if(w.program)return w
  const program:Program={id,version:1,start,days:[...days],edits:{},...(id==='foundation'?{enrollment:crypto.randomUUID().replaceAll('-','')}:{})}
  validateProgram(program)
  return {...w,program}
}
export const locked=(w:Work,d:string)=>!!w.plans[d]||w.run?.date===d||w.history.some(h=>h.date===d)
export function change(w:Work,id:string,to:string|null,today:string):Work{
  const p=w.program!,row=effectiveSlots(w,p).find(s=>s.id===id)
  if(!row)throw Error('Unknown session')
  if(row.date===to)return w
  const makeup=p.id==='foundation'&&to!==null&&to>=today
  if(row.date&&(locked(w,row.date)||row.date<today&&!makeup)||to&&(to<today||locked(w,to)))throw Error('Occupied date')
  const program={...p,edits:{...p.edits,[id]:to}}
  validateProgram(program)
  return {...w,program}
}

// Legacy pilot records have dates only. Foundation records carry a slot ID.
export function programWeeks(w:Work,today:string){
  if(!w.program)return []
  const rows=effectiveSlots(w,w.program).map(row=>{
    const d=row.date
    const linked=w.program?.id==='foundation'
    const history=w.history.filter(h=>h.date===d&&(!linked||h.slot===row.id))
    const status=!d?'skipped':w.run?.date===d&&(!linked||w.run.slot===row.id)?'running':history.some(h=>h.done)?'complete':
      history.length?'partial':linked&&locked(w,d)&&!w.plans[d]?'other':w.plans[d]?'manual':d<today?'missed':'pending'
    return {...row,status} as const
  })
  return [1,2,3,4].map(week=>rows.filter(r=>r.week===week))
}

export const cycleKey=(p:Program)=>p.enrollment??('legacy-'+p.start)
export function closeCycle(w:Work,today:string):Work{
  if(!w.program||w.run||today<w.program.start)return w
  const {program,...next}=w
  if(program.id==='foundation'){
    next.pastCycles={...w.pastCycles,[cycleKey(program)]:{program,closed:today}}
  }
  return next
}

export function replaceInSlot(w:Work,slot:string,position:number,id:ExerciseKey|undefined,today:string){
  const p=w.program
  if(!p||p.id!=='foundation'||w.run)return w
  const row=effectiveSlots(w,p).find(r=>r.id===slot)
  if(!row?.date||row.date<today||locked(w,row.date))return w
  const items={...p.swaps?.[slot]}
  if(id===undefined)delete items[position]
  else items[position]=id
  const program={...p,swaps:{...p.swaps,[slot]:items}}
  validateProgram(program)
  return {...w,program}
}

// Score weekday combinations without materializing any workouts. Prefer free
// dates and evenly distributed gaps, including the last-to-first interval.
export function suggestDays(w:Work,now:Date,available:number[],limit:number){
  const pool=[...new Set(available)].sort((a,b)=>a-b)
  const size=Math.min(limit,pool.length,4)
  if(!size||pool.length>7)return []
  const occupied=Array.from({length:28},(_,i)=>shift(now,i))
    .filter(d=>locked(w,dateKey(d))).map(d=>(d.getDay()+1)%7)
  let score=Infinity,best:number[]=[]
  for(let mask=1;mask<2**pool.length;mask++){
    const days=pool.filter((_,i)=>mask&(1<<i))
    if(days.length!==size)continue
    const gaps=days.map((d,i)=>(days[i+1]??days[0]!+7)-d)
    const cost=occupied.filter(i=>days.includes(i)).length*50+gaps.reduce((n,g)=>n+g*g,0)
    if(cost<score){score=cost;best=days}
  }
  return best
}

// A run recorded offline wins over a stale move or skip for the same slot.
// Keep the original calendar edits for conflict review and never mutate logs.
export function effectiveSlots(w:Work,p:Program){
  const rows=slots(p)
  if(p.id!=='foundation')return rows
  const recorded=new Map<string,string>()
  for(const h of w.history)if(h.slot&&!recorded.has(h.slot))recorded.set(h.slot,h.date)
  if(w.run?.slot)recorded.set(w.run.slot,w.run.date)
  return rows.map(s=>({...s,date:recorded.get(s.id)??s.date}))
}
