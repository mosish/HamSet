import review from './review.json' with {type:'json'}
import type {ExerciseKey} from './catalog'

const active=new Set<ExerciseKey>(review.active as ExerciseKey[])
const floor=new Set<ExerciseKey>(review.floor as ExerciseKey[])
export const current=(id:ExerciseKey)=>active.has(id)
export const availableAt=(id:ExerciseKey,home:boolean)=>current(id)&&(home||!floor.has(id))
export const reviewedGear=(id:ExerciseKey)=>(review.gear as Record<string,number[]>)[id]
