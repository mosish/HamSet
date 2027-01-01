import test from 'node:test'
import assert from 'node:assert/strict'
import catalog from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import {equipmentPolicy} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {enroll,slots,change,replaceInSlot,closeCycle,effectiveSlots} from '../src/program.ts'
import {cycleReport,eligibleSlot,perSide} from '../src/foundation.ts'
import {upcoming} from '../src/week.ts'
import {empty,validateWork} from '../src/migration.ts'
import {indexed,combine} from '../src/backup.ts'
import {anchor,reconcile} from '../src/reconcile.ts'
import {begin,transition} from '../src/session.ts'
import {easeToday,workload} from '../src/readiness.ts'
import {matchedPerformance} from '../src/analytics.ts'

const today='2026-12-28',now=new Date(today+'T12:00:00')
const all=Array.from({length:66},(_,i)=>String(i))
function profile(options={}){
  const a={hold:['0'],home:['0'],gear:all,days:['2','4'],min:['90'],level:['1'],goal:['1'],...options}
  const policy=equipmentPolicy(catalog,groups,a)
  return {policy,config:preparePlan(policy.expanded,a)}
}
const {config,policy}=profile()
const work=enroll(empty(),today,[2,4],'foundation')
const [first,second]=slots(work.program)
const plan=(w=work,c=config,d=now)=>upcoming(d,w,c).currentPilot

test('Foundation respects gear, schedule, duration and exclusions across all levels and splits',()=>{
  for(const gear of [[],all,['0'],['1'],['0','6'],['2','5','10'],['17'],['54'],['63']]){
    for(const level of ['0','1','2'])for(const min of ['20','90']){
      const {config:c,policy:p}=profile({gear,level:[level],min:[min],avoid:['225']})
      for(const days of [[2],[2,4],[2,4,6],[2,3,5,6]]){
        const w=enroll(empty(),today,days,'foundation')
        const view=upcoming(now,w,c)
        assert.equal(slots(w.program).length,4*days.length)
        assert.equal(view.plans.size,Math.min(4,4*days.length-1))
        assert.deepEqual(w.plans,{})
        for(const x of [view.currentPilot,...view.plans.values()]){
          assert(x.ids.length&&!p.blocked(x))
          assert.equal(new Set(x.ids).size,x.ids.length)
          assert(!x.ids.includes(225))
          let seconds=120
          for(const id of x.ids){
            const rest=x.foundation.rest[id]
            assert(eligibleSlot(id,x.foundation.groups[id],rest===120))
            seconds+=x.targetsById[id].sets*((perSide(id)?90:50)+rest)
          }
          assert(seconds<=Number(min)*60)
        }
      }
    }
  }
  for(const a of [{risk:['1']},{hold:['1']}])assert.equal(plan(work,profile(a).config),undefined)
})
test('unilateral and equipment metadata match cues and compound replacements preserve role',()=>{
  for(const id of [224,491,97,702,238,495,305,'planfit:staggered-deadlift'])assert(perSide(id))
  for(const id of [306,'planfit:staggered-deadlift']){
    assert(profile({gear:['1']}).policy.reason(id))
    assert.equal(profile({gear:['0']}).policy.reason(id),'')
    assert.equal(policy.byId.get(id).equipment,'dumbbell')
  }
  assert.equal(policy.byId.get(872).equipment,'plate')
  assert(policy.reason('planfit:superman-row'))
  for(const [id,g] of [[230,0],[682,1],[154,6],[756,6],['planfit:leg-extension',6]])assert(!eligibleSlot(id,g,true))
})
test('slot swaps survive a move, re-evaluate equipment, and can be reverted',()=>{
  const swapped=replaceInSlot(work,first.id,0,306,today)
  assert(plan(swapped).ids.includes(306))
  const moved=change(swapped,first.id,'2026-12-29',today)
  assert.equal(plan(moved),undefined)
  const tomorrow=new Date('2026-12-29T12:00:00')
  assert(plan(moved,config,tomorrow).ids.includes(306))
  assert(!plan(moved,profile({gear:[]}).config,tomorrow).ids.includes(306))
  assert.deepEqual(plan(replaceInSlot(swapped,first.id,0,undefined,today)),plan())
  const skipped=change(work,first.id,null,today)
  assert.equal(plan(skipped),undefined)
  assert.deepEqual(plan(change(skipped,first.id,today,today)),plan())
})
const record=(date,reps=10,rir=2,done=true)=>({date,sec:120,done,log:[1,2,3].map(j=>({id:225,j,kg:10,reps,rir,time:0}))})
const past=record('2026-12-28'),recent=record('2026-12-31')
const secondWeek=history=>plan({...work,history},config,new Date('2027-01-04T12:00:00'))
test('increase requires comparable completed sessions and effort, fatigue never stacks',()=>{
  const p=secondWeek([past,recent])
  assert.equal(p.foundation.raise[225],10)
  for(const h of [record(recent.date,10,0),record(recent.date,10,2,false),record(past.date),record(recent.date,8),
    {...recent,log:recent.log.map(s=>({...s,rir:undefined}))},record('2026-12-07')]){
    assert.equal(secondWeek([past,h]).foundation.raise[225],undefined)
  }
  const lighter=easeToday(p,p,policy,[2])
  assert.equal(lighter.foundation.raise[225],undefined)
  assert.equal(lighter.targetsById[225].sets,2)
  assert.equal(easeToday(p,lighter,policy,[-1]).targetsById[225].sets,2)
  assert.equal(p.foundation.raise[225],10)
  const counts=workload([past,{...recent,done:false}],policy)
  assert.equal(counts[0].partial,3)
  assert.equal(counts[2].assists,6)
})
test('week four preserves a low prior result, returning and timed work stay capped',()=>{
  const p=plan({...work,history:[record('2027-01-14',5)]},config,new Date('2027-01-18T12:00:00'))
  assert.deepEqual(p.targetsById[225],{sets:2,reps:5})
  assert.equal(plan(work,profile({status:['2']}).config).sets,2)
  const timed=actual=>({...past,log:[{id:551,j:1,time:20,actual}]})
  assert.equal(secondWeek([timed(19)]).foundation.seconds,20)
  assert.equal(secondWeek([timed(20)]).foundation.seconds,25)
})
test('timed comparisons need actual seconds and equal targets on complete distinct dates',()=>{
  const sample=(date,time,actual,done=true)=>({date,done,log:[{id:551,j:1,time,actual}]})
  const entries=[sample(today,20,16),sample('2026-12-29',20,18),sample('2026-12-30',30,29),
    sample('2026-12-31',20,19,false),sample('2027-01-01',20,undefined)]
  const {latest,prior}=matchedPerformance(entries,policy.byId.get(551))
  assert.deepEqual([latest.value,prior.value],[18,16])
})
test('offline start freezes rest, keeps original day across midnight and records partial work once',()=>{
  const start=new Date(today+'T23:59:50').getTime()
  const run=begin(work,plan(),id=>id===551,start)
  assert.equal(run.run.slot,first.id)
  assert.equal(closeCycle(run,today),run)
  const saved=transition(run,'complete',start+20000,{kg:10,reps:8,rir:2})
  assert.equal(saved.run.until,140)
  const w=transition(saved,'finish',start+21000)
  assert.equal(w.history[0].date,today)
  assert.equal(w.history[0].slot,first.id)
  const stale=change(work,first.id,null,today)
  const rows=effectiveSlots(w,stale.program)
  assert.equal(rows[0].date,today)
  const r=cycleReport(w,rows,catalog)
  assert.deepEqual([r.complete,r.partial,r.sets,r.volume],[0,1,1,80])
  assert.equal(begin(work,plan(),()=>false,start+20000).run.slot,undefined)
})
test('cycle reports ignore manual sessions and assign moved work to its original week',()=>{
  const moved=change(work,second.id,'2027-01-05',today)
  const w={...moved,history:[{...past,slot:first.id},{...record('2027-01-05',11),slot:second.id},recent]}
  const r=cycleReport(w,slots(w.program),catalog)
  assert.deepEqual([r.weeks[0].complete,r.weeks[1].complete,r.percent,r.sets,r.better],[2,0,25,6,1])
})
test('same-day restart keeps the archived schedule, restore and conflicting closure are safe',()=>{
  const closed=closeCycle(work,today)
  const reopened=enroll(closed,today,[2,4],'foundation')
  assert.notEqual(slots(reopened.program)[0].id,first.id)
  validateWork(reopened,new Set())
  const base=indexed({version:1,revision:'base',base:'base',answers:{},work})
  const edit=w=>indexed({...base,revision:crypto.randomUUID(),anchor:anchor(base),work:w},base)
  assert(reconcile(edit(closed),edit(change(work,first.id,null,today))).conflicts.length)
  assert.deepEqual(combine(undefined,edit(reopened),0).work.pastCycles,closed.pastCycles)
})

test('Short days cover each compatible slot before a second round and charge both sides',()=>{
  for(const level of ['0','1','2']){
    const c=profile({level:[level],min:['20']}).config
    const p=plan(work,c)
    assert.deepEqual(Object.values(p.foundation.positions).sort(),[0,1,2,3,4])
    const counts=Object.values(p.targetsById).map(t=>t.sets)
    assert(Math.max(...counts)-Math.min(...counts)<=1)
    const seconds=p.ids.reduce((n,id)=>n+p.targetsById[id].sets*((perSide(id)?90:50)+p.foundation.rest[id]),120)
    assert(seconds<=1200)
  }
})
test('Earlier difficult sets override a comfortable last set, while final-only entries still work',()=>{
  const withEffort=(entry,efforts)=>({...entry,log:entry.log.map((s,i)=>({...s,rir:efforts[i]}))})
  const finalOnly=withEffort(recent,[undefined,undefined,2])
  assert.equal(secondWeek([past,finalOnly]).foundation.raise[225],10)
  for(const effort of [[0,3,2],[3,1,2],[3,3,undefined]]){
    assert.equal(secondWeek([past,withEffort(recent,effort)]).foundation.raise[225],undefined)
    assert.equal(secondWeek([withEffort(past,effort),recent]).foundation.raise[225],undefined)
  }
  const exhausted=secondWeek([past,withEffort(recent,[0,2,2])])
  assert(exhausted.foundation.held.includes(225))
})
test('A partial workout caps only the affected exercise and a short log cannot unlock a fourth set',()=>{
  const one={...recent,log:recent.log.slice(0,1)}
  const p=secondWeek([{...one,done:false}])
  assert.equal(p.targetsById[225].sets,1)
  assert.equal(p.targetsById[250].sets,3)
  assert.equal(p.foundation.raise[225],undefined)
  const third=entry=>plan({...work,history:[entry]},profile({level:['2']}).config,new Date('2027-01-11T12:00:00'))
  assert.equal(third(one).targetsById[225].sets,3)
  assert.equal(third(recent).targetsById[225].sets,4)
})
test('Upper days pair rows with pulldowns when available and respect explicit slot choices',()=>{
  const w=enroll(empty(),today,[2,3,5,6],'foundation')
  const c=profile({like:['641','86']}).config
  const back=p=>p.ids.filter(id=>p.foundation.groups[id]===4)
  assert.deepEqual(back(plan(w,c)),[86,179])
  const selected=replaceInSlot(w,slots(w.program)[0].id,3,641,today)
  assert.deepEqual(back(plan(selected,c)),[86,641])
  assert.equal(back(plan(w,profile({gear:['0']}).config)).length,2)
})
