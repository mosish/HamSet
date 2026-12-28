import test from 'node:test'
import assert from 'node:assert/strict'
import {planDay} from '../src/planner.ts'
const groups=[[[0,'Body'],[12,'Bench',6],[4,'DB',0]],[],[],[],[[30,'Row',0]]]
const profile={days:[0,2],focus:[],gear:[0,6],risk:[],home:0,min:60,rest:60,level:1,goal:1,warm:true,cool:true}
test('Saturday-first planning preserves ID zero and inputs',()=>{
  const original=structuredClone(profile)
  assert.deepEqual(planDay(groups,profile,0).ids,[0,30,12,4])
  assert.deepEqual(planDay(groups,{...profile,home:1,focus:[4]},2).ids,[30,0,4])
  assert.equal(planDay(groups,profile,3).off,true)
  assert.deepEqual(profile,original)
})
test('restrictions, duration and equipment',()=>{
  const restricted=planDay(groups,{...profile,risk:[5]},0)
  assert.deepEqual([restricted.ids,restricted.before,restricted.after],[[],[],[]])
  const short=planDay(groups,{...profile,min:15,gear:[]},0)
  assert.equal(short.sets,1)
  assert.deepEqual(short.ids,[0])
})
