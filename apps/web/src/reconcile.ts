import {indexed,verifyIndex,type Index} from './backup.ts'
import type {RecordV1} from './profileStore'
import {empty,type Work,type Result,type Run} from './migration.ts'

export type Choice='device'|'cloud'
export type Operation={id:string,parent?:string,session?:string,set?:string,cursor?:number,entry?:Run['log'][number],finished?:boolean}
export function anchor(v:RecordV1){
  const {answers,work}=v
  return {answers,plans:work?.plans??{},templates:work?.templates??[],rest:work?.rest,run:work?.run??null,active:v.index?.active}
}
export type Anchor=ReturnType<typeof anchor>
export function operation(v:RecordV1,old?:RecordV1):Operation{
  const active=v.index?.active
  const finished=old?.index?.active&&!active?v.index?.history[0]:undefined
  const s=active??finished
  const added=s&&s.logs.length>(old?.index?.active?.logs.length??0)
  return {entry:added?(finished?v.work?.history[0]?.log:v.work?.run?.log)?.at(-1):undefined,
    finished:!!finished,id:v.revision!,parent:old?.revision,session:s?.id,cursor:v.work?.run?.i,
    set:added?s.logs.at(-1)?.id:undefined}
}

// Postgres jsonb reorders keys. Array order, including repeated identical sets, matters.
function canonical(x:unknown){
  return JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
    Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
}
export const equal=(a:unknown,b:unknown)=>canonical(a)===canonical(b)
type Identity=Index['history'][number]
export type Wire=Work&{syncMeta?:{schema:1,index:Index,operations:Operation[]}}
export function unpack(data:RecordV1,local?:RecordV1){
  const {syncMeta, ...work}:Wire=data.work??empty()
  if(work.source!==undefined||data.version!==1||!data.revision)throw Error('Invalid snapshot')
  const v:RecordV1={version:1,answers:data.answers,cloud:true,base:data.revision,revision:data.revision,
    work:{...empty(),...work,source:local?.work?.source}}
  if(syncMeta){
    if(syncMeta.schema!==1)throw Error('Unsupported metadata')
    v.index=syncMeta.index
    verifyIndex(v)
    return v
  }
  // Old snapshots have no IDs. Match occurrences individually, never collapse a list into a set.
  const migrated=indexed(v)
  if(local?.index){
    const available=[...(local.work?.history??[]).keys()]
    migrated.index.history=migrated.index.history.map((s,i)=>{
      const pos=available.findIndex(j=>equal(local.work!.history[j],work.history[i]))
      return pos<0?s:local.index!.history[available.splice(pos,1)[0]!]!
    })
    if(local.work?.run&&equal(local.work.run,work.run))migrated.index.active=local.index.active
  }
  verifyIndex(migrated)
  return migrated
}
export function wire(v:RecordV1,operations:Operation[]):Wire{
  verifyIndex(v)
  const {source,...work}=v.work??empty()
  return {...work,syncMeta:{schema:1,index:v.index!,operations}}
}

export function reconcile(local:RecordV1,remote:RecordV1,choice?:Choice){
  // Two upgraded installations may have stamped the same Phase 1 rows independently.
  if(!local.anchor&&local.base&&local.index&&remote.index){
    const known=new Set(local.index.history.map(x=>x.id))
    const available=remote.index.history.map((x,i)=>({x,i})).filter(({x})=>!known.has(x.id))
    const history=local.index.history.map((x,i)=>{
      if(remote.index!.history.some(y=>y.id===x.id))return x
      const pos=available.findIndex(row=>equal(local.work!.history[i],remote.work!.history[row.i]))
      return pos<0?x:available.splice(pos,1)[0]!.x
    })
    const active=equal(local.work?.run,remote.work?.run)?remote.index.active:local.index.active
    local={...local,index:{...local.index,history,active}}
  }
  const a=anchor(local),b=anchor(remote),base=local.anchor
  const conflicts=new Set<string>()
  function pick<T>(left:T,right:T,original:T|undefined,label:string):T{
    if(equal(left,right))return left
    if(base&&equal(left,original))return right
    if(base&&equal(right,original))return left
    if(!base&&local.revision===local.base)return right
    conflicts.add(label)
    return choice==='cloud'?right:left
  }
  function fields<T>(left:Record<string,T>,right:Record<string,T>,original:Record<string,T>|undefined,label:string){
    const out:Record<string,T>={}
    for(const key of new Set([...Object.keys(left),...Object.keys(right)])){
      const value=pick(left[key],right[key],original?.[key],label)
      if(value!==undefined)out[key]=value
    }
    return out
  }
  const templates=(v:Anchor)=>Object.fromEntries(v.templates.map(t=>[t.id,t]))
  const work:Work={...local.work,plans:fields(a.plans,b.plans,base?.plans,'برنامه روز'),
    templates:Object.values(fields(templates(a),templates(b),base&&templates(base),'برنامه ذخیره‌شده')),
    history:[],rest:pick(a.rest,b.rest,base?.rest,'استراحت')}
  const answers=fields(a.answers,b.answers,base?.answers,'پاسخ‌های پروفایل')
  const rows=new Map<string,{entry:Result,index:Identity}>()
  for(const v of [local,remote]){
    v.work?.history.forEach((entry,i)=>{
      const index=v.index!.history[i]!
      const prev=rows.get(index.id)
      if(!prev){rows.set(index.id,{entry,index});return}
      if(equal(prev.entry,entry))return
      const prefix=(x:Result,y:Result)=>x.log.length<y.log.length&&equal(x.log,y.log.slice(0,x.log.length))
      if(prefix(prev.entry,entry))rows.set(index.id,{entry,index})
      else if(!prefix(entry,prev.entry)){
        conflicts.add('ثبت‌های متفاوت یک جلسه')
        if(choice==='cloud')rows.set(index.id,{entry,index})
      }
    })
  }
  // Use remote order for shared entries so peers converge even on equal dates.
  const order=new Map(remote.index!.history.map((s,i)=>[s.id,i]))
  const ordered=[...rows.values()].sort((x,y)=>y.entry.date.localeCompare(x.entry.date)||
    (order.get(x.index.id)??-1)-(order.get(y.index.id)??-1))
  work.history=ordered.map(x=>x.entry)
  type Live={run:Run,index:Identity}|null
  function live(v?:Anchor):Live{
    if(!v?.active||!v.run)return null
    const done=rows.get(v.active.id)
    if(!done)return {run:v.run,index:v.active}
    if(!equal(v.run.log,done.entry.log.slice(0,v.run.log.length)))conflicts.add('جلسه پایان‌یافته و ثبت‌های متفاوت')
    return null
  }
  const left=live(a),right=live(b),original=live(base)
  let active:Live
  if(!left&&right&&!original)active=right
  else if(!right&&left&&!original)active=left
  else if(left&&right&&left.index.id===right.index.id&&left.run.i!==right.run.i){
    const [early,late]=left.run.i<right.run.i?[left,right]:[right,left]
    active=equal(early.run.log,late.run.log.slice(0,early.run.log.length))?
      late:pick(left,right,original,'ست‌های جلسه فعال')
  }else active=pick(left,right,original,'جلسه فعال')
  if(left&&right&&left.index.id!==right.index.id){
    conflicts.add('دو جلسه فعال؛ ست‌های جلسه دیگر به صورت ناتمام ثبت می‌شوند')
    active=choice==='cloud'?right:left
    const alternate=choice==='cloud'?left:right
    const {run,index}=alternate
    if(run.log.length){
      const entry={date:run.date,sec:Math.floor(run.elapsed/1000),done:false,total:run.q.length,log:run.log}
      work.history.unshift(entry)
      ordered.unshift({entry,index:{...index,queue:[]}})
    }
  }
  work.run=active?.run??null
  if(!work.templates?.length&&!local.work?.templates&&!remote.work?.templates)delete work.templates
  if(!work.run&&local.work?.run===undefined&&remote.work?.run===undefined)delete work.run
  const merged=indexed({version:1,cloud:true,answers,work})
  merged.index.history=ordered.map(x=>x.index)
  merged.index.active=active?.index??null
  for(const date of Object.keys(work.plans)){
    const v=equal(work.plans[date],a.plans[date])?local:remote
    merged.index.templates[date]=v.index!.templates[date]!
  }
  verifyIndex(merged)
  return {merged,conflicts:[...conflicts]}
}
