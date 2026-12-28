import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,transition,remaining} from '../src/session.ts'
import {empty} from '../src/migration.ts'
const start=()=>begin(empty(),{before:[],after:[],sets:2,reps:8,ids:[0],rest:60},()=>false,1000)
test('pause freezes countdown, rest resumes, finish logs once',()=>{
 const first=start()
 const w=transition(first,'complete',5000,{kg:17.5,reps:9})
 assert.equal(first.run.i,0)
 assert.equal(w.run.q[1].kg,17.5)
 assert.throws(()=>transition(w,'complete',5500))
 const paused=transition(w,'pause',15000)
 assert.equal(remaining(paused.run,90000),50)
 const running=transition(paused,'resume',90000)
 assert.equal(remaining(running.run,140000),0)
 const next=transition(running,'endRest',140000)
 const done=transition(next,'complete',150000,{kg:0,reps:1})
 assert.equal(done.run,null)
 assert.equal(done.history[0].done,true)
 assert.equal(done.history[0].sec,74)
 assert.throws(()=>transition(done,'finish',150000))
})
test('skips and invalid inputs do not create completed sets',()=>{
 const w=start()
 assert.throws(()=>transition(w,'complete',2000,{kg:-1,reps:1}))
 assert.throws(()=>transition(w,'complete',2000,{kg:1,reps:0}))
 const skipped=transition(w,'skip',2000)
 assert(!skipped.run.resting)
 assert.equal(transition(skipped,'finish',3000).history.length,0)
 assert.equal(transition(skipped,'complete',3000,{kg:0,reps:3}).history[0].done,false)
})
test('timed segments record actual seconds and wait for confirmation',()=>{
 const w=begin(empty(),{before:[25],after:[676],ids:[551],sets:1,reps:8,rest:60},()=>true,1000)
 assert.equal(remaining(w.run,50000),0)
 const next=transition(w,'complete',50000)
 assert.equal(next.run.log[0].actual,30)
 assert.equal(next.run.resting,false)
 assert.equal(transition(next,'complete',55000).run.log[1].actual,5)
})
