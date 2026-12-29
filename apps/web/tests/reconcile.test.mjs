import test from 'node:test'
import assert from 'node:assert/strict'
import {indexed,removeSession,combine} from '../src/backup.ts'
import {anchor,reconcile,unpack,wire} from '../src/reconcile.ts'
import {begin,transition} from '../src/session.ts'

const plan={before:[],ids:[0],after:[],sets:3,reps:10,rest:0}
const profile=()=>indexed({version:1,revision:'base',base:'base',answers:{name:['A']},work:{plans:{},history:[]}})
function change(v,work){
  return indexed({...v,anchor:v.anchor??anchor(v),work,revision:crypto.randomUUID()},v)
}
const start=v=>change(v,begin(v.work,plan,()=>false,1000))
const set=(v,kg)=>change(v,transition(v.work,'complete',2000,{kg,reps:7}))
test('common run advances once and incompatible weights require choice',()=>{
  const v=start(profile())
  v.anchor=anchor(v)
  const a=set(v,7),b=set(v,8)
  assert.equal(reconcile(a,b).conflicts.length,1)
  assert.equal(reconcile(a,b,'cloud').merged.work.run.log[0].kg,8)
  const result=reconcile(a,set(a,9))
  assert.equal(result.conflicts.length,0)
  assert.equal(result.merged.work.run.i,2)
  assert.deepEqual(result.merged.work.run.log.map(x=>x.kg),[7,9])
})
test('two separate active sessions keep both logs',()=>{
  const v=profile(),a=set(start(v),4),b=set(start(v),6)
  const {merged,conflicts}=reconcile(a,b,'device')
  assert.ok(conflicts.length)
  assert.equal(merged.work.run.log[0].kg,4)
  assert.equal(merged.work.history[0].log[0].kg,6)
  assert.equal(merged.index.history[0].id,b.index.active.id)
})
test('Phase 1 migration on independent devices matches identical rows one for one',()=>{
  const entry={date:'2026-01-01',sec:20,total:0,done:true,log:[]}
  const old={version:1,answers:{},revision:'one',work:{history:[entry,entry],plans:{}}}
  const a=unpack(old),b=unpack(old)
  const remote=unpack({...old,revision:'two',work:wire(b,[])})
  const result=reconcile(a,remote)
  assert.equal(result.merged.work.history.length,2)
  assert.deepEqual(result.merged.index.history,b.index.history)
})
test('independent dated edits merge and the source never leaves the device',()=>{
  const v=profile()
  const a=change(v,{...v.work,plans:{'2026-10-11':plan},source:'local'})
  const b=change(v,{...v.work,plans:{'2026-10-12':plan}})
  const {merged,conflicts}=reconcile(a,b)
  assert.equal(conflicts.length,0)
  assert.equal(Object.keys(merged.work.plans).length,2)
  assert.equal(wire(merged,[]).source,undefined)
})
test('deletion targets one session, survives stale replay and explicit restore advances the version',()=>{
  const entry={date:'2026-01-03',sec:30,done:true,total:1,log:[{id:0,j:1,kg:5,reps:9,time:0}]}
  const v=indexed({...profile(),work:{plans:{},history:[entry,entry]}})
  const id=v.index.history[0].id
  const erased=removeSession(v,id)
  const synced=reconcile(v,erased).merged
  assert.equal(synced.work.history.length,1)
  assert.equal(synced.index.history[0].id,v.index.history[1].id)
  const restored=combine(synced,v,5000)
  assert.equal(restored.index.history[0].version,3)
  assert.equal(reconcile(restored,erased).merged.work.history.length,2)
  assert.throws(()=>removeSession(erased,id))
})
