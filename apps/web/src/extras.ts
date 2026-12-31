import {availableAt} from './review.ts'
import type {ExerciseKey} from './catalog'
import type {Plan} from './migration'
import type {Policy} from './compatibility'

export const first='planfit:warmup-treadmill-running',last='planfit:treadmill-running'
export const isMill=(id:ExerciseKey)=>id===first||id===last
export function millPosition(p:Plan){
  return p.before.some(isMill)?'first':p.after.some(isMill)?'last':'off'
}
export function placeMill(p:Plan,where:string):Plan{
  const before=p.before.filter(id=>!isMill(id)),after=p.after.filter(id=>!isMill(id))
  if(where==='first')before.unshift(first)
  if(where==='last')after.push(last)
  return {...p,before,after}
}
export const duration=(p:Plan,id:ExerciseKey)=>isMill(id)?(p.treadmillMinutes??5)*60:30

const march='planfit:marching-on-spot',hip='planfit:standing-hip-abduction'
const rotation='planfit:shoulder-external-and-internal-rotation',elbow='planfit:circles-elbow-arm-biceps'
const core='planfit:kneeling-upper-back-rotation'
const routines:ExerciseKey[][]=[
  [255,25],[25,rotation],[elbow,25],[core,'planfit:bird-dog'],[254,rotation],[elbow,25],
  [march,96],[march,'planfit:stepback-handraise'],[hip,march],[march,96]
]
export const labels=['سینه','سرشانه','پشت بازو','میان‌تنه','پشت','جلو بازو','چهارسر','پشت ران','باسن','ساق']
const stretches:ExerciseKey[][]=[
  ['planfit:above-head-chest-stretch'],[676],[850],[785],['planfit:kneeling-lat-stretch'],
  ['planfit:seated-bent-knee-shoulder-flexor-depresor-retractor-stretch'],
  ['planfit:standing-quadriceps-stretch'],['planfit:standing-hamstring-stretch'],['planfit:low-lunge'],[652]
]
export function cooldowns(plan:Plan,policy:Policy){return warmups(plan,policy,stretches)}
export function addCooldown(plan:Plan,ids:ExerciseKey[]):Plan{
  return {...plan,after:[...plan.after.filter(id=>!isMill(id)),...ids,...plan.after.filter(isMill)]}
}
export function warmups(plan:Plan,policy:Policy,table=routines){
  const used=new Set([...plan.before,...plan.ids,...plan.after].map(id=>policy.byId.get(id)?.id))
  const groups=new Set<number>()
  if(policy.suggest)for(const id of plan.ids){
    const row=policy.byId.get(id)
    if(!row)continue
    const group=policy.muscles.get(row.id)??({leg:6,lower_back:4,forearm:5,cardio:6} as Record<string,number>)[row.part]
    if(group!=null)groups.add(group)
  }
  const ids:ExerciseKey[]=[]
  for(const slot of [0,1])for(const group of groups){
    const id=table[group]?.[slot]
    if(id!==undefined&&availableAt(id,plan.creator?.home??policy.home)&&policy.byId.has(id)&&!used.has(id)&&!policy.reason(id)){
      used.add(id);ids.push(id)
    }
  }
  return {ids,areas:[...groups].map(i=>labels[i]).join('، ')}
}
