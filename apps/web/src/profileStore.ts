import type {Field} from './questionnaire'
import type {Groups,Preferences} from './planner'
export type Answers=Record<string,string[]>
export const mandatory=['level','goal','min','days','home','hold']
export function valid(fields:Field[],a:Answers){
  return fields.every(([key,,choices,multi])=>{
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
  const choices=groups.map(list=>list.filter(([id])=>!avoid.includes(id)).sort(([x,,...nx],[y,,...ny])=>score(y,ny)-score(x,nx)))
  const prefs:Preferences={days:ids('days'),gear:ids('gear'),focus:ids('focus'),risk:[],
    home:a.home?.[0]==='1'?1:0,min:Number(a.min?.[0]),rest:60,
    goal:Number(a.goal?.[0]) as Preferences['goal'],level:Number(a.level?.[0]) as Preferences['level'],
    warm:false,cool:false}
  return {choices,prefs}
}

// Only the current device's preview profile. Never open the Phase 0 store.
export async function profileStore(action:'read'|'delete'|'save',answers?:Answers){
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('hamset-preview-profile',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('profiles')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>resolve(req.result)
  })
  try{
    return await new Promise<unknown>((resolve,reject)=>{
      const tx=db.transaction('profiles',action==='read'?'readonly':'readwrite')
      const store=tx.objectStore('profiles')
      if(action==='save')store.put({version:1,answers},'local')
      if(action==='delete')store.delete('local')
      const read=store.get('local')
      tx.oncomplete=()=>resolve(read.result)
      tx.onabort=()=>reject(tx.error)
    })
  }finally{db.close()}
}
