// Isolated rehearsal only. Phase 1 remains authoritative until cutover.
import type {RecordV1} from './profileStore'
import type {ExerciseKey} from './catalog'
import {validateWork,empty,type Work} from './migration'
import {begin,transition,type Action} from './session'

type Command={kind:'start',date:string,timed:ExerciseKey[],now:number}|
  {kind:Action,now:number,values?:import('./session').SetValues}
const stamp=()=>({id:crypto.randomUUID(),version:1})
const items=(rows:unknown[])=>rows.map(stamp)
type Session=ReturnType<typeof stamp>&{queue:ReturnType<typeof items>,logs:ReturnType<typeof items>}
type Copy={
  schema:2, original:RecordV1, current:RecordV1&{work:Work},token:string,
  templates:Array<ReturnType<typeof stamp>&{date:string,items:ReturnType<typeof items>}>,
  active:Session|null,history:Session[],
  outbox:Array<{id:string,parent:string,session:string,command:Command}>
}
const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)

async function transaction(owner:string,edit?:(previous?:Copy)=>Copy){
  if(!owner)throw Error('Missing owner')
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{
    const open=indexedDB.open('hamset-recovery-rehearsal',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('copies')
    open.onerror=()=>reject(open.error)
    open.onsuccess=()=>resolve(open.result)
  })
  try{
    return await new Promise<Copy>((resolve,reject)=>{
      const tx=db.transaction('copies',edit?'readwrite':'readonly')
      const store=tx.objectStore('copies')
      const read=store.get(owner)
      let result:Copy,failure:unknown
      tx.oncomplete=()=>resolve(result)
      tx.onabort=()=>reject(failure??tx.error)
      read.onsuccess=()=>{
        try{
          const previous:Copy|undefined=read.result
          if(previous&&previous.schema!==2)throw Error('Unsupported copy')
          if(!edit&&!previous)throw Error('Missing copy')
          result=edit?edit(previous):previous!
          if(result===previous)return
          store.put(result,owner)
          const verify=store.get(owner)
          verify.onsuccess=()=>{
            if(!equal(result,verify.result)){failure=Error('Verification failed');tx.abort()}
          }
        }catch(error){failure=error;tx.abort()}
      }
    })
  }finally{db.close()}
}

export function stage(owner:string,input:RecordV1,ids:Set<ExerciseKey>){
  const original=structuredClone(input)
  const work=structuredClone(original.work??empty())
  if(original.version!==1||!original.answers||typeof original.answers!=='object'||Array.isArray(original.answers)||
    !Object.values(original.answers).every(a=>Array.isArray(a)&&a.every(v=>typeof v==='string')))throw Error('Invalid profile')
  validateWork(work,ids)
  return transaction(owner,previous=>{
    if(previous){
      if(!equal(previous.original,original))throw Error('Source changed')
      return previous
    }
    const r=work.run
    return {schema:2,original,current:{...original,work},token:crypto.randomUUID(),
      templates:Object.entries(work.plans).map(([date,p])=>({...stamp(),date,items:items([...p.before,...p.ids,...p.after])})),
      active:r?{...stamp(),queue:items(r.q),logs:items(r.log)}:null,
      history:work.history.map(h=>({...stamp(),queue:[],logs:items(h.log)})),outbox:[]}
  })
}

export const inspect=(owner:string)=>transaction(owner)

export function apply(owner:string,parent:string,input:Command){
  const command=structuredClone(input)
  return transaction(owner,state=>{
    if(!state||parent!==state.token)throw Error('Stale writer')
    const w=state.current.work
    if(!Number.isSafeInteger(command.now)||command.now<=0)throw Error('Invalid clock')
    let session=state.active,work:Work
    if(command.kind==='start'){
      const plan=w.plans[command.date]
      if(!plan)throw Error('Missing template')
      work=begin(w,plan,id=>command.timed.includes(id),command.now)
      session={...stamp(),queue:items(work.run!.q),logs:[]}
    }else{
      if(!session)throw Error('No active run')
      work=transition(w,command.kind,command.now,command.values)
      session={...session,version:session.version+1}
      if(command.kind==='complete')session.logs.push(stamp())
    }
    const token=crypto.randomUUID()
    return {...state,token,current:{...state.current,work},active:work.run?session:null,
      history:work.history.length>w.history.length?[session,...state.history]:state.history,
      outbox:[...state.outbox,{id:token,parent,session:session.id,command}]}
  })
}

// Local simulation only. Never send this queue to the snapshot endpoint.
export function ack(owner:string,id:string){
  return transaction(owner,state=>{
    if(!state)throw Error('Missing copy')
    return state.outbox[0]?.id===id?{...state,outbox:state.outbox.slice(1)}:state
  })
}
