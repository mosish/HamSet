import type {RecordV1} from './profileStore'
import {cycleKey} from './program.ts'
import {empty,validateWork,type Work} from './migration.ts'
import type {ExerciseKey} from './catalog'

const uuid=()=>crypto.randomUUID() as string
const stamp=()=>({id:uuid(),version:1})
const slots=(rows:unknown[])=>rows.map(stamp)
type Stamp=ReturnType<typeof stamp>
type Session=Stamp&{logs:Stamp[],queue:Stamp[]}
export type Index={schema:2,removed?:Stamp[],templates:Record<string,Stamp&{items:Stamp[]}>,history:Session[],active:Session|null}
export const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
const session=(logs:unknown[],queue:unknown[]=[]):Session=>({...stamp(),logs:slots(logs),queue:slots(queue)})

// Identity metadata stays outside work, which is also the Phase 1 wire format.
export function indexFor(record:RecordV1,previous?:RecordV1):Index{
  const w=record.work??empty(),old=previous?.work,prior=previous?.index
  const templates=Object.fromEntries(Object.entries(w.plans).map(([date,p])=>{
    const saved=prior?.templates[date]
    if(saved&&same(old?.plans[date],p))return [date,saved]
    const previousPlan=old?.plans[date]
    const remaining=new Map<ExerciseKey,Stamp[]>()
    if(saved&&previousPlan){
      const ids=[...previousPlan.before,...previousPlan.ids,...previousPlan.after]
      ids.forEach((id,i)=>{
        const matches=remaining.get(id)??[]
        matches.push(saved.items[i]!)
        remaining.set(id,matches)
      })
    }
    const items=[...p.before,...p.ids,...p.after].map(id=>remaining.get(id)?.shift()??stamp())
    return [date,{...(saved?{id:saved.id,version:saved.version+1}:stamp()),items}]
  }))
  const advance=(s:Session,length:number,finished=false)=>({...s,version:s.version+1,
    logs:[...s.logs,...slots(Array(length-s.logs.length).fill(null))],queue:finished?[]:s.queue})
  const r=w.run
  const active=!r?null:prior?.active&&old?.run?
    same(r,old.run)?prior.active:advance(prior.active,r.log.length):session(r.log,r.q)
  const offset=w.history.length-(old?.history.length??0)
  const history=w.history.map((h,i)=>{
    const existing=prior?.history[i-offset]
    if(existing&&same(h,old?.history[i-offset]))return existing
    if(i===0&&offset===1&&prior?.active&&!r)return advance(prior.active,h.log.length,true)
    return session(h.log)
  })
  return {schema:2,templates,history,active,...(prior?.removed?{removed:prior.removed}:{})}
}

export function verifyIndex(record:RecordV1){
  const m=record.index,w=record.work??empty(),seen=new Set<string>()
  function check(ok:unknown):asserts ok{if(!ok)throw Error('Invalid migration')}
  function unique(s:Stamp){
    check(typeof s.id==='string'&&/^[a-f0-9-]{36}$/.test(s.id)&&!seen.has(s.id)&&Number.isSafeInteger(s.version)&&s.version>0)
    seen.add(s.id)
  }
  function list(a:Stamp[],n:number){check(Array.isArray(a)&&a.length===n);a.forEach(unique)}
  check(m?.schema===2&&m.templates&&!Array.isArray(m.templates)&&typeof m.templates==='object')
  if(m.removed!==undefined){check(Array.isArray(m.removed));m.removed.forEach(unique)}
  check(Object.keys(m.templates).length===Object.keys(w.plans).length)
  for(const [key,p] of Object.entries(w.plans)){
    const t=m.templates[key]!
    unique(t);list(t.items,p.before.length+p.ids.length+p.after.length)
  }
  check(Array.isArray(m.history)&&m.history.length===w.history.length)
  m.history.forEach((s,i)=>{unique(s);list(s.logs,w.history[i]!.log.length);list(s.queue,0)})
  if(w.run){
    check(m.active);unique(m.active);list(m.active.logs,w.run.log.length);list(m.active.queue,w.run.q.length)
  }else check(m.active===null)
}

export function indexed(record:RecordV1,previous?:RecordV1){
  const value={...record,index:indexFor(record,previous)}
  verifyIndex(value)
  return value
}
async function digest(data:unknown){
  const bytes=new TextEncoder().encode(JSON.stringify(data))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
}
export async function encode(owner:string,record:RecordV1,created=Date.now()){
  const value=record.index?record:indexed(record)
  verifyIndex(value)
  const data={format:'HamSet',schema:2,owner,created,record:value}
  return JSON.stringify({data,checksum:await digest(data)})
}
export async function decode(raw:string,owner:string,ids:Set<ExerciseKey>,check:(v:RecordV1)=>void){
  const {data,checksum}=JSON.parse(raw)
  if(data?.format!=='HamSet'||data.schema!==2||data.owner!==owner||!Number.isSafeInteger(data.created)||
    await digest(data)!==checksum)throw Error('Incompatible backup')
  const v:RecordV1=data.record
  if(v.version!==1||!v.answers||Array.isArray(v.answers)||typeof v.answers!=='object'||
    !Object.values(v.answers).every(a=>Array.isArray(a)&&a.every(s=>typeof s==='string'))||
    (v.cloud!==undefined&&typeof v.cloud!=='boolean')||
    [v.revision,v.base].some(x=>x!==undefined&&typeof x!=='string'))throw Error('Invalid profile')
  check(v)
  if(v.work!==undefined){
    validateWork(v.work,ids)
    for(const rows of [v.work.run?.q??[],v.work.run?.log??[],...v.work.history.map(h=>h.log)]){
      for(const row of rows)for(const n of [row.actual,row.kg,row.reps])
        if(n!==undefined&&(!Number.isFinite(n)||n<0))throw Error('Invalid set')
    }
  }
  verifyIndex(v)
  return {record:v,created:data.created as number}
}

// Preserve independent entries, even if two sessions have identical measurements.
export function combine(current:RecordV1|undefined,incoming:RecordV1,created:number){
  const value=structuredClone(incoming),work=value.work??=empty(),meta=value.index!
  const old=current?.work,prior=current?.index
  if(current&&!prior)throw Error('Migration required')
  if(old&&prior){
    const positions=new Map(meta.history.map((s,i)=>[s.id,i]))
    const extra:number[]=[]
    prior.history.forEach((s,i)=>{
      const pos=positions.get(s.id)
      if(pos===undefined)extra.push(i)
      else if(!same(old.history[i],work.history[pos])||!same(s.logs,meta.history[pos]?.logs))throw Error('Conflicting logs')
    })
    work.history=[...extra.map(i=>old.history[i]!),...work.history]
    meta.history=[...extra.map(i=>prior.history[i]!),...meta.history]
    // An explicit backup restore can revive a removed session. Advance its version.
    const markers=new Map<string,Stamp>()
    for(const t of [...(prior.removed??[]),...(meta.removed??[])]){
      if((markers.get(t.id)?.version??0)<t.version)markers.set(t.id,t)
    }
    meta.history=meta.history.map(s=>{
      const t=markers.get(s.id)
      markers.delete(s.id)
      return t&&t.version>=s.version?{...s,version:t.version+1}:s
    })
    if(markers.size)meta.removed=[...markers.values()]
    else delete meta.removed
    if(old.run){
      if(work.run&&!same(old.run,work.run))throw Error('Active session conflict')
      work.run=old.run;meta.active=prior.active
    }
    if(old.templates){
      const merged=new Map(old.templates.map(t=>[t.id,t]))
      for(const t of work.templates??[]){
        const local=merged.get(t.id)
        if(!local||t.version>=local.version)merged.set(t.id,t)
      }
      work.templates=[...merged.values()]
    }
    work.plans={...old.plans,...work.plans}
    meta.templates={...prior.templates,...meta.templates}
    if(old.pastCycles){
      for(const [key,cycle] of Object.entries(old.pastCycles)){
        if(work.pastCycles?.[key]&&!same(cycle,work.pastCycles[key]))throw Error('Archived cycle conflict')
      }
      work.pastCycles={...old.pastCycles,...work.pastCycles}
    }
    if(old.program&&work.program&&!same(old.program,work.program))throw Error('Program conflict')
    if(old.program)work.program??=structuredClone(old.program)
    work.source??=old.source
    work.rest??=old.rest
  }
  if(work.program?.id==='foundation'&&work.pastCycles?.[cycleKey(work.program)])throw Error('Closed cycle conflicts with active cycle')
  if(work.run&&!old?.run&&work.run.since){
    work.run.elapsed+=Math.max(0,created-work.run.since)
    work.run.since=0
  }
  verifyIndex(value)
  return {version:1 as const,answers:value.answers,work,index:meta,cloud:false}
}

export function removeSession(record:RecordV1,id:string):RecordV1{
  const {work,index}=record
  if(!work||!index)throw Error('Missing profile')
  const pos=index.history.findIndex(s=>s.id===id)
  const session=index.history[pos]
  if(!session)throw Error('Missing session')
  const next={...record,work:{...work,history:work.history.filter((_,i)=>i!==pos)},
    index:{...index,history:index.history.filter((_,i)=>i!==pos),
      removed:[...(index.removed??[]),{id,version:session.version+1}]}}
  verifyIndex(next)
  return next
}
