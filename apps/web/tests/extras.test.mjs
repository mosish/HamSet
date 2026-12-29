import test from 'node:test'
import assert from 'node:assert/strict'
import {equipmentPolicy} from '../src/compatibility.ts'
import {warmups,first,last,placeMill} from '../src/extras.ts'
import {saveTemplate} from '../src/planEditor.ts'
import {begin,transition} from '../src/session.ts'
import {empty,validateWork} from '../src/migration.ts'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
const profile={gear:['65','0','6'],hold:['0']}
const policy=equipmentPolicy(rows,groups,profile)
const p={ids:[225],before:[],after:[676],sets:2,reps:9,rest:60,treadmillMinutes:10}
test('warmup follows actual movements and excludes duplicates, avoided IDs and restrictions',()=>{
  assert.deepEqual(warmups(p,policy).ids,[255,25])
  assert.deepEqual(warmups({...p,before:[25]},policy).ids,[255])
  assert.deepEqual(warmups(p,equipmentPolicy(rows,groups,{...profile,avoid:['255']})).ids,[25])
  assert.deepEqual(warmups(p,equipmentPolicy(rows,groups,{...profile,risk:['3']})).ids,[])
  const legs=warmups({...p,ids:[96,97]},policy)
  assert.deepEqual(legs.ids,['planfit:marching-on-spot'])
  const mixed=warmups({...p,ids:[225,96]},policy)
  assert(mixed.ids.includes(255)&&mixed.ids.includes(legs.ids[0]))
})
test('treadmill is opt-in and timed once before or after a session, including template copies',()=>{
  const front=placeMill({...p,before:[25]},'first')
  assert.deepEqual(front.before,[first,25])
  assert(!policy.blocked(front))
  assert(equipmentPolicy(rows,groups,{...profile,gear:['0','6']}).blocked(front))
  const end=placeMill(front,'last')
  assert.deepEqual(end.before,[25])
  assert.deepEqual(end.after,[676,last])
  assert.deepEqual(placeMill(end,'off').after,[676])
  const w=saveTemplate(empty(),'Test',end)
  const run=begin(w,w.templates[0].plan,()=>false,1000)
  assert.equal(run.run.q.at(-1).time,600)
  assert.equal(run.run.q[0].time,30)
  validateWork(run,new Set(rows.map(x=>x.id)))
  const started=begin(empty(),front,()=>false,1000)
  assert.equal(started.run.until,600)
  const done=transition(started,'complete',31000)
  assert.equal(done.run.log[0].actual,30)
  assert.equal(done.run.q[1].id,25)
})
