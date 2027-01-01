import {retired,availableAt,current,reviewedGear} from './review.ts'
import {levelFor,neckPress,pressWarmup,prerequisites,rule,homeGear,sameAction} from './coaching.ts'
import type {Exercise,ExerciseKey} from './catalog'
import type {Plan} from './migration'
import type {Answers} from './profileStore'
import type {Groups} from './planner'
import {equipmentNames} from './questionnaire.ts'
import {requirements} from './planner.ts'

const extra:Record<string,number[]>={}
function register(keys:string, ...gear:number[]){
  for(const key of keys.split(' '))extra['planfit:'+key]=gear
}
register('lunge side-plank mountain-climber burpee jumping-jack bird-dog dead-bug hip-bridge lying-lat-pulldown pushup-plus bodyweight-overhead-press bodyweight-bent-over-lateral-raise one-leg-deadlift hands-release-pushup bear-pushup kneeling-cobra-push-up cobra-push-up rotating-pushup lunge-twist squat-burpee standing-hamstring-stretch')
register('staggered-deadlift',0)
register('standing-dumbbell-shoulder-press standing-dumbbell-fly dumbbell-romanian-deadlift standing-dumbbell-side-kick',0)
register('dumbbell-seated-good-morning dumbbell-leg-extension',0,6)
register('pull-up chin-up wide-grip-pull-up close-grip-pull-up close-grip-chin-up toes-to-bar',13)
register('leg-extension one-leg-extension',37)
register('seated-leg-press calf-raise-on-seated-leg-press-machine',38)
register('single-leg-seated-leg-curl',40)
register('single-lying-leg-curl',39)
register('pec-deck-fly pec-deck-rear-delt',28)
register('incline-chest-press-machine',25)
register('vertical-chest-press converging-chest-press-machine',22)
register('lat-pulldown-machine one-arm-lat-pulldown back-lat-pulldown',47)
register('cable-chest-press overhead-cable-bicep-curl',14)
register('cable-bicep-curl one-arm-cable-bicep-curl',16)
register('barbell-bicep-curl barbell-calf-raise',5)
register('ez-bar-bicep-curl',3)
register('band-bicep-curl',54)
register('standing-calf-raise-machine seated-calf-raise-machine',33)
register('step-box-leg-curl bodyweight-step-up-on-stepbox calf-raise',63)
register('mountain-climber-with-towel',56)
register('leg-bicep-curl',6)
register('shoulder-tab-push-up knee-push-up pike-push-up arm-walking-push-up floor-inverted-shoulder-press one-leg-knee-up pistol-squat hip-extension')
register('backward-lunge side-lunge hip-abduction side-kick-back cross-lunge jump-squat leg-raise bicycle-crunch')
register('v-up cross-body-crunch oblique-crunch reverse-plank russian-twist hollow reverse-crunch criss-cross')
register('side-leg-raise plank-push-up rotation-push-up full-plank heel-touch-crunch running wide-squat glute-kick-back-and-side-kick')
register('glute-kick-back-and-cross leg-raise-hip-lift side-raise-and-kick sumo-squat-floor-touch starfish-crunch spiderman-push-up arm-and-leg-lift')
register('front-kick plank-lateral-raise plank-jack high-knee-squat hindu-push-up jump-lunge flutter-kick side-knee-up')
register('standing-bicycle crossover-toe-touch archer-push-up diamond-push-up wide-push-up twist-superman criss-cross-elbow-to-knee stepback-handraise')
register('touchdown criss-cross-jack criss-cross-jump high-knee-skips jack-step low-lunge-twist side-kick-burpee slow-burpee')
register('worlds-greatest-stretch twist-knee-thrust prone-t-raise prone-a-raise prone-w-raise single-leg-plank marching-on-spot place-jog')
register('briskly-walking walking kneeling-triceps-extension overhead-triceps-extension arm-crossover-triceps standing-elbow-clap standing-elbow-touch circles-arm-triceps')
register('shoulder-external-and-internal-rotation prayer-push side-mountain-climber alternate-heel-touch-side-kick-squat basic-toe-touch alternating-ankle-touch bodyweight-knee-thrust bodyweight-woodchoppers')
register('butt-kick-row inchworm-mountain-climbers leg-front-lift-jack lunge-with-leg-lift skater-hop-tap air-lateral-raise rainbow-plank mountain-climbing')
register('sky-bike walk double-crunch dance split-squat standing-hip-abduction v-sit belly-dance')
register('zumba-dance hand-release-push-up narrow-squat low-lunge full-planche tuck-planche the-swimming prone-y-raise')
register('one-arm-push-up pause-push-up cross-leg-raise the-hundred the-roll-up the-roll-over the-one-leg-circle the-rolling-back')
register('the-one-leg-stretch the-double-leg-stretch the-spine-stretch the-cork-screw the-saw the-swan-dive the-neck-pull the-spine-twist')
register('the-jack-knife the-teaser the-side-kick-kneeling clamshell the-double-leg-kick the-scissors the-bicycle the-shoulder-bridge')
register('the-side-kick spider-crawl tai-chi kneeling-upper-back-rotation lying-floor-row-with-bent-knee seal-pushup sphinx standing-back-squeeze')
register('standing-upright-palms-back-squeeze swimmer-kicks kneeling-back-rotation-stretch lying-prone-w-to-t lying-prone-w-to-y palm-press-back plank-arm-lifts pulse-row')
register('arm-crossover-chest standing-elbow-touches standing-straight-arm-chest-fly chest-fly-and-pressup criss-cross-arms-lift criss-cross-arms-prayer-push kneeling-shoulder-tap-pushup lay-down-pushup')
register('lying-floor-fly rotational-pushup-knee-tap shoulder-tap circles-arm-shoulder lying-rear-lateral-raise standing-swimmer standing-around-the-world standing-overhead-shoulder-stretch')
register('backhand-raise elbow-touch-and-pressup underhand-circle-draw body-saw-plank fire-hydrant z-up reverse-clamshell lying-leg-raise-clap')
register('alternating-knee-tuck')
register('dumbbell-deadlift renegade-row dumbbell-front-raise dumbbell-bent-over-lateral-raise dumbbell-shrug dumbbell-upright-row dumbbell-behind-neck-press dumbbell-lunge',0)
register('dumbbell-sumo-squat one-leg-dumbbell-deadlift dumbbell-side-bend dumbbell-tricep-extension dumbbell-hammer-curl dumbbell-reverse-curl dumbbell-stiff-leg-deadlift one-arm-dumbbell-lateral-raise',0)
register('dumbbell-clean dumbbell-power-clean one-arm-dumbbell-snatch dumbbell-backward-lunge straight-arm-dumbbell-kick-back dumbell-russian-twist dumbbell-around-the-world dumbbell-split-squat',0)
register('dumbbell-swing dumbbell-zottman-curl dumbbell-overhead-press one-arm-dumbbell-overhead-press hip-hugger dumbbell-cross-lunge dumbbell-walking-lunge dumbbell-wide-squat',0)
register('dumbbell-kickback dumbbell-drag-curl dumbbell-prone-w-raise dumbbell-prone-a-raise dumbbell-prone-t-raise devil-press one-arm-dumbbell-clean-and-press dumbbell-clean-and-press',0)
register('dumbbell-side-lunge dumbbell-staggered-deadlift dumbbell-narrow-squat one-arm-dumbbell-front-raise dumbbell-squat-to-overhead-press dumbbell-push-jerk dumbbell-plank-pull-through dumbbell-reverse-raise',0)
register('dummbbell-hang-clean dumbell-external-rotation waiter-curl dumbbell-famers-walk b-stance-romanian-deadlift dumbbell-bent-over-row dumbbell-standing-front-and-lateral-raise dumbbell-behind-back-curl',0)
register('dumbbell-cuban-press bent-over-wide-dumbbell-row shoulder-to-shoulder-press gorilla-row zottoman-curl dumbbell-march poliquin-lateral-raise crossbody-hammer-curl',0)
register('barbell-row pendlay-row barbell-front-raise barbell-shrug barbell-upright-row barbell-stiff-leg-deadlift sumo-deadlift barbell-thruster',5)
register('barbell-tricep-extension barbell-reverse-curl underhand-barbell-row barbell-hang-clean barbell-hang-snatch barbell-muscle-clean barbell-power-snatch barbell-power-clean',5)
register('barbell-snatch-high-pull barbell-reverse-raise barbell-drag-curl barbell-clean-and-press barbell-staggered-deadlift one-leg-barbell-deadlift pause-deadlift barbell-push-jerk',5)
register('pause-sumo-deadlift hang-power-clean speed-pull barbell-bent-over-row reverse-grip-overhead-press reverse-grip-shoulder-press',5)
register('kettlebell-row kettlebell-sumo-deadlift-highpull kettlebell-swing kettlebell-deadlift one-arm-kettlebell-row kettlebell-strict-press kettlebell-around-head-rotation kettlebell-front-squat',1)
register('kettlebell-turkish-get-up one-arm-kettlebell-snatch kettlebell-hang-clean kettlebell-thruster one-arm-kettlebell-swing kettlebell-push-up kettlebell-lunge kettlebell-goblet-squat',1)
register('one-leg-kettlebell-deadlift kettlebell-staggered-deadlift kettlebell-side-bend kettlebell-windmill kettlebell-sumo-squat kettlebell-wide-squat kettlebell-chop-and-lift kettlebell-shoulder-press',1)
register('kettlebell-bottom-up-press',1)
register('plate-front-raise plate-overhead-press',2)
register('ez-bar-front-raise ez-bar-reverse-curl ezbar-drag-curl ez-bar-upright-row',3)
register('barbell-squat barbell-wide-squat barbell-narrow-squat front-squat rack-pull pause-squat',5,10)
register('dumbbell-preacher-curl one-arm-dumbbell-preacher-curl',0,11)
register('dumbbell-step-box-backward-lunge',0,63)
register('one-arm-dumbbell-row dumbbell-pullover one-arm-dumbbell-bench-press lying-dumbbell-tricep-extension dumbbell-bulgarian-split-squat',0,6)
register('incline-dumbbell-bench-press incline-row',0,7)
register('band-bent-over-row band-deadlift band-front-raise band-lateral-raise band-squat band-hammer-curl band-reverse-fly band-overhead-press band-one-arm-curl band-lateral-walk band-glute-bridge',54)
register('ab-wheel',18)
register('seated-row-machine one-arm-seated-cable-row underhand-seated-cable-row',46)
register('t-bar-row-machine',48)
register('back-extension-machine',43)
register('cable-crossover low-cable-crossover reverse-cable-fly standing-cabel-fly',14)
register('cable-crunch one-arm-cable-tricep-pushdown cable-rope-tricep-extension arm-pulldown cable-reverse-push-down',15)
register('cable-side-bend cable-shrug cable-reverse-curl cable-front-raise cable-lateral-raise cable-upright-row',16)
register('shoulder-press-machine one-arm-shoulder-press-machine',29)
register('seated-lateral-raise-machine standing-lateral-raise-machine',27)
register('hack-squat-machine one-leg-hack-squat',34)
register('hip-adduction-machine',36)
register('hip-abduction-machine',35)
register('abdominal-machine',20)
register('torso-rotation rotary-torso-machine',21)
register('seated-dips-machine',30)
register('overhead-tricep-extension-machine triceps-press-machine',31)
register('preacher-curl-machine',23)
register('assisted-pull-up assisted-chin-up',42)
register('smith-machine-barbell-row',17)
register('incline-smith-machine-bench-press',17,7)
register('decline-smith-machine-bench-press',17,8)
register('deadlift romanian-deadlift overhead-press',5)
register('treadmill-running warmup-treadmill-running',65)
register('circles-elbow-arm-biceps')
register('above-head-chest-stretch kneeling-lat-stretch standing-quadriceps-stretch single-leg-stretch seated-calf-stretch seated-bent-knee-shoulder-flexor-depresor-retractor-stretch')
register('barbell-hip-thrust',5,6)
register('landmine-squat',26,5)
extra['hamset:floor-calf']=[]
register('back-extension',49)
register('lying-back-extension')
const alternatives=[
  ['knee-push-up','pec-deck-fly','cable-chest-press','incline-chest-press-machine','kettlebell-push-up'],
  ['standing-lateral-raise-machine','band-overhead-press','bodyweight-overhead-press','air-lateral-raise'],
  ['seated-dips-machine','kneeling-triceps-extension'],
  ['abdominal-machine','reverse-crunch','standing-bicycle','cable-crunch'],
  ['band-bent-over-row','kettlebell-row','barbell-row','lying-lat-pulldown'],
  ['barbell-bicep-curl','ez-bar-bicep-curl','band-bicep-curl','cable-bicep-curl'],
  ['seated-leg-press','leg-extension','kettlebell-goblet-squat','lunge'],
  ['one-leg-deadlift','dumbbell-romanian-deadlift','staggered-deadlift'],
  ['standing-hip-abduction'],
  ['calf-raise']
]
const parts=['chest','shoulder','triceps','core','back','biceps']
const extraGroups:Record<string,number>={
  'dumbbell-stiff-leg-deadlift':7,'landmine-squat':6,'dumbbell-backward-lunge':6,'leg-extension':6,'one-leg-extension':6,'seated-leg-press':6,lunge:6,
  'single-lying-leg-curl':7,'single-leg-seated-leg-curl':7,'one-leg-deadlift':7,'dumbbell-romanian-deadlift':7,'step-box-leg-curl':7,
  'barbell-hip-thrust':8,'dumbbell-reverse-curl':5,'barbell-reverse-curl':5,'dumbbell-shrug':4,'barbell-shrug':4,'back-extension':4,'lying-back-extension':4,'back-extension-machine':4,
  'hip-bridge':8,'calf-raise':9,'standing-calf-raise-machine':9,'seated-calf-raise-machine':9
}
export function equipmentPolicy(rows:Exercise[],groups:Groups,a:Answers){
  const gear=new Set((a.gear??[]).map(Number))
  const byId=new Map<ExerciseKey,Exercise>()
  const needs=new Map<ExerciseKey,number[]>()
  const muscles=new Map<ExerciseKey,number>()
  for(const row of rows){
    byId.set(row.id,row)
    if(row.legacyId)byId.set(row.legacyId,row)
    const recipe=rule(row.id)
    if(recipe){
      needs.set(row.id,recipe.gear)
      muscles.set(row.id,recipe.focus===10?5:[11,12].includes(recipe.focus)?4:recipe.focus)
      continue
    }
    const key=String(row.id).replace('planfit:','')
    const leg=/calf/.test(key)?9:/leg-curl|deadlift|hamstring/.test(key)?7:/hip|glute|bridge/.test(key)?8:6
    const group=extraGroups[key]??(row.part==='leg'&&/calf|leg-curl|deadlift|glute|bridge|squat|lunge|leg-press/.test(key)?leg:parts.indexOf(row.part))
    if(group>=0)muscles.set(row.id,group)
    const list=extra[row.id]
    if(list)needs.set(row.id,list)
    if(row.equipment==='foamroller')needs.set(row.id,[59])
    if(row.equipment==='massageball')needs.set(row.id,[60])
  }
  for(const id of [25,254,255,310,316,536,652,676,785,820,850,859])needs.set(id,[])
  needs.set(490,[6]);needs.set(614,[5])
  groups.forEach((list,i)=>list.forEach(([id,,...items])=>{
    needs.set(id,requirements(id,items));muscles.set(id,i)
  }))
  for(const row of rows){
    const kit=reviewedGear(row.id)
    if(kit)needs.set(row.id,kit)
  }
  const expanded=groups.map((list,i)=>[...list,...(alternatives[i]??[]).flatMap(key=>{
    const row=byId.get(`planfit:${key}`)
    const items=row&&needs.get(row.id)
    if(!row||!items)return []
    muscles.set(row.id,i)
    return [[row.id,row.title,...items] as const]
  })])
  const level=a.status?.[0]==='2'?0:Number(a.level?.[0]??0)
  const approved=(key:ExerciseKey)=>{
    const spec=rule(key)
    return (levelFor(key)??Infinity)<=level&&!spec?.manual&&(!spec?.optIn||!!a.like?.includes(String(key)))
  }
  for(const row of rows){
    const spec=rule(row.id)
    if(!spec||!approved(row.id)||spec.focus>=10||spec.optIn||expanded[spec.focus]?.some(([id])=>id===row.id))continue
    expanded[spec.focus]?.push([row.id,row.title,...spec.gear])
  }
  const home=a.home?.[0]==='1'
  expanded.forEach((list,i)=>{
    expanded[i]=list.filter(([id])=>current(id)&&approved(id)).map(([id,title,...gear])=>[id,byId.get(id)?.title??title,...(reviewedGear(id)??gear)] as const)
  })
  const avoid=new Set((a.avoid??[]).map(Number))
  function reason(id:ExerciseKey,session?:Plan['creator']){
    const row=byId.get(id)
    if(row&&retired.has(row.id))return 'در فهرست حرکات حذف‌شده'
    const checks=row&&prerequisites[row.id]
    if(checks&&(level!==2||a.status?.[0]==='0'||a.hold?.[0]!=='0'||a.risk?.length||
      ['pain','injuries','limits','mobility'].some(k=>a[k]?.some(v=>v.trim()))||
      checks.some(k=>a[k]?.[0]!=='1')||(row.id===neckPress&&pressWarmup.some(k=>avoid.has(Number(k))))))
      return 'نیاز به بررسی آمادگی در بخش محدودیت‌های حرکتی'
    const items=row&&needs.get(row.id)
    if(!items)return 'تجهیزات این حرکت هنوز تأیید نشده است'
    if(session&&row.homeOnly&&!home&&!session.home)return 'فقط برای تمرین در خانه'
    if(items.some(k=>session?.excluded?.includes(k)))return 'وسیلهٔ لازم در این جلسه کنار گذاشته شده است'
    const missing=items.filter(k=>!gear.has(k))
    if(missing.length)return 'نیاز به '+missing.map(k=>equipmentNames[k]).join('، ')
    if((home||session?.home)&&items.some(k=>!homeGear(k)))return 'خارج از امکانات حالت خانه'
    if(avoid.has(Number(row.id)))return 'در فهرست حرکات حذف‌شده'
    return ''
  }
  const blocked=(p:Plan)=>[...p.before,...p.after].some(id=>!!prerequisites[id])||[...p.before,...p.ids,...p.after].some(id=>reason(id,p.creator))
  function replacement(id:ExerciseKey,p:Plan,allowed?:SwapGuard){
    if(a.hold?.[0]!=='0'||a.risk?.length)return
    const from=byId.get(id)
    if(!from)return
    const group=muscles.get(from.id)
    if(group==null)return
    const used=new Set([...p.before,...p.ids,...p.after].map(x=>byId.get(x)?.id))
    const preferred=(a.like??[]).map(Number)
    const rank=(x:Exercise)=>Number(preferred.includes(Number(x.id)))*4+
      Number(typeof x.id==='number')*2+Number(!needs.get(x.id)?.length)
    const atHome=home||!!p.creator?.home
    return (expanded[group]??[]).map(([k])=>byId.get(k)!).filter(x=>x&&availableAt(x.id,atHome)&&
      (!allowed||allowed(from.id,x.id))&&sameAction(from.id,x.id)&&approved(x.id)&&!rule(x.id)?.optIn&&!used.has(x.id)&&!reason(x.id,p.creator))
      .sort((x,y)=>rank(y)-rank(x))[0]
  }
  return {home,approved,needs,reason,blocked,replacement,expanded,byId,muscles,suggest:a.hold?.[0]==='0'&&!a.risk?.length}
}
export type SwapGuard=(from:ExerciseKey,to:ExerciseKey)=>boolean
export type Policy=ReturnType<typeof equipmentPolicy>
export function swap(p:Plan,phase:'ids'|'before'|'after',index:number,to:ExerciseKey):Plan{
  const list=[...p[phase]],old=list[index]!
  list[index]=to
  const next={...p,[phase]:list}
  if(phase==='ids'&&p.targetsById?.[old]){
    next.targetsById={...p.targetsById,[to]:p.targetsById[old]!}
    if(!list.includes(old))delete next.targetsById[old]
  }
  return next
}
