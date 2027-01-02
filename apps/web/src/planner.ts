import {equipmentMix,styleMatch} from './equipmentMix.ts'
import type {Result} from './migration'
import {homeGear,levelFor,sameAction} from './coaching.ts'
import type {ExerciseKey} from './catalog'
// Compatibility engine for existing Saturday-first profiles. No storage or UI dependencies.
export type Movement = readonly [id:ExerciseKey,title:string,...equipment:number[]]
export type Groups = readonly (readonly Movement[])[]
export interface Preferences {
  days:number[]
  returning?:boolean
  likes?:number[]
  style?:number
  focus:number[]
  gear:number[]
  risk:number[]
  home:0|1
  min:number
  rest:number
  level:0|1|2
  goal:0|1|2|3|4
  warm:boolean
  cool:boolean
}
export interface SessionDraft {
  targets:number[]
  off:boolean
  sets:number
  reps:number
  ids:ExerciseKey[]
  before:number[]
  after:number[]
}
const restrictions=['6789','6789','36789','0123458','01245','0123456789','0123456789']
const split=[[0,1,2,3],[4,5,3],[6,7,8,9]]
const fullBody=[0,4,6,3,8,1,5,2,7,9]
const repsByGoal=[12,10,10,12,8] as const

export function planDay(groups:Groups,p:Preferences,weekday:number,context?:{history:Result[],date:string}):SessionDraft{
  const slot=[...p.days].sort((a,b)=>a-b).indexOf(weekday)
  const base=p.days.length<3?fullBody:split[Math.max(0,slot)%3]!
  const targets=[...base].sort((a,b)=>Number(p.focus.includes(b))-Number(p.focus.includes(a)))
  // The Phase 0 parity fixtures predate explicit eligibility levels.
  const minimumLevel=(id:Movement[0])=>p.returning===undefined?0:levelFor(id)??Infinity
  const options=targets.map(group=>{
    if(p.risk.some(r=>restrictions[r]?.includes(String(group))??true))return []
    return (groups[group]??[]).filter(([id,,...needs])=>minimumLevel(id)<=(p.returning?0:p.level)&&needs.every(k=>
      p.gear.includes(k) && (!p.home || homeGear(k))))
  })
  const sets=p.min<=15?1:p.level+2
  const max=Math.max(1,Math.floor((p.min*60+p.rest)/(sets*(50+p.rest)+30)))
  const ids:ExerciseKey[]=[]
  const vary=context&&!p.home&&!p.returning&&p.style!==3
  const kits=new Map(vary?options.flat().map(([id,,...gear])=>[id,gear] as const):[])
  const mix=vary?equipmentMix(context.history,context.date,id=>kits.get(id)??[]):undefined
  const tracked=new Set(vary?context.history.filter(h=>{
    const days=(Date.parse(context.date)-Date.parse(h.date))/86400000
    return days>=0&&days<=28
  }).flatMap(h=>h.log.filter(s=>s.j).map(s=>s.id)):[])
  for(let rank=0;rank<10;rank++){
    for(const list of options){
      const choice=list[rank]
      if(!choice||ids.length>=max)continue
      const [id,,...gear]=choice
      // Preserve the action, preferred style, favorite and tracked load.
      if(mix&&!tracked.has(id)&&!p.likes?.includes(Number(id))){
        let best=rank,score=mix.score(gear)
        for(let i=rank+1;i<list.length;i++){
          const [other,,...kit]=list[i]!
          if(!sameAction(id,other)||tracked.has(other)||styleMatch(p.style,kit)!==styleMatch(p.style,gear))continue
          if(mix.score(kit)>score){best=i;score=mix.score(kit)}
        }
        if(best!==rank){list[rank]=list[best]!;list[best]=choice}
      }
      const [selected,,...items]=list[rank]!
      ids.push(selected)
      mix?.include(items)
    }
  }
  const upper=targets.some(group=>group<6)
  const warm=upper?[25,254,255]:[96,97]
  const cool=upper?[676,859,850]:[316,652]
  return {targets,off:slot<0,sets,reps:repsByGoal[p.goal],ids,
    before:p.warm&&!p.risk.length?[...warm,...warm]:[],
    after:p.cool&&!p.risk.length?[...cool,...cool]:[]}
}

// Match the actual instructions, including the raised step used for calf work.
export function requirements(id:ExerciseKey,items:number[]){
  if(id===306)return [0]
  if(id===718||id===772)return [...items,63]
  return items
}
