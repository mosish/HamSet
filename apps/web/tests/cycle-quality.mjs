// Exercise real Foundation scheduling and player queues with synthetic logs only.
import assert from 'node:assert/strict'
import catalog from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import {equipmentPolicy} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {enroll,slots} from '../src/program.ts'
import {upcoming} from '../src/week.ts'
import {equipmentNames} from '../src/questionnaire.ts'
import {empty,validateWork} from '../src/migration.ts'
import {begin} from '../src/session.ts'
import {perSide} from '../src/foundation.ts'
import {moderate,readiness,easeToday} from '../src/readiness.ts'
import {assistance,levelFor,rule} from '../src/coaching.ts'

const all=equipmentNames.map((_,i)=>String(i))
const keys=new Set(catalog.map(x=>x.id))
const start='2026-12-28'
const totals={cycles:0,days:0,shortDays:0,shortMovements:0,shortGroups:0,partial:0,fatigue:0,changedGear:0}
for(const gear of [all,['0','5','6','32','39','63'],[],['0'],['54']])
for(const days of [[2],[2,5],[2,4,6],[2,3,5,6]])
for(const level of [0,1,2])for(const minutes of [20,50,70,90])for(const disrupted of [false,true]){
  const work=enroll(empty(),start,days,'foundation')
  totals.cycles++
  const context=kit=>{
    const answers={gear:kit,days:days.map(String),level:[String(level)],min:[String(minutes)],goal:['1'],home:[gear.length<=1?'1':'0'],hold:['0']}
    const policy=equipmentPolicy(catalog,groups,answers)
    return {policy,config:preparePlan(policy.expanded,answers)}
  }
  const original=context(gear),limited=disrupted&&gear.length?context([]):original
  for(const slot of slots(work.program)){
    const date=slot.date,now=new Date(date+'T12:00:00')
    const {policy,config}=slot.week===3?limited:original
    if(policy!==original.policy)totals.changedGear++
    const view=upcoming(now,work,config)
    assert(view.plans.size<=4)
    const raw=view.currentPilot
    assert(raw?.ids.length&&!policy.blocked(raw),JSON.stringify({gear,days,level,minutes,date}))
    assert.equal(raw.foundation.slot,slot.id)
    const adjusted=moderate(raw,readiness(work,policy,date),policy).plan
    const tired=disrupted&&slot.week===3
    const p=tired?easeToday(raw,adjusted,policy,[-1]):adjusted
    if(tired){totals.fatigue++;assert.equal(Object.keys(p.foundation.raise).length,0)}
    totals.days++
    if(minutes===20){
      totals.shortDays++
      totals.shortMovements+=p.ids.length
      totals.shortGroups+=new Set(p.ids.map(id=>p.foundation.groups[id])).size
    }
    assert.equal(new Set(p.ids).size,p.ids.length)
    let seconds=120
    for(const id of p.ids){
      const target=p.targetsById[id]
      assert(levelFor(id)<=level&&policy.approved(id)&&!policy.reason(id))
      assert(target.sets>=1&&target.sets<=raw.targetsById[id].sets)
      seconds+=target.sets*((perSide(id)?90:50)+p.foundation.rest[id])
    }
    assert(seconds<=minutes*60)
    const {q}=begin(work,p,()=>false,now.getTime()).run
    const partial=disrupted&&slot.week===2
    if(partial)totals.partial++
    const log=q.slice(0,partial?Math.ceil(q.length/2):q.length).map((step,i)=>{
      if(step.time)return {...step,actual:step.time}
      const mode=assistance(step.id)
      const loaded=!mode&&!rule(step.id)?.bodyweight&&policy.needs.get(step.id)?.length
      return {...step,kg:loaded?10:0,...(mode==='machine'?{assistKg:15}:{}),
        ...(q[i+1]?.id!==step.id?{rir:partial?0:2}:{})}
    })
    work.history.unshift({slot:slot.id,date,done:!partial,log,sec:seconds,total:q.length})
  }
  validateWork(work,keys)
}
assert.equal(totals.cycles,480)
assert.equal(totals.days,4800)
assert.equal(totals.shortDays,1200)
// Baseline at a809a14. Protect broader coverage without fixing the exact exercise roster.
assert(totals.shortGroups>4122)
console.log(totals)
