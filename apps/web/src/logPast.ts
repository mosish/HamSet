import type {Exercise,ExerciseKey} from './catalog'
import type {Step,Work} from './migration'
import {assistance,holdSeconds,rule} from './coaching.ts'
import {perSide} from './foundation.ts'
import {dateKey} from './week.ts'

export type LogRow={item:Exercise,sets:string,amount:string,weight:string,reserve:string}
export const timedEntry=(item:Exercise)=>!!holdSeconds(item.id)||item.id===551||['cardio','sports','mobility'].includes(item.part)

function value(raw:string,min:number,max:number,integer=true){
  const s=raw.trim().replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15)).replace(/[٫,]/,'.')
  const n=Number(s)
  if(!/^\d+(?:\.\d+)?$/.test(s)||n<min||n>max||integer&&!Number.isInteger(n))throw Error('Invalid training value')
  return n
}

export function logPast(work:Work,date:string,today:string,minutes:string,rows:LogRow[]):Work{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||dateKey(new Date(date+'T12:00:00'))!==date||date>=today||
    work.run?.date===date||work.history.some(h=>h.date===date)||!rows.length)throw Error('Unavailable day')
  const sec=value(minutes,1,1440)*60
  const log:Step[]=[],counts=new Map<ExerciseKey,number>()
  let elapsed=0
  for(const {item,sets,amount,weight,reserve} of rows){
    if(item.archived)throw Error('Archived movement')
    const id=item.id,mode=assistance(id),timed=timedEntry(item)
    const count=value(sets,1,99),n=value(amount,1,timed?86400:999)
    const kg=timed||mode==='band'?0:value(weight,0,9999,false)
    const rir=timed||!reserve.trim()?undefined:value(reserve,0,10)
    if(timed)elapsed+=n*count
    if(elapsed>sec||log.length+count>500)throw Error('Invalid session size')
    for(let i=0;i<count;i++){
      const j=(counts.get(id)??0)+1
      counts.set(id,j)
      log.push({id,j,time:timed?n:0,reps:timed?0:n,kg:mode?0:kg,
        ...(timed?{actual:n}:{}),...(mode==='machine'?{assistKg:kg}:{}),
        ...(perSide(id)||rule(id)?.side?{eachSide:true}:{}),
        ...(rir!==undefined&&i===count-1?{rir}:{})})
    }
  }
  // Prepend to preserve the sync and backup identity mapping. Never claim a course slot.
  return {...work,history:[{date,done:true,sec,total:log.length,log},...work.history]}
}
