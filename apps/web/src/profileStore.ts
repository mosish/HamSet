import {availableAt} from './review.ts'
import {requirements} from './planner.ts'
import {operation,type Operation,type Anchor} from './reconcile.ts'
import {indexed,verifyIndex,same,type Index} from './backup.ts'
import type {Work} from './migration'
import type {Field} from './questionnaire'
import type {Groups,Preferences} from './planner'
export type Answers=Record<string,string[]>
export const mandatory=['level','goal','min','days','home','hold']
export function valid(fields:Field[],a:Answers){
  return fields.every(([key,,choices,multi])=>{
    // Older backups predate these optional checks. Absence never grants clearance.
    if(!Object.hasOwn(a,key)&&['shoulderRange','neckPress','guardedPress','inversion','trunkControl'].includes(key))return true
    const values=a[key]
    if(!Array.isArray(values)||values.some(v=>typeof v!=='string'||!v.trim()||v.length>300))return false
    if(!values.length)return !mandatory.includes(key)
    if(values.length>1&&multi!==true||new Set(values).size!==values.length)return false
    if(typeof choices==='number'){
      const n=Number(values[0])
      return n>=choices&&n<=Number(multi)&&(!['min','age','frequency','daily','quality','stress','energy'].includes(key)||Number.isInteger(n))
    }
    return !choices||values.every(v=>Object.keys(choices).includes(v))
  })
}
export function preparePlan(groups:Groups,a:Answers){
  if(a.hold?.[0]!=='0'||a.risk?.length)return null
  const ids=(key:string)=>(a[key]??[]).map(Number)
  const avoid=ids('avoid'), likes=ids('like'),style=Number(a.style?.[0])
  const score=(id:number,needs:number[])=>4*Number(likes.includes(id))+
    Number([false,needs.some(k=>k<6),needs.some(k=>k>=12&&k<50),!needs.length][style]??false)
  const choices=groups.map(list=>list.map(([id,title,...items])=>[id,title,...requirements(id,items)] as const).filter(([id])=>availableAt(id,a.home?.[0]==='1')&&!avoid.includes(Number(id))).sort(([x,,...nx],[y,,...ny])=>score(Number(y),ny)-score(Number(x),nx)))
  const prefs:Preferences={likes,style,returning:a.status?.[0]==='2',days:ids('days'),gear:ids('gear'),focus:ids('focus'),risk:[],
    home:a.home?.[0]==='1'?1:0,min:Number(a.min?.[0]),rest:60,
    goal:Number(a.goal?.[0]) as Preferences['goal'],level:Number(a.level?.[0]) as Preferences['level'],
    warm:false,cool:false}
  return {choices,prefs}
}

// Only the current device's preview profile. Never open the Phase 0 store.
export type RecordV1={version:1,index?:Index,syncConsent?:2,outbox?:Operation[],anchor?:Anchor,answers:Answers,work?:Work,cloud?:boolean,base?:string,revision?:string}
async function openProfiles(){
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('hamset-preview-profile',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('profiles')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>resolve(req.result)
  })
}
const ownerKey=(owner:string)=>owner==='local'?'local':'user:'+owner
const archives=(key:string)=>IDBKeyRange.bound([key,0],[key,Infinity,[]])
export type Archive={at:number,id:string,record:RecordV1,index?:Index}
export async function listArchives(owner:string){
  const db=await openProfiles()
  try{
    return await new Promise<Archive[]>((resolve,reject)=>{
      const req=db.transaction('profiles').objectStore('profiles').getAll(archives(ownerKey(owner)))
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>resolve(req.result.reverse())
    })
  }finally{db.close()}
}

export async function profileStore(owner:string,action:'removeSession'|'merge'|'remoteCopy'|'restore'|'read'|'delete'|'save'|'migrate'|'recover'|'checkpoint',expected?:RecordV1,next?:RecordV1){
  const db=await openProfiles()
  try{
    return await new Promise<RecordV1|undefined>((resolve,reject)=>{
      const tx=db.transaction('profiles',action==='read'?'readonly':'readwrite')
      const store=tx.objectStore('profiles'),key=ownerKey(owner)
      const read=store.get(key)
      let result:RecordV1|undefined
      tx.oncomplete=()=>resolve(result)
      tx.onabort=()=>reject(tx.error??Error('Profile changed'))
      function verify(k:IDBValidKey,value:unknown){
        const req=store.get(k)
        req.onsuccess=()=>{if(!same(req.result,value))tx.abort()}
      }
      function archive(record:RecordV1,index?:Index){
        const at=Date.now(),id=crypto.randomUUID(),k=[key,at,id],value={at,id,record,index}
        store.add(value,k)
        verify(k,value)
      }
      read.onsuccess=()=>{
        try{
          result=read.result
          if(action==='read')return
          if(!same(result,expected)){
            // Only a concurrent cloud acknowledgment may differ for a normal save.
            if(action!=='save'||!result?.revision||!expected||!same({...result,base:undefined,outbox:undefined,anchor:undefined},{...expected,base:undefined,outbox:undefined,anchor:undefined})){
              tx.abort();return
            }
          }
          if(action==='delete'){
            store.delete('portrait:'+key);store.delete(archives(key));store.delete(key);result=undefined;return
          }
          if(action==='remoteCopy'){
            if(!next)throw Error()
            archive(next);return
          }
          if(action==='checkpoint'){
            if(!result)throw Error()
            archive(result);return
          }
          if(action==='migrate'){
            if(!result)throw Error()
            if(result.index){verifyIndex(result);return}
            const original=result
            result=indexed(original)
            archive(original,result.index)
          }else{
            if(!next)throw Error()
            if(result&&(action==='restore'||action==='recover'||action==='removeSession'))archive(result)
            if(action==='restore'||action==='merge'){
              verifyIndex(next)
              result=next
            }else{
              const value={...next,base:action==='recover'?undefined:result?.base,revision:crypto.randomUUID()}
              if(action==='recover'){
                verifyIndex(value)
                result={...value,cloud:false}
              }else{
                const previous=result
                if(action==='removeSession'){
                  verifyIndex(value)
                  result=value
                }else result=indexed(value,previous)
                result.anchor=previous?.anchor
                result.outbox=result.cloud?[...(previous?.outbox??[]),operation(result,previous)]:[]
              }
            }
          }
          store.put(result,key)
          verify(key,result)
        }catch{try{tx.abort()}catch{/* Already aborted. */}}
      }
    })
  }finally{db.close()}
}

// Portraits are device-only, outside the sync, export and archive records.
export async function portrait(owner:string,value?:string|null){
  const db=await openProfiles()
  try{
    return await new Promise<string|null>((resolve,reject)=>{
      const tx=db.transaction('profiles',value===undefined?'readonly':'readwrite')
      const store=tx.objectStore('profiles'),key='portrait:'+ownerKey(owner)
      tx.onabort=()=>reject(tx.error)
      let result=value??null
      tx.oncomplete=()=>resolve(result)
      if(value===undefined){
        const req=store.get(key)
        req.onsuccess=()=>{result=req.result??null}
      }else if(value===null)store.delete(key)
      else{
        const check=store.getKey(ownerKey(owner))
        check.onsuccess=()=>check.result?store.put(value,key):tx.abort()
      }
    })
  }finally{db.close()}
}
