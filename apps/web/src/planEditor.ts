import type {Exercise,ExerciseKey} from './catalog'
import type {Plan,Work} from './migration'

export type Phase='before'|'ids'|'after'
export function contains(list:ExerciseKey[],item:Exercise){
  return list.some(id=>id===item.id||id===item.legacyId)
}
export function arrange(plan:Plan,phase:Phase,index:number,action:-1|0|1){
  const list=[...plan[phase]]
  const target=index+action
  if(index<0||index>=list.length||target<0||target>=list.length)return plan
  if(!action)list.splice(index,1)
  else [list[index],list[target]]=[list[target]!,list[index]!]
  if(phase==='ids'&&!action&&plan.targetsById){
    const targetsById={...plan.targetsById}
    if(!list.includes(plan.ids[index]!))delete targetsById[plan.ids[index]!]
    return {...plan,ids:list,targetsById}
  }
  return {...plan,[phase]:list}
}
export function updatePlan(work:Work,key:string,plan?:Plan):Work{
  if(work.run?.date===key)throw Error('Active session')
  const plans={...work.plans}
  if(!plan)delete plans[key]
  else{
    if(!plan.ids.length||![plan.sets,plan.reps,plan.rest].every(Number.isSafeInteger)||
       plan.sets<1||plan.sets>100||plan.reps<1||plan.reps>999||plan.rest<0||plan.rest>3600)
      throw Error('Invalid prescription')
    const {foundation,...manual}=plan
    plans[key]=structuredClone({...manual,off:false,custom:true})
  }
  return {...work,plans}
}

export function saveTemplate(work:Work,name:string,draft:Plan,id?:string):Work{
  const templates=work.templates??[],old=templates.find(t=>t.id===id)
  name=name.trim()
  if(!name||name.length>60||(id&&!old)||templates.some(t=>t.id!==id&&t.name===name))throw Error('Invalid template')
  const {before,ids,after,sets,reps,rest,targetsById,treadmillMinutes}=draft
  const plan=structuredClone({before,ids,after,sets,reps,rest,targetsById,treadmillMinutes})
  const keys=(p:Plan)=>[...p.before,...p.ids,...p.after]
  const remaining=old?keys(old.plan).map((key,i)=>({key,id:old.items[i]!})):[]
  const items=keys(plan).map(key=>{
    const i=remaining.findIndex(x=>x.key===key)
    return i<0?crypto.randomUUID():remaining.splice(i,1)[0]!.id
  })
  const value={name,plan,items,id:old?.id??crypto.randomUUID(),version:(old?.version??0)+1}
  return {...work,templates:old?templates.map(t=>t===old?value:t):[...templates,value]}
}
