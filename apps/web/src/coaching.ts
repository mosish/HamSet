import review from './review.json' with {type:'json'}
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
const legacyLevels=new Map<string|number,number>()
for(const [level,ids] of Object.entries(review.legacyLevels)){
  for(const id of ids)legacyLevels.set(id,Number(level))
}
export const levelFor=(id:ExerciseKey)=>rule(id)?.level??legacyLevels.get(id)
export const holdSeconds=(id:ExerciseKey)=>rule(id)?.seconds
export function homeGear(id:number){
  return id<6 || (id>=50 && id<=65) || [66,72,74,75].includes(id)
}
export function assistance(id:ExerciseKey){
  if(id==='planfit:assisted-pull-up'||id==='planfit:assisted-dips')return 'machine'
  if(id==='planfit:band-assisted-pull-up'||id==='planfit:band-assisted-chin-up')return 'band'
}
export function shoulderAction(id:ExerciseKey){
  if(id===29089||id==='planfit:dumbbell-front-raise')return 'front'
  if(id===29039)return 'yRaise'
  if(id==='planfit:dumbbell-bent-over-lateral-raise')return 'rear'
  if([667,682,'planfit:band-lateral-raise','planfit:air-lateral-raise','planfit:seated-lateral-raise-machine'].includes(id))return 'lateral'
  const spec=rule(id)
  if(spec?.focus===1&&['rear','lateral'].includes(spec.kind))return spec.kind
}

// Compare joint actions independently of Studio group and body-map indices.
const actions:Record<string,string>={
  'planfit:side-plank':'sidePlank',
  'planfit:dumbbell-famers-walk':'farmerCarry',29068:'farmerCarry',
  60:'overheadPress',
  247:'seatedPress',
  432:'seatedPress',
  'planfit:standing-dumbbell-shoulder-press':'overheadPress',
  'planfit:band-overhead-press':'overheadPress',
  'planfit:bodyweight-overhead-press':'overheadPress',
  238:'oneArmOverhead',
  29070:'oneArmOverhead',
  86:'bentRow',
  'planfit:barbell-row':'bentRow',
  'planfit:band-bent-over-row':'bentRow',
  641:'parallelRow',
  'planfit:seated-row-machine':'parallelRow',
  881:'widePulldown',
  'planfit:lat-pulldown-machine':'widePulldown',
  857:'underhandPulldown',
  179:'closePulldown',
  29064:'closePulldown',
  424:'sledLegPress',
  'planfit:seated-leg-press':'horizontalLegPress',
  820:'backExtension',
  'planfit:back-extension':'backExtension',
  'planfit:back-extension-machine':'backExtension',
  96:'bilateralSquat',
  250:'bilateralSquat',
  306:'bilateralSquat',
  'planfit:band-squat':'bilateralSquat',
  'planfit:kettlebell-goblet-squat':'bilateralSquat',
  729:'backSquat',
  'planfit:barbell-squat':'backSquat',
  'planfit:romanian-deadlift':'hipHinge',
  'planfit:dumbbell-romanian-deadlift':'hipHinge',
  'planfit:dumbbell-stiff-leg-deadlift':'hipHinge',
  29071:'hipHinge',
  'planfit:deadlift':'deadlift',
  'planfit:dumbbell-deadlift':'deadlift',
  'planfit:band-deadlift':'deadlift',
  'planfit:one-leg-deadlift':'singleHinge',
  'planfit:one-leg-dumbbell-deadlift':'singleHinge',
  718:'calfStep',
  772:'calfStep',
  29057:'calfStep',
  770:'standingCalf',
  'planfit:calf-raise':'standingCalf',
  'hamset:floor-calf':'standingCalf',
  'planfit:dumbbell-hammer-curl':'hammer',
  'planfit:band-hammer-curl':'hammer',
  460:'lyingLegCurl',
  659:'seatedLegCurl',
  305:'hipKick',
  29020:'hipKick',
  847:'pushdown',
  'planfit:cable-rope-tricep-extension':'pushdown',
  'planfit:cable-crossover':'horizontalFly',
  50:'bridge',
  29037:'bridge',
  29008:'pushPress',
  29045:'pushPress',
  29018:'declineFly',
  29019:'inclineFly',
  'planfit:haining-knee-raise':'hangingKnee',
  29028:'supportedKnee',
  643:'seatedCalf',
  29099:'standingCrunch',
  551:'plank',
  'planfit:dead-bug':'crossStability',
  'planfit:bird-dog':'crossStability',
  97:'walkingLunge',
  'planfit:archer-pull-up':'archerPull',
  'planfit:arnold-press':'arnoldPress',
  'planfit:assisted-chin-up':'benchChin',
  'planfit:assisted-dips':'assistedDip',
  'planfit:box-barbell-squat':'boxSquat',
  29003:'guillotine',
  29006:'kasBridge',
  'planfit:barbell-walking-lunge':'singleStepLunge',
  'planfit:behind-neck-press':'behindNeck',
  29016:'seatedCableCurl',
  'planfit:v-bar-cable-pushdown':'vPushdown',
  'planfit:squat-clean':'powerClean',
  'planfit:close-grip-pull-up':'closeOverhand',
  29034:'standingRotation',
  29041:'inclineBackShrug',
  29043:'bracedRow',
  'planfit:dumbbell-step-up':'stepUp',
  29056:'ghdSitUp',
  'planfit:handstand-push-up':'invertedPress',
  'planfit:hammer-strength-plate-loaded-iso-lateral-bench-press':'horizontalPress',
  'planfit:hammer-strength-plate-loaded-iso-high-row':'highLeverRow',
  'planfit:hammer-strength-plate-loaded-iso-lateral-incline-press':'inclinePress',
  'planfit:low-row-machine':'highLeverRow',
  'planfit:hammer-strength-plate-loaded-iso-front-lat-pulldown':'dualFrontPull',
  'planfit:hammer-strength-plate-loaded-iso-lateral-shoulder-press':'independentPress',
  29066:'katana',
  29073:'kettlebellBentRow',
  'planfit:calf-raise-on-seated-leg-press-machine':'horizontalLegPress',
  29077:'leverLegPress',
  'planfit:rear-kick-machine':'machineKick',
  29078:'kelsoShrug',
  29080:'neutralDualPull',
  29082:'horizontalHandleRow',
  'planfit:pendulum-squat':'pendulumSquat',
  'planfit:reverse-grip-bench-press':'reverseBench',
  'planfit:underhand-barbell-row':'reverseBarRow',
  29086:'bracedReverseCurl',
  29087:'uprightCablePress',
  29089:'front',
  'planfit:one-arm-seated-cable-row':'highBracedRow',
  'planfit:smith-machine-overhead-press':'uprightSmithPress',
  'planfit:trap-bar-deadlift':'trapDeadlift',
  'planfit:assault-run':'treadmillWalk',
  29101:'supportedUnderhandTBar',
  29103:'twoBenchDip',
  'planfit:weighted-dips':'beltDip',
  'planfit:weighted-pull-up':'beltPull',
  29104:'anchoredTwist',
  29105:'wideBench',
  29106:'wideChin',
  29107:'wideSmith',
  227:'bilateralCurl',
  646:'supportedCurl',
  'planfit:dumbbell-seated-hammer-curl':'supportedHammer',
  'planfit:barbell-pullover':'barPullover',
  29051:'barPullover',
  'planfit:pullover-machine-back-target':'machinePullover',
  29014:'underhandTBar',
  'planfit:dips':'parallelDip',
  'planfit:jm-press':'jmPress',
  29096:'jmPress',
  'planfit:bench-dips':'benchDip',
  'planfit:cabel-y-raise':'standingCableY',
  29031:'supportedCuffY',
  29035:'highElbowRow',
  29040:'internalRotation',
  'planfit:barbell-upright-row':'uprightRow',
  'planfit:cable-upright-row':'uprightRow',
  'planfit:dumbbell-upright-row':'uprightRow',
  29075:'uprightRow',
  29102:'uprightRow',
  29001:'behindShrug',
  29093:'behindShrug',
  'planfit:belt-squat':'beltSquat',
  'planfit:leg-raise':'lyingLegRaise',
  704:'sitUp',
  'planfit:barbell-clean-and-press':'cleanPress',
  29097:'powerSnatch',
  'planfit:ski-erg':'skiErg',
  'planfit:assault-bike':'airBike',
  'planfit:elliptical-machine':'elliptical',
  'planfit:stationary-bike':'bike',
  'planfit:rowing-machine':'ergRow',
  'planfit:step-machine':'stairs',
  174:'flatClose',
  'planfit:decline-bench-press':'declinePress',
  'planfit:decline-smith-machine-bench-press':'declinePress',
  'planfit:incline-cable-bench-press':'inclinePress',
  'planfit:decline-dumbbell-fly':'declineFly',
  'planfit:hammer-decline-chest-press':'declineMachine',
  29007:'larsen',
  29042:'larsen',
  719:'flatClose',
  'planfit:close-grip-incline-bench-press':'inclineClose',
  29059:'inclineClose',
  'planfit:barbell-tricep-extension':'seatedOverhead',
  'planfit:one-arm-dumbbell-kickback':'singleKickback',
  'planfit:one-arm-cable-kickback':'singleKickback',
  'planfit:lying-barbell-tricep-extension':'lyingExtension',
  'planfit:overhead-cable-tricep-extension-i':'lowRopeExtension',
  'planfit:overhead-cable-tricep-extension-ii':'highRopeExtension',
  'planfit:overhead-tricep-extension-machine':'machineOverhead',
  29027:'lowBarExtension',
  'planfit:concentration-curl':'concentration',
  'planfit:cable-hammer-curl':'ropeHammer',
  'planfit:ezbar-preacher-curl':'preacher',
  'planfit:incline-dumbbell-curl':'alternatingIncline',
  'planfit:cable-reverse-curl':'reverseCurl',
  'planfit:barbell-drag-curl':'dragCurl',
  'planfit:one-arm-dumbbell-preacher-curl':'singlePreacher',
  'planfit:spider-dumbbell-curl':'spider',
  'planfit:bayesian-curl':'bayesian',
  'planfit:t-bar-row':'freeTBar',
  'planfit:pendlay-row':'floorRow',
  'planfit:rack-pull':'rackPull',
  'planfit:smith-machine-bent-over-row':'smithRow',
  'planfit:one-arm-cable-lat-pulldown':'supportedSinglePull',
  'planfit:neutral-grip-seated-cable-row':'parallelCableRow',
  'planfit:close-grip-cable-lat-pulldown':'benchClosePull',
  'planfit:neutral-grip-lat-pulldown':'neutralLat',
  'planfit:rope-arm-pulldown':'straightArmPull','planfit:arm-pulldown':'straightArmPull',
  'planfit:hammer-strength-plate-loaded-iso-lateral-wide-pulldown':'wideLeverLat',
  'planfit:seated-overhead-press':'seatedBarPress',
  'planfit:barbell-front-raise':'front',
  'planfit:cable-front-raise':'front',
  'planfit:cable-shoulder-press':'standingCablePress',
  'planfit:smith-machine-shrug':'shrug',
  'planfit:landmine-press':'twoLandmine',
  'planfit:one-arm-landmine-press':'oneLandmine',
  'planfit:cable-external-rotation':'externalRotation',
  'planfit:barbell-calf-raise':'floorBarCalf',
  'planfit:barbell-stiff-leg-deadlift':'stiffHinge',
  'planfit:glute-ham-raise':'gluteHam',
  'planfit:zercher-squat':'zercher',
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
  scapular:'جمع کردن کتف‌ها',
  wristExtension:'بازکننده‌های مچ',wristFlexion:'خم‌کننده‌های مچ',
  lowerChest:'پایین سینه',upperChest:'بالای سینه',midChest:'میانهٔ سینه',
  front:'جلوی سرشانه',lateral:'بخش جانبی سرشانه',rear:'پشت سرشانه'
}
export function emphasis(id:ExerciseKey):keyof typeof emphasisLabels|undefined{
  switch(swapAction(id)){
    case 'kelsoShrug':case 'inclineBackShrug':return 'scapular'
    case 'wristExtension':return 'wristExtension'
    case 'wristFlexion':return 'wristFlexion'
    case 'declinePress':case 'declineFly':case 'declineMachine':return 'lowerChest'
    case 'feetElevated':case 'inclinePress':case 'inclineFly':return 'upperChest'
    case 'widePushUp':case 'horizontalPress':case 'horizontalFly':return 'midChest'
    case 'front':return 'front'
    case 'lateral':return 'lateral'
    case 'rear':return 'rear'
  }
}
export const sameAction=(a:ExerciseKey,b:ExerciseKey)=>swapAction(a)!==undefined&&swapAction(a)===swapAction(b)

export const neckPress='planfit:behind-neck-press'
export const pressWarmup:ExerciseKey[]=[25,'planfit:shoulder-external-and-internal-rotation','planfit:circles-elbow-arm-biceps']
export const prerequisites:Record<string,string[]>={
  29003:['shoulderRange','guardedPress'],29056:['trunkControl'],
  [neckPress]:['neckPress'],'planfit:handstand-push-up':['inversion'],
  29105:['shoulderRange'],29107:['shoulderRange']
}

// The player asks on the final set. Imported logs can also report effort on earlier sets.
export function sessionReserve(sets:readonly {rir?:number}[]){
  const last=sets.at(-1)?.rir
  const reported=sets.flatMap(s=>s.rir===undefined?[]:[s.rir])
  if(reported.includes(0))return 0
  return last===undefined?undefined:Math.min(...reported)
}
