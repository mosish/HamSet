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
