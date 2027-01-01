import {equipmentNames} from './questionnaire.ts'
import {assistance} from './coaching.ts'
import type {ExerciseKey} from './catalog'
import type {Answers} from './profileStore'
import type {Field} from './questionnaire'
import type {Prescription} from './foundation'
export type Step={coached?:boolean,eachSide?:boolean,rir?:number,restAfter?:number,raiseFrom?:number,id:ExerciseKey,time:number|false,j?:number,kg?:number,assistKg?:number,reps?:number,actual?:number}
export type Result={slot?:string,date:string,sec:number,done:boolean,total:number,log:Step[]}
export type Run={slot?:string,date:string,q:Step[],log:Step[],i:number,rest:number,resting:boolean,elapsed:number,since:number,until:number|false}
export type Target={sets?:number,reps?:number}
export type Plan={creator?:import('./studio').Settings,uniformRest?:boolean,foundation?:Prescription,treadmillMinutes?:number,targetsById?:Record<string,Target>,before:ExerciseKey[],ids:ExerciseKey[],after:ExerciseKey[],sets:number,reps:number,rest:number}
export type Template={id:string,version:number,name:string,plan:Plan,items:string[]}
import {validateProgram,type Program,type PastCycle,cycleKey} from './program.ts'
export type Work={program?:Program,pastCycles?:Record<string,PastCycle>,templates?:Template[],plans:Record<string,Plan>,history:Result[],run?:Run|null,source?:string,rest?:number}
export const empty=():Work=>({plans:{},history:[]})
function check(ok:unknown):asserts ok {if(!ok)throw Error('Invalid workout data')}
const obj=(x:unknown)=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const num=(x:unknown)=>Number.isFinite(x)&&Number(x)>=0
const int=(x:unknown)=>num(x)&&Number.isSafeInteger(x)
const day=(x:string)=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&new Date(x).toISOString().slice(0,10)===x
export function validateWork(w:Work,ids:Set<ExerciseKey>){
  if(w?.program!==undefined)validateProgram(w.program)
  if(w?.pastCycles!==undefined){
    check(obj(w.pastCycles))
    for(const [id,cycle] of Object.entries(w.pastCycles)){
      check(obj(cycle)&&day(cycle.closed))
      validateProgram(cycle.program)
      check(id===cycleKey(cycle.program)&&cycle.program.id==='foundation'&&cycle.closed>=cycle.program.start)
    }
  }
  check(obj(w)&&obj(w.plans)&&Array.isArray(w.history))
  const known=(id:ExerciseKey)=>ids.has(id)
  const entry=(s:Step,old=false)=>obj(s)&&(s.coached===undefined||typeof s.coached==='boolean')&&(s.eachSide===undefined||typeof s.eachSide==='boolean')&&(s.rir===undefined||int(s.rir)&&s.rir<=10)&&(s.restAfter===undefined||s.restAfter===90||s.restAfter===120)&&(s.raiseFrom===undefined||num(s.raiseFrom))&&(known(s.id)||old&&(int(s.id)||typeof s.id==='string'&&/^planfit:[a-z0-9-]+$/.test(s.id)))&&
    (s.assistKg===undefined||assistance(s.id)==='machine'&&!!s.j&&!s.time&&s.kg===0&&num(s.assistKg))&&
    (num(s.time)||s.time===false)&&(s.j==null?Number(s.time)>0:int(s.j)&&s.j>0&&num(s.kg)&&num(s.reps))
  function validatePlan(p:Plan){
    check(obj(p)&&[p.ids,p.before,p.after].every(a=>Array.isArray(a)&&a.every(known)))
    check(p.foundation===undefined)
    if(p.creator!==undefined){
      const c=p.creator
      check(obj(c)&&['full','warm','cool','home'].every(k=>typeof c[k as keyof typeof c]==='boolean'))
      check(Array.isArray(c.groups)&&c.groups.length>0&&c.groups.length<=13&&c.groups.every(g=>int(g)&&g<13))
      check(Array.isArray(c.excluded)&&c.excluded.length<=equipmentNames.length&&c.excluded.every(g=>int(g)&&g<equipmentNames.length))
      check(int(c.level)&&c.level<=2&&int(c.minutes)&&c.minutes>=10&&c.minutes<=180&&int(c.rest)&&c.rest<=3600)
    }
    if(p.treadmillMinutes!==undefined)check([3,5,10,15,20].includes(p.treadmillMinutes))
    check(int(p.sets)&&p.sets>0&&p.sets<=100&&num(p.reps)&&num(p.rest)&&p.ids.length*p.sets<=10000)
    if(p.targetsById!==undefined){
      check(obj(p.targetsById))
      const keys=new Set(p.ids.map(String))
      for(const [id,t] of Object.entries(p.targetsById)){
        check(keys.has(id)&&obj(t)&&Object.keys(t).every(k=>k==='sets'||k==='reps'))
        check(t.sets===undefined||int(t.sets)&&t.sets>0&&t.sets<=100)
        check(t.reps===undefined||int(t.reps)&&t.reps>0&&t.reps<=999)
      }
      check(p.ids.reduce<number>((n,id)=>n+(p.targetsById?.[id]?.sets??p.sets),0)<=10000)
    }
  }
  for(const [date,p] of Object.entries(w.plans)){check(day(date));validatePlan(p)}
  if(w.templates!==undefined){
    check(Array.isArray(w.templates))
    const seen=new Set<string>()
    for(const t of w.templates){
      check(obj(t)&&typeof t.name==='string'&&t.name.trim()&&t.name.length<=60&&int(t.version)&&t.version>0)
      validatePlan(t.plan)
      check(t.plan.ids.length&&int(t.plan.reps)&&t.plan.reps>=1&&t.plan.reps<=999&&int(t.plan.rest)&&t.plan.rest<=3600)
      check(Array.isArray(t.items)&&t.items.length===t.plan.before.length+t.plan.ids.length+t.plan.after.length)
      for(const id of [t.id,...t.items]){
        check(typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)&&!seen.has(id))
        seen.add(id)
      }
    }
  }
  const slotOk=(s?:string)=>s===undefined||typeof s==='string'&&/^foundation:1:\d{4}-\d\d-\d\d:[1-4]:[0-6](?::[a-f0-9]{32})?$/.test(s)
  for(const h of w.history)check(obj(h)&&slotOk(h.slot)&&day(h.date)&&num(h.sec)&&typeof h.done==='boolean'&&int(h.total)&&Array.isArray(h.log)&&h.total>=h.log.length&&h.log.every(x=>entry(x,true)))
  const r=w.run
  if(r!=null)check(obj(r)&&slotOk(r.slot)&&day(r.date)&&Array.isArray(r.q)&&r.q.every(x=>entry(x))&&int(r.i)&&r.i<r.q.length&&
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
