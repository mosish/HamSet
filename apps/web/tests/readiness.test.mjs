import test from 'node:test'
import assert from 'node:assert/strict'
import {equipmentPolicy} from '../src/compatibility.ts'
import {readiness,moderate} from '../src/readiness.ts'
import {cooldowns,addCooldown,last} from '../src/extras.ts'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
const policy=equipmentPolicy(rows,groups,{gear:['0','6','65'],hold:['0']})
const p={ids:[225,96],sets:4,before:[],after:[last],reps:10,rest:60}
const session=(date,n,kg=20,reps=10)=>({date,log:Array.from({length:n},(_,i)=>({id:225,j:i+1,kg,reps,time:0}))})
test('cooldown matches chest and quads and keeps the optional treadmill last',()=>{
  const cool=cooldowns(p,policy)
  assert.deepEqual(cool.ids,['planfit:above-head-chest-stretch','planfit:standing-quadriceps-stretch'])
  const next=addCooldown(p,cool.ids)
  assert.equal(next.after.at(-1),last)
  assert.deepEqual(cooldowns(next,policy).ids,[])
  assert(!policy.blocked(next))
  assert.deepEqual(p.after,[last])
})
test('Saturday chest work counts triceps assistance without reducing leg volume, Wednesday recovers',()=>{
  const work={history:[session('2026-12-26',8),session('2027-01-01',6)]}
  const sun=readiness(work,policy,'2026-12-27')
  assert.equal(sun[0].remaining,2)
  assert.equal(sun[2].assists,8)
  const lighter=moderate(p,sun,policy)
  assert.deepEqual(lighter.plan.targetsById,{225:{sets:2}})
  assert.equal(readiness(work,policy,'2026-12-28')[0].remaining,1)
  assert.equal(moderate(p,readiness(work,policy,'2026-12-30'),policy).plan,p)
  assert(!p.targetsById)
})
test('partial logs, same-rep performance change and timed extras',()=>{
  const w={history:[session('2026-12-20',1,22),session('2026-12-22',2,27,6)],run:session('2026-12-26',2)}
  w.run.log.push({id:850,time:30,actual:30})
  const states=readiness(w,policy,'2026-12-27')
  assert.equal(states[0].lift.previous,22)
  assert.equal(states[2].sets,0)
  assert.equal(moderate(p,states,policy).plan.targetsById[225].sets,2)
  assert(!moderate(p,states,{...policy,suggest:false}).affected.length)
})
