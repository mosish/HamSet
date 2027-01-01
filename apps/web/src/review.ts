import review from './review.json' with {type:'json'}
import type {ExerciseKey} from './catalog'

// Preserve old log IDs while suppressing unapproved demos in historical sessions.
export const retired=new Set<ExerciseKey>(["planfit:pistol-squat","planfit:muscle-up","planfit:nordic-curl","planfit:single-leg-seated-leg-curl","planfit:sissy-squat"])
export const withheldDemo=(id:ExerciseKey)=>retired.has(id)||id==='planfit:split-squat'||id==='planfit:standing-hip-abduction'
const active=new Set<ExerciseKey>(review.active as ExerciseKey[])
const floor=new Set<ExerciseKey>(review.floor as ExerciseKey[])
export const current=(id:ExerciseKey)=>active.has(id)
export const availableAt=(id:ExerciseKey,home:boolean)=>current(id)&&(home||!floor.has(id))
export const reviewedGear=(id:ExerciseKey)=>(review.gear as Record<string,number[]>)[id]
