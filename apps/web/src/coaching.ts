import type {ExerciseKey} from './catalog'
import rules from './rules.generated.json' with {type:'json'}

interface Prescription {
  focus:number
  gear:number[]
  level:number
  kind:string
  side?:boolean
  seconds?:number
  compound?:boolean
  optIn?:boolean
  manual?:boolean
}
const index:Record<string,Prescription>=rules
export const rule=(id:ExerciseKey)=>index[id]
export const holdSeconds=(id:ExerciseKey)=>rule(id)?.seconds
export function homeGear(id:number){
  return id<6 || (id>=50 && id<=65) || [66,72,74,75].includes(id)
}
export function shoulderAction(id:ExerciseKey){
  if(id==='planfit:dumbbell-front-raise')return 'front'
  if(id===29039)return 'yRaise'
  if(id==='planfit:dumbbell-bent-over-lateral-raise')return 'rear'
  if([667,682,'planfit:band-lateral-raise','planfit:air-lateral-raise','planfit:seated-lateral-raise-machine'].includes(id))return 'lateral'
  const spec=rule(id)
  if(spec?.focus===1&&['rear','lateral'].includes(spec.kind))return spec.kind
}
