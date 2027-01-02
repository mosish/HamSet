import type {ExerciseKey} from './catalog'
import type {Result} from './migration'

// Count a cable stack once, regardless of pulley height or attachment.
// Benches, plates and straps are not separate training stations.
export function station(gear:readonly number[]){
  if(gear.some(k=>k>=14&&k<=16))return 14
  return gear.find(k=>k===17||k>=20&&k<=48||[68,69,70,71,73,78,79,88,89,90,93,94,97,98,99,100,101].includes(k))
}
export function styleMatch(style:number|undefined,gear:readonly number[]){
  if(style===2)return station(gear)!==undefined
  if(style===1)return station(gear)===undefined&&gear.some(k=>k<6||k===91)
  return style===3&&!gear.length
}

// A small tie breaker. Preference, fatigue and progression scores take precedence.
export function equipmentMix(history:Result[],day:string,gearOf:(id:ExerciseKey)=>readonly number[]){
  const recent=new Set<number>(),used=new Set<number>()
  for(const h of history){
    const age=(Date.parse(day)-Date.parse(h.date))/86400000
    if(age<=0||age>7)continue
    for(const step of h.log){
      if(!step.j||step.time&&step.actual===0)continue
      const n=station(gearOf(step.id))
      if(n!==undefined)recent.add(n)
    }
  }
  return {
    score(gear:readonly number[]){
      const n=station(gear)
      if(n===undefined)return 0
      return used.has(n)?-0.2:recent.has(n)?0.05:0.2
    },
    include(gear:readonly number[]){
      const n=station(gear)
      if(n!==undefined)used.add(n)
    }
  }
}
