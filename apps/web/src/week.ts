import type {Work,Plan} from './migration'
import {planDay,type Groups,type Preferences} from './planner.ts'

export function dateKey(d:Date){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function shift(d:Date,n:number){
  return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12)
}
export function weekOf(date:Date,work:Work,config?:{choices:Groups,prefs:Preferences}|null){
  const first=shift(date,-((date.getDay()+1)%7))
  return Array.from({length:7},(_,i)=>{
    const day=shift(first,i),key=dateKey(day)
    const saved=work.plans[key] as (Plan&{off?:boolean})|undefined
    const draft=config?planDay(config.choices,config.prefs,i):undefined
    const plan=saved?saved.off?undefined:saved:draft&&!draft.off?{...draft,rest:config!.prefs.rest}:undefined
    const history=work.history.filter(h=>h.date===key)
    return {day,key,plan,custom:!!saved,history,complete:history.some(h=>h.done),trained:history.some(h=>h.log.length>0)}
  })
}
export function totals(week:ReturnType<typeof weekOf>){
  const sessions=week.flatMap(d=>d.history)
  return {goal:week.filter(d=>d.plan?.ids.length).length,days:week.filter(d=>d.complete).length,
    sets:sessions.flatMap(h=>h.log).filter(x=>x.j).length,minutes:Math.floor(sessions.reduce((sum,h)=>sum+h.sec,0)/60)}
}
