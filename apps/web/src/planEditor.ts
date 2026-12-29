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
    plans[key]=structuredClone({...plan,off:false,custom:true})
  }
  return {...work,plans}
}
