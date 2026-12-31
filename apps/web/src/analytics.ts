import type {Exercise,ExerciseKey} from './catalog'
import type {Result,Step} from './migration'
import {dateKey,shift} from './week.ts'

export type Period=7|28|84
export function windowFor(today:Date,length:Period,offset:number){
  const last=shift(today,-length*offset)
  const first=shift(last,length===7?-((last.getDay()+1)%7):1-length)
  const end=length===7&&offset>0?shift(first,6):last
  return {first,end,prior:shift(first,-length),priorEnd:shift(end,-length)}
}
function blank(){
  return {sets:0,reps:0,volume:0,seconds:0,peak:0,bestReps:0,timed:0,missing:0}
}
function count(t:ReturnType<typeof blank>,s:Step){
  if(s.j)t.sets++
  if(s.time){
    t.timed++
    if(typeof s.actual==='number'&&Number.isFinite(s.actual)&&s.actual>=0)t.seconds+=s.actual
    else t.missing++
  }else if(s.j){
    const reps=s.reps??0,kg=s.kg??0
    t.reps+=reps
    t.volume+=kg*reps
    t.peak=Math.max(t.peak,kg)
    t.bestReps=Math.max(t.bestReps,reps)
  }
}
export function summarize(entries:Result[]){
  const totals={...blank(),sessions:entries.length,complete:0,duration:0,days:0,fullDays:0}
  const days=new Set<string>(),full=new Set<string>()
  for(const h of entries){
    if(h.done){totals.complete++;full.add(h.date)}
    if(h.log.length)days.add(h.date)
    totals.duration+=h.sec
    for(const s of h.log)count(totals,s)
  }
  totals.days=days.size
  totals.fullDays=full.size
  return totals
}
const between=(entries:Result[],start:Date,end:Date)=>{
  const a=dateKey(start),b=dateKey(end)
  return entries.filter(x=>x.date>=a&&x.date<=b)
}
export function report(history:Result[],today:Date,length:Period,offset:number){
  const w=windowFor(today,length,offset)
  const entries=between(history,w.first,w.end).sort((a,b)=>b.date.localeCompare(a.date))
  const prior=between(history,w.prior,w.priorEnd)
  const width=length===7?1:7
  const buckets=Array.from({length:length/width},(_,i)=>{
    const first=shift(w.first,i*width),end=shift(first,width-1)
    return {first,end,future:first>w.end,current:summarize(between(entries,first,end)),
      previous:summarize(between(prior,shift(first,-length),shift(end,-length)))}
  })
  return {...w,buckets,entries,priorEntries:prior,current:summarize(entries),previous:summarize(prior)}
}

export function exerciseSeries(entries:Result[],rows:Exercise[]){
  const catalog=new Map<ExerciseKey,Exercise>()
  for(const x of rows){
    catalog.set(x.id,x)
    if(x.legacyId!==undefined)catalog.set(x.legacyId,x)
  }
  const moves=new Map<ExerciseKey,{title:string,days:Map<string,ReturnType<typeof blank>>,total:ReturnType<typeof blank>}>()
  for(const h of entries)for(const s of h.log){
    const item=catalog.get(s.id),id=item?.id??s.id
    const move=moves.get(id)??{title:item?.title??String(id),days:new Map<string,ReturnType<typeof blank>>(),total:blank()}
    const day=move.days.get(h.date)??blank()
    count(move.total,s);count(day,s)
    move.days.set(h.date,day)
    moves.set(id,move)
  }
  return [...moves].map(([id,m])=>({id,title:m.title,total:m.total,
    days:[...m.days].sort(([a],[b])=>a.localeCompare(b)).map(([date,v])=>({date,...v}))}))
    .sort((a,b)=>b.total.sets-a.total.sets||b.total.seconds-a.total.seconds)
}

// Only workout measures and validated catalog identifiers leave this view.
export function csv(entries:Result[],catalog:Exercise[]=[]){
  const titles=new Map<ExerciseKey,string>()
  for(const x of catalog){
    const title='"'+x.title.replace(/^[\s=+@-]+/,'').replaceAll('"','""')+'"'
    titles.set(x.id,title)
    if(x.legacyId!==undefined)titles.set(x.legacyId,title)
  }
  const lines=['تاریخ میلادی,جلسه,وضعیت,زمان جلسه (ثانیه),شناسه حرکت,ست,تکرار,وزنه (کیلوگرم),حجم (کیلوگرم),زمان حرکت (ثانیه),نام حرکت,تکرار ذخیره,کمک دستگاه (کیلوگرم)']
  entries.forEach((h,i)=>{
    const head=[h.date,i+1,h.done?'کامل':'ناتمام']
    if(!h.log.length)lines.push([...head,h.sec,'','','','','','','','',''].join(','))
    h.log.forEach((s,j)=>lines.push([...head,j===0?h.sec:'',s.id,s.j??'',s.time?'':s.reps,
      s.time?'':s.kg,s.time?'':(s.kg??0)*(s.reps??0),s.time&&typeof s.actual==='number'?s.actual:'',titles.get(s.id)??'',s.rir??'',s.assistKg??''].join(',')))
  })
  return '\uFEFF'+lines.join('\r\n')
}

// Compare complete sessions only. Never infer effort from an unfilled field.
export function matchedPerformance(entries:Result[],item:Exercise,wholeCycle=false){
  const samples=entries.flatMap(h=>{
    const log=h.log.filter(s=>s.j&&(s.id===item.id||s.id===item.legacyId))
    if(!log.length)return []
    const {kg,time}=log[0]!
    const timed=!!time
    const usable=timed?log.every(s=>s.time===time&&typeof s.actual==='number'&&s.actual>=0):
      kg!==undefined&&(kg>0||item.equipment==='body')&&log.every(s=>!s.time&&s.kg===kg&&s.reps)
    const value=log.reduce((n,s)=>n+((timed?s.actual:s.reps)??0),0)
    return [{date:h.date,done:h.done,sets:log.length,kg:timed?undefined:kg,
      seconds:timed?Number(time):0,value,usable,rir:log.at(-1)?.rir}]
  }).sort((a,b)=>b.date.localeCompare(a.date))
  const complete=samples.filter(s=>s.done&&s.usable)
  // A lighter final week may have no match. Find the latest comparable pair.
  for(const latest of complete){
    const peers=complete.filter(s=>s.date<latest.date&&s.kg===latest.kg&&
      s.seconds===latest.seconds&&s.sets===latest.sets)
    const prior=wholeCycle?peers.at(-1):peers[0]
    if(prior)return {latest,prior,samples}
  }
  return {latest:undefined,prior:undefined,samples}
}
