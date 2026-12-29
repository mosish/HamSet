import {client} from './auth'
import {profileStore,type RecordV1} from './profileStore'
import {batchChanges,anchor,equal,operation,reconcile,unpack,wire,type Choice,type Wire} from './reconcile'

type Outcome={value?:RecordV1,conflict?:boolean,remote?:string,reasons?:string[]}
export async function sync(owner:string,local:RecordV1|undefined,check:(v:RecordV1)=>void,
  choice?:Choice,seen?:string,playing=false):Promise<Outcome>{
  if(!client||owner==='local'||!navigator.onLine||local&&!local.cloud)throw Error('Offline')
  const table=()=>client!.from('hamset_profiles')
  const {data,error}=await table().select('answers,work,revision,version').eq('user_id',owner).maybeSingle()
  if(error)throw error
  const remote=data?.revision as string|undefined
  if(choice&&remote!==seen)return {conflict:true,remote,reasons:['تغییر مجدد نسخه حساب']}
  if(!data&&!local)return {}
  if(playing&&remote!==local?.base&&remote!==local?.revision)return {}
  const other=data?unpack(data,local):undefined
  if(other)check(other)
  if(!local&&other){
    return {value:await profileStore(owner,'restore',undefined,{...other,syncConsent:(data?.work as Wire|undefined)?.syncMeta?2:undefined,anchor:(data?.work as Wire|undefined)?.syncMeta?anchor(other):undefined,outbox:[]})}
  }
  if(!local?.revision||!local.index)throw Error('Missing device profile')
  check(local)
  if(!data&&local.base&&choice!=='device')return {conflict:true,reasons:['نسخه حساب حذف شده است']}
  const clean=local.revision===local.base
  const legacy=!(data?.work as Wire|undefined)?.syncMeta
  if(other&&remote===local.revision&&!legacy&&clean&&local.anchor)return {}
  let next=local
  if(other&&remote!==local.base&&remote!==local.revision){
    const {merged,conflicts}=reconcile(local,other,choice)
    if(conflicts.length&&!choice)return {conflict:true,remote,reasons:conflicts}
    check(merged)
    if(conflicts.length){
      await profileStore(owner,'remoteCopy',local,other)
      await profileStore(owner,'checkpoint',local)
    }
    next=merged
  }
  const identical=other&&equal(next.answers,other.answers)&&equal(next.work,other.work)&&equal(next.index?.history,other.index?.history)&&equal(next.index?.removed??[],other.index?.removed??[])
  const received=other&&(identical||remote===local.revision||clean&&next===local&&remote===local.base)
  let revision=remote
  if(received)next=other!
  if(!received||legacy){
    revision=next===local&&remote!==local.revision?local.revision:crypto.randomUUID()
    const pending=local.outbox?.length?local.outbox:[operation(local)]
    const previous=(data?.work as Wire|undefined)?.syncMeta?.operations??[]
    const removed=new Set(next.index?.removed?.map(t=>t.id))
    const operations=[...new Map([...previous,...pending].map(op=>[op.id,op])).values()]
      .filter(op=>!op.session||!removed.has(op.session)).slice(-512)
    const changes=other&&!legacy&&next===local?batchChanges(local,other):undefined
    const latest=await profileStore(owner,'read')
    if(latest?.revision!==local.revision||!latest.cloud)throw Error('Device changed')
    if(changes){
      const result=await client.rpc('hamset_apply_batch',{p_owner:owner,p_base:remote,p_operations:pending,p_changes:changes})
      if(result.error||result.data!==revision)throw Error('Batch needs retry')
    }else{
      const row={user_id:owner,version:1,revision,answers:next.answers,work:wire(next,operations)}
      const result=await (data?table().update(row).eq('user_id',owner).eq('revision',remote!):table().insert(row)).select('revision').single()
      if(result.error||result.data?.revision!==revision)throw Error('Retry changed revision')
    }
  }
  const updated={...next,revision,base:revision,cloud:true,syncConsent:2 as const,outbox:[],anchor:anchor(next)}
  const changed=!equal(next.work,local.work)||!equal(next.answers,local.answers)
  return {value:await profileStore(owner,changed?'restore':'merge',local,updated)}
}

export async function removeSnapshot(owner:string,revision:string){
  if(!client||owner==='local')throw Error()
  const {error}=await client.from('hamset_profiles').delete().eq('user_id',owner).eq('revision',revision).select('revision').single()
  if(error)throw error
}
