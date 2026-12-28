import type {ExerciseKey} from './catalog'
import type {Answers} from './profileStore'
import type {Field} from './questionnaire'
export type Step={id:ExerciseKey,time:number|false,j?:number,kg?:number,reps?:number,actual?:number}
export type Result={date:string,sec:number,done:boolean,total:number,log:Step[]}
export type Run={date:string,q:Step[],log:Step[],i:number,rest:number,resting:boolean,elapsed:number,since:number,until:number|false}
export type Plan={before:ExerciseKey[],ids:ExerciseKey[],after:ExerciseKey[],sets:number,reps:number,rest:number}
export type Work={plans:Record<string,Plan>,history:Result[],run?:Run|null,source?:string,rest?:number}
export const empty=():Work=>({plans:{},history:[]})
function check(ok:unknown):asserts ok {if(!ok)throw Error('Invalid workout data')}
const obj=(x:unknown)=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const num=(x:unknown)=>Number.isFinite(x)&&Number(x)>=0
const int=(x:unknown)=>num(x)&&Number.isSafeInteger(x)
const day=(x:string)=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&new Date(x).toISOString().slice(0,10)===x
export function validateWork(w:Work,ids:Set<ExerciseKey>){
  check(obj(w)&&obj(w.plans)&&Array.isArray(w.history))
  const known=(id:ExerciseKey)=>ids.has(id)
  const entry=(s:Step,old=false)=>obj(s)&&(known(s.id)||old&&(int(s.id)||typeof s.id==='string'&&/^planfit:[a-z0-9-]+$/.test(s.id)))&&
    (num(s.time)||s.time===false)&&(s.j==null?Number(s.time)>0:int(s.j)&&s.j>0&&num(s.kg)&&num(s.reps))
  for(const [date,p] of Object.entries(w.plans)){
    check(day(date)&&obj(p)&&[p.ids,p.before,p.after].every(a=>Array.isArray(a)&&a.every(known)))
    check(int(p.sets)&&p.sets>0&&p.sets<=100&&num(p.reps)&&num(p.rest)&&p.ids.length*p.sets<=10000)
  }
  for(const h of w.history)check(obj(h)&&day(h.date)&&num(h.sec)&&typeof h.done==='boolean'&&int(h.total)&&Array.isArray(h.log)&&h.total>=h.log.length&&h.log.every(x=>entry(x,true)))
  const r=w.run
  if(r!=null)check(obj(r)&&day(r.date)&&Array.isArray(r.q)&&r.q.every(x=>entry(x))&&int(r.i)&&r.i<r.q.length&&
    Array.isArray(r.log)&&r.log.length<=r.i&&r.log.every(x=>entry(x))&&num(r.elapsed)&&num(r.since)&&
    (num(r.until)||r.until===false)&&num(r.rest)&&typeof r.resting==='boolean')
  check(w.rest===undefined||num(w.rest))
  check(w.source===undefined||typeof w.source==='string')
}
export function migrate(raw:string,fields:Field[],ids:Set<ExerciseKey>){
  check(raw.length<=10*1024*1024)
  const data=JSON.parse(raw)
  check(obj(data)&&obj(data.p)&&typeof data.p.name==='string'&&num(data.p.rest))
  const p=data.p
  for(const key of ['days','gear','risk','focus'])check(Array.isArray(p[key])&&p[key].every(int))
  check(int(p.goal)&&int(p.level)&&num(p.min)&&int(p.home))
  const answers:Answers={}
  for(const [key,,opts,multi] of fields){
    const value=['name','days','gear','risk','focus','goal','level','min','home','height','weight','target'].includes(key)?p[key]:p.intake?.[key]
    if(value==null||value===''){
      answers[key]=key==='hold'?['1']:[]
      continue
    }
    const items=multi===true?value:[value]
    check(Array.isArray(items)&&items.every(v=>typeof v==='string'||num(v)))
    answers[key]=items.map(v=>String(v).trim()).filter(Boolean)
    if(typeof opts==='number'&&!['min'].includes(key)&&answers[key]?.[0]==='0'&&opts>0)answers[key]=[]
  }
  check(obj(data.plans))
  for(const plan of Object.values(data.plans) as Record<string,unknown>[]){
    for(const [key,max] of [['targets',10],['risk',7],['gear',Number.MAX_SAFE_INTEGER]] as const){
      const values=plan[key]
      check(Array.isArray(values)&&values.every(v=>int(v)&&v<max))
    }
  }
  const work:Work={plans:data.plans,history:data.history,run:data.run,source:raw,rest:p.rest}
  validateWork(work,ids)
  if(work.run)work.run.since=0
  return {answers,work}
}
