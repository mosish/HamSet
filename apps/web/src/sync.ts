import {client} from './auth'
import {profileStore,type RecordV1} from './profileStore'

export async function sync(owner:string,local:RecordV1|undefined,check:(v:RecordV1)=>void,
  choice?:'device'|'cloud',seen?:string){
  if(!client||owner==='local'||!navigator.onLine)throw Error('Offline')
  const table=()=>client!.from('hamset_profiles')
  const {data,error}=await table().select('answers,work,revision,version').eq('user_id',owner).maybeSingle()
  if(error)throw error
  const remote=data?.revision as string|undefined
  if(choice&&remote!==seen)return {conflict:true,remote}
  if(!data&&!local)return {}
  if(data){
    if(!remote||data.version!==1||data.work?.source!==undefined)throw Error('Invalid remote')
    check(data)
  }
  if(local?.revision&&remote===local.revision)return {base:remote}
  const base=local?.base
  if(!choice&&remote!==base&&local&&local.revision!==base)return {conflict:true,remote}
  if(!choice&&local&&!data&&base)return {conflict:true,remote}
  if(data&&(!local||choice==='cloud'||(!choice&&local.revision===base))){
    const next:RecordV1={version:1,answers:data.answers,revision:remote,base:remote,cloud:true,
      work:{plans:{},history:[],...data.work,source:local?.work?.source}}
    return {value:await profileStore(owner,'restore',local,next)}
  }
  if(!local?.revision||choice==='cloud')throw Error('Missing device profile')
  check(local)
  const {source,...work}=local.work??{plans:{},history:[]}
  const row={user_id:owner,version:1,revision:local.revision,answers:local.answers,work}
  const result=await (data?table().update(row).eq('user_id',owner).eq('revision',remote!):table().insert(row)).select('revision').single()
  if(result.error)throw result.error
  return {base:local.revision}
}

export async function removeSnapshot(owner:string,revision:string){
  if(!client||owner==='local')throw Error()
  const {error}=await client.from('hamset_profiles').delete().eq('user_id',owner).eq('revision',revision).select('revision').single()
  if(error)throw error
}
