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
  bodyweight?:boolean
  optIn?:boolean
  manual?:boolean
}
const index:Record<string,Prescription>=rules
export const rule=(id:ExerciseKey)=>index[id]
export const holdSeconds=(id:ExerciseKey)=>rule(id)?.seconds
export function homeGear(id:number){
  return id<6 || (id>=50 && id<=65) || [66,72,74,75].includes(id)
}
export function assistance(id:ExerciseKey){
  if(id==='planfit:assisted-pull-up')return 'machine'
  if(id==='planfit:band-assisted-pull-up'||id==='planfit:band-assisted-chin-up')return 'band'
}
export function shoulderAction(id:ExerciseKey){
  if(id==='planfit:dumbbell-front-raise')return 'front'
  if(id===29039)return 'yRaise'
  if(id==='planfit:dumbbell-bent-over-lateral-raise')return 'rear'
  if([667,682,'planfit:band-lateral-raise','planfit:air-lateral-raise','planfit:seated-lateral-raise-machine'].includes(id))return 'lateral'
  const spec=rule(id)
  if(spec?.focus===1&&['rear','lateral'].includes(spec.kind))return spec.kind
}

// Compare joint actions independently of Studio group and body-map indices.
const actions:Record<string,string>={
  'planfit:barbell-hip-thrust':'benchThrust',29058:'benchThrust',
  'planfit:dumbbell-reverse-curl':'reverseCurl',
  29002:'rearElevatedSplit',29015:'rearElevatedSplit','planfit:dumbbell-bulgarian-split-squat':'rearElevatedSplit',
  29011:'staticSplit',
  29094:'frontElevatedSplit',
  'planfit:dumbbell-split-squat':'staticSplit',
  'planfit:smith-machine-split-squat':'staticSplit',
  'planfit:smith-machine-bulgarian-split-squat':'rearElevatedSplit',
  'planfit:dumbbell-walking-lunge':'walkingLunge',
  'planfit:smith-machine-lunge':'reverseLunge',
  'planfit:dumbbell-hip-thrust':'benchThrust',
  'planfit:smith-machine-hip-thrust':'benchThrust',
  'planfit:kettlebell-deadlift':'bellDeadlift',
  'planfit:cable-romanian-deadlift':'cableHinge',
  'planfit:good-morning':'goodMorning',
  'planfit:standing-leg-curl':'wallCurl',
  'planfit:one-leg-extension':'singleExtension',
  'planfit:one-leg-press-4195':'singlePress',
  29046:'benchHandRow',
  29004:'supportedRow',
  29100:'underhandMachineRow',
  'planfit:wide-grip-pull-up':'wideOverhand',
  'planfit:close-grip-chin-up':'narrowUnderhand',
  29048:'floorZPress',
  29079:'overhandMachinePress',
  29081:'neutralMachinePress',
  29060:'front',
  'planfit:plate-front-raise':'front',
  29049:'zottman',
  29090:'reversePreacher',
  29085:'reversePreacher',
  29088:'seatedLowCurl',
  'planfit:barbell-reverse-curl':'reverseCurl',
  'planfit:ez-bar-reverse-curl':'reverseCurl',
  29098:'standingRollout',
  'planfit:russian-twist':'seatedTwist',
  'planfit:reverse-plank':'reversePlank',
  'planfit:hip-adduction-machine':'adduction',
  'planfit:standing-hip-abduction':'abduction',
  'planfit:band-lateral-walk':'abduction',
  'planfit:barbell-shrug':'shrug',
  'planfit:dumbbell-shrug':'shrug',
  'planfit:cable-shrug':'shrug',
  'planfit:assisted-pull-up':'assistedOverhand','planfit:band-assisted-pull-up':'assistedOverhand',
  'planfit:band-assisted-chin-up':'assistedUnderhand',
  'planfit:hip-bridge':'floorBridge',702:'floorBridge',
  'planfit:bicycle-crunch':'bicycle','planfit:standing-bicycle':'bicycle',
  'planfit:one-arm-kettlebell-row':'oneArmRow',495:'oneArmRow',
  'planfit:pike-push-up':'pike',
  'planfit:incline-push-up':'handsElevated','planfit:decline-push-up':'feetElevated',
  'planfit:wide-push-up':'widePushUp','planfit:diamond-push-up':'closePushUp',29030:'closePushUp',
  29036:'frontElevatedSplit',29095:'smithHinge',
  29061:'supportedRow','planfit:incline-row':'supportedRow',29065:'supportedRow',
  29069:'forwardLunge','planfit:lunge':'forwardLunge','planfit:dumbbell-lunge':'forwardLunge',
  29072:'reverseLunge',29009:'reverseLunge','planfit:dumbbell-backward-lunge':'reverseLunge','planfit:backward-lunge':'reverseLunge',
  29067:'curl',224:'curl',29029:'curl','planfit:barbell-bicep-curl':'curl','planfit:ez-bar-bicep-curl':'curl',
  'planfit:cable-bicep-curl':'curl','planfit:band-bicep-curl':'curl',
  776:'overheadExtension',29024:'overheadExtension',
  54:'inclinePress','planfit:incline-dumbbell-bench-press':'inclinePress',
  'planfit:incline-smith-machine-bench-press':'inclinePress','planfit:incline-chest-press-machine':'inclinePress',
  230:'horizontalFly','planfit:pec-deck-fly':'horizontalFly',349:'inclineFly',
  201:'declinePress',468:'machinePress',
  45:'horizontalPress',225:'horizontalPress',716:'horizontalPress',580:'horizontalPress',
  'planfit:knee-push-up':'horizontalPress','planfit:cable-chest-press':'horizontalPress',29038:'horizontalPress'
}
export function swapAction(id:ExerciseKey){
  const kind=rule(id)?.kind
  return actions[id]??shoulderAction(id)??(kind&&['wristFlexion','wristExtension','abduction','rollout','sideBend','shrug'].includes(kind)?kind:undefined)
}
// Describes the emphasis of reviewed variants, without adding new recovery groups.
export const emphasisLabels={
  wristExtension:'بازکننده‌های مچ',wristFlexion:'خم‌کننده‌های مچ',
  upperChest:'بالای سینه',midChest:'میانهٔ سینه',
  front:'جلوی سرشانه',lateral:'بخش جانبی سرشانه',rear:'پشت سرشانه'
}
export function emphasis(id:ExerciseKey):keyof typeof emphasisLabels|undefined{
  switch(swapAction(id)){
    case 'wristExtension':return 'wristExtension'
    case 'wristFlexion':return 'wristFlexion'
    case 'feetElevated':case 'inclinePress':case 'inclineFly':return 'upperChest'
    case 'widePushUp':case 'horizontalPress':case 'horizontalFly':return 'midChest'
    case 'front':return 'front'
    case 'lateral':return 'lateral'
    case 'rear':return 'rear'
  }
}
export const sameAction=(a:ExerciseKey,b:ExerciseKey)=>swapAction(a)===swapAction(b)
