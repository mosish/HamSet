import assert from 'node:assert/strict'
import test from 'node:test'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import {equipmentPolicy} from '../src/compatibility.ts'
import {empty,validateWork} from '../src/migration.ts'
import {readiness} from '../src/readiness.ts'
import {logPast} from '../src/logPast.ts'
import {begin} from '../src/session.ts'
import {indexed} from '../src/backup.ts'
import {equipmentMix,station,styleMatch} from '../src/equipmentMix.ts'

const today='2026-12-28',yesterday='2026-12-27'
const item=id=>rows.find(x=>x.id===id)
const press={item:item(225),sets:'۳',amount:'۱۰',weight:'۱۲٫۵',reserve:'2'}
const policy=equipmentPolicy(rows,groups,{gear:[],hold:['0']})
test('Past sets update recovery by date, preserve older identities and never claim course credit',()=>{
  const work=logPast(empty(),yesterday,today,'۴۵',[press,{...press,weight:'15',sets:'1'}])
  const [h]=work.history
  assert.deepEqual(h.log.map(x=>x.j),[1,2,3,4])
  assert.equal(h.log[2].kg,12.5)
  assert.equal(h.log[2].rir,2)
  assert.equal(h.slot,undefined)
  const state=readiness(work,policy,today)
  assert.equal(state[0].sets,4)
  assert.equal(state[0].remaining,1)
  assert(state.some(x=>x.assists===4))
  const old=indexed({work})
  const next=logPast(work,'2026-12-25',today,'35',[{...press,weight:'20'}])
  assert.deepEqual(indexed({work:next},old).index.history[1],old.index.history[0])
  const plan={before:[],after:[],ids:[225],sets:2,reps:10,rest:60}
  const active=begin(next,plan,()=>false,new Date(today+'T12:00:00').getTime())
  assert.equal(active.run.q[0].kg,15)
  const extra=logPast(active,'2026-12-24',today,'15',[press])
  assert.deepEqual(extra.run,active.run)
  validateWork(extra,new Set(rows.map(x=>x.id)))
})
test('Past workout validation rejects duplicates, invalid or future days and impossible durations',()=>{
  const submit=(d,entries=[press],work=empty())=>logPast(work,d,today,'1',entries)
  for(const day of [today,'2027-01-01','2026-02-31'])assert.throws(()=>submit(day))
  assert.throws(()=>submit(yesterday,[press],submit(yesterday)))
  assert.throws(()=>submit(yesterday,[]))
  for(const invalid of [{sets:'0'},{amount:'0'},{weight:'-1'},{reserve:'11'},{amount:'1.2'}])
    assert.throws(()=>submit(yesterday,[{...press,...invalid}]))
  const hold={...press,item:item(551),amount:'30'}
  assert.throws(()=>submit(yesterday,[hold]))
  assert.equal(submit(yesterday,[{...hold,sets:'2'}]).history[0].log[1].actual,30)
  const assisted={...press,item:item('planfit:assisted-pull-up')}
  const s=submit(yesterday,[assisted]).history[0].log[0]
  assert.equal(s.kg,0)
  assert.equal(s.assistKg,12.5)
})
test('Real station diversity discounts recent stations and groups cable attachments',()=>{
  assert.equal(station([15,74]),station([16,87]))
  assert.equal(station([0,77]),undefined)
  assert(styleMatch(2,[100]))
  assert(styleMatch(1,[91]))
  const mix=equipmentMix(logPast(empty(),yesterday,today,'20',[press]).history,today,()=>[22])
  assert(mix.score([98])>mix.score([22]))
  mix.include([98])
  assert(mix.score([98])<mix.score([22]))
})
import {weekOf} from '../src/week.ts'
import {equipmentNames} from '../src/questionnaire.ts'
import {preparePlan} from '../src/profileStore.ts'
import {moderate} from '../src/readiness.ts'

test('Weekly suggestions respect style, favorites, exclusions, recovery and manual plans',()=>{
  const now=new Date(today+'T12:00:00')
  const day=(style,overrides={},work=empty())=>{
    const answers={gear:equipmentNames.map((_,i)=>String(i)),level:['1'],style:[style],goal:['1'],min:['70'],
      home:['0'],days:['2','4','6'],hold:['0'],...overrides}
    const p=equipmentPolicy(rows,groups,answers)
    const prefs=preparePlan(p.expanded,answers)
    const plan=weekOf(now,work,prefs)[2].plan
    return {p,plan}
  }
  for(const style of ['1','2','3']){
    const {p,plan}=day(style)
    assert(styleMatch(Number(style),p.needs.get(plan.ids[0])))
    assert.equal(new Set(plan.ids).size,plan.ids.length)
    assert.deepEqual(plan,day(style).plan)
  }
  assert.equal(day('2',{like:['225']}).plan.ids[0],225)
  assert(!day('2',{avoid:['468']}).plan.ids.includes(468))
  const w=logPast(empty(),yesterday,today,'45',[press])
  const {p,plan}=day('1',{},w)
  const reduced=moderate(plan,readiness(w,p,today),p)
  assert(reduced.plan.targetsById[225].sets<plan.sets)
  w.plans[today]=plan
  assert.deepEqual(day('2',{},w).plan,plan)
})
