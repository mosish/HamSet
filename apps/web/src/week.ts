import type {Work,Plan} from './migration'
import {planDay,type Groups,type Preferences} from './planner.ts'

export function dateKey(d:Date){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function shift(d:Date,n:number){
  return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12)
}
type Config={choices:Groups,prefs:Preferences}
const persianDay=new Intl.DateTimeFormat('en-u-ca-persian',{day:'numeric'})
export const numberInMonth=(d:Date)=>Number(persianDay.format(d))
export function monthDays(date:Date){
  const first=shift(date,1-numberInMonth(date))
  const days=[first]
  for(let i=1;i<31;i++){
    const d=shift(first,i)
    if(numberInMonth(d)===1)break
    days.push(d)
  }
  return days
}
import {foundation} from './foundation.ts'
import {effectiveSlots,endOf,locked} from './program.ts'
function pilot(now:Date,work:Work,config?:Config|null){
  const p=work.program!,today=dateKey(now),plans=new Map<string,Plan>()
  const rows=effectiveSlots(work,p)
  const generate=(key:string)=>{
    const row=rows.find(s=>s.date===key)
    if(!row||!config||locked(work,key))return
    const prefs={...config.prefs,days:p.days}
    if(p.id==='foundation')return foundation(work,today,row,rows,config.choices,prefs)
    const draft=planDay(config.choices,prefs,row.weekday,{history:work.history,date:key})
    if(draft.ids.length)return {...draft,rest:prefs.rest}
  }
  const keys=new Set([...Object.keys(work.plans),...rows.flatMap(s=>s.date?[s.date]:[])])
  for(const key of [...keys].sort()){
    if(key<=today)continue
    const plan=work.plans[key]??generate(key)
    if(plan?.ids.length&&!('off' in plan&&plan.off))plans.set(key,plan)
    if(plans.size===4)break
  }
  return {today,plans,until:[...plans.keys()].at(-1),currentPilot:generate(today)}
}
export function upcoming(now:Date,work:Work,config?:Config|null){
  if(work.program&&dateKey(now)>=work.program.start&&dateKey(now)<=endOf(work.program))return pilot(now,work,config)
  const today=dateKey(now),plans=new Map<string,Plan>()
  const slots=new Set(config?.prefs.days.filter(i=>planDay(config.choices,config.prefs,i).ids.length))
  function scheduled(day:Date,key:string){
    const i=(day.getDay()+1)%7
    if(!config||!slots.has(i))return
    const draft=planDay(config.choices,config.prefs,i,{history:work.history,date:key})
    return {...draft,rest:config.prefs.rest}
  }
  const keys=Object.keys(work.plans).filter(k=>k>today).sort()
  if(!slots.size){
    for(const key of keys){
      const p=work.plans[key] as Plan&{off?:boolean}
      if(!p.off&&p.ids.length)plans.set(key,p)
      if(plans.size===4)break
    }
  }else for(let i=1;plans.size<4&&i<=7*(4+keys.length);i++){
    const day=shift(now,i),key=dateKey(day)
    const p=(work.plans[key]??scheduled(day,key)) as (Plan&{off?:boolean})|undefined
    if(p&&!p.off&&p.ids.length)plans.set(key,p)
  }
  return {today,plans,until:[...plans.keys()].at(-1)}
}
export function weekOf(date:Date,work:Work,config?:Config|null,limit=upcoming(date,work,config)){
  const first=shift(date,-((date.getDay()+1)%7))
  const scheduled=new Set(work.program?effectiveSlots(work,work.program).map(s=>s.date):[])
  return Array.from({length:7},(_,i)=>{
    const day=shift(first,i),key=dateKey(day)
    const saved=work.plans[key] as (Plan&{off?:boolean})|undefined
    const draft='currentPilot' in limit?(key===limit.today?limit.currentPilot:undefined):config&&key===limit.today?planDay(config.choices,config.prefs,i,{history:work.history,date:key}):undefined
    const plan=key>limit.today?limit.plans.get(key):saved?saved.off?undefined:saved:draft&&!('off' in draft&&draft.off)?{...draft,rest:'rest' in draft?draft.rest:config!.prefs.rest}:undefined
    const history=work.history.filter(h=>h.date===key)
    return {day,key,plan,scheduled:scheduled.has(key),custom:!!saved,history,complete:history.some(h=>h.done),trained:history.some(h=>h.log.length>0)}
  })
}
export function totals(week:ReturnType<typeof weekOf>){
  const sessions=week.flatMap(d=>d.history)
  return {goal:week.filter(d=>d.complete||d.scheduled||d.plan?.ids.length).length,days:week.filter(d=>d.complete).length,
    sets:sessions.flatMap(h=>h.log).filter(x=>x.j).length,minutes:Math.floor(sessions.reduce((sum,h)=>sum+h.sec,0)/60)}
}
