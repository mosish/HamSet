import test from 'node:test'
import assert from 'node:assert/strict'
import {feedback} from '../src/feedback.ts'
import {enroll} from '../src/program.ts'
import {empty} from '../src/migration.ts'
const w=enroll(empty(),'2026-12-28',[2,4])
const plan={ids:[225],before:[],after:[],sets:3,reps:10,rest:60}
const day='2026-12-30'
const log=(date,reps,kg=20,done=true)=>({date,done,log:reps.map((r,i)=>({id:225,j:i+1,reps:r,kg,time:0}))})
const prior=log('2026-12-22',[10,10,10])
const evaluate=(history,p=plan)=>feedback({...w,history},day,day,p)
test('feedback compares equal loads and sets, ignores future records and timed steps',()=>{
 const low=log('2026-12-28',[10,9,8])
 const [r]=evaluate([prior,log('2027-01-01',[2]),low])
 assert.equal(r.reason,'repeat')
 assert.equal(r.volume,540)
 assert.equal(r.reps,27)
 assert.equal(evaluate([prior,log(low.date,[10,10,10])])[0].reason,'steady')
 assert.equal(evaluate([prior,log(low.date,[10,10,10],15)])[0].reason,'review')
 assert.deepEqual(evaluate([{...low,log:[{id:225,j:1,time:30,actual:25}]}]),[])
})
test('partial work and reduced recovery targets take precedence, no suggestions for locked or unrelated dates',()=>{
 const partial=log('2026-12-28',[7],20,false)
 assert.equal(evaluate([partial])[0].reason,'partial')
 assert.equal(evaluate([prior],{...plan,targetsById:{225:{sets:2}}})[0].reason,'recovery')
 for(const patch of [{program:undefined},{plans:{[day]:plan}},{run:{date:day}},{history:[prior,log(day,[10])]}])
  assert.deepEqual(feedback({...w,history:[prior],...patch},day,day,plan),[])
 assert.deepEqual(feedback({...w,history:[prior]},day,'2026-12-31',plan),[])
})
test('uneven sets, unknown loads and mixed loads cannot signal stable target performance',()=>{
 assert.equal(evaluate([prior,log('2026-12-28',[12,10,8])])[0].reason,'repeat')
 const mixed=log('2026-12-28',[10,10,10])
 mixed.log[2].kg=15
 assert.equal(evaluate([prior,mixed])[0].reason,'review')
 assert.equal(evaluate([log('2026-12-22',[10],0),log('2026-12-28',[10],0)])[0].reason,'review')
})
