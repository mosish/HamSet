import test from 'node:test'
import assert from 'node:assert/strict'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import media from '../src/maleMedia.json' with {type:'json'}
import {englishGuide} from '../src/englishGuide.ts'
import {equipmentPolicy} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {empty,validateWork} from '../src/migration.ts'
import {begin,transition} from '../src/session.ts'
import {summarize,csv} from '../src/analytics.ts'
import {loadHint} from '../src/coach.ts'
import {readiness} from '../src/readiness.ts'
import {initialSettings,choicesFor,replacements,generateSession} from '../src/studio.ts'

const machine='planfit:assisted-pull-up',band='planfit:band-assisted-pull-up',chin='planfit:band-assisted-chin-up'
const now=new Date('2026-12-28T12:00:00').getTime(),today='2026-12-28'
const ids=new Set(rows.map(x=>x.id))
function context(gear,level=1){
  const a={gear:gear.map(String),level:[String(level)],goal:['1'],home:['0'],min:['50'],hold:['0'],days:['0']}
  const policy=equipmentPolicy(rows,groups,a)
  return {policy,prefs:preparePlan(policy.expanded,a).prefs,work:empty(),today,date:today,tired:[]}
}
const settings=c=>({...initialSettings(undefined,c.policy,c.prefs),groups:[4],full:false})
const start=id=>begin(empty(),{ids:[id],before:[],after:[],sets:2,reps:8,rest:0},()=>false,now)

test('Reviewed grips and kits stay distinct at every level',()=>{
  const c=context([42,13,54]),s=settings(c)
  for(const [id,kit] of [[machine,[42]],[band,[13,54]],[chin,[13,54]]]){
    const x=c.policy.byId.get(id)
    assert.deepEqual(x.kit,kit)
    assert.equal(x.stream.hash,media.find(m=>m.ids.includes(id)).sha256)
    assert.equal(x.steps.length,3)
    assert.equal(englishGuide(x).length,3)
    assert(x.primary.includes('lats'))
    for(const level of [0,1,2]){
      const p=context(kit,level).policy
      assert.equal(choicesFor(4,{...s,level},p).includes(id),level>0||id===machine)
      assert(!choicesFor(4,{...s,level,home:true},p).includes(id))
    }
    for(const n of kit)assert(!choicesFor(4,{...s,excluded:[n]},c.policy).includes(id))
  }
  const plan={...generateSession(s,c).plan,ids:[machine],before:[],after:[]}
  assert.deepEqual(replacements(plan,'ids',0,s,c.policy,c),[band])
  assert.deepEqual(replacements({...plan,ids:[chin]},'ids',0,s,c.policy,c),[])
})

test('Counterweight survives resume without creating lifting volume, records or load hints',()=>{
  let w=transition(start(machine),'complete',now+1000,{kg:0,assistKg:25.5,reps:8})
  w=JSON.parse(JSON.stringify(w))
  validateWork(w,ids)
  assert.equal(w.run.q[1].assistKg,25.5)
  w=transition(w,'complete',now+2000,{kg:0,assistKg:20,reps:9,rir:3})
  validateWork(w,ids)
  const totals=summarize(w.history)
  assert.equal(totals.volume,0)
  assert.equal(totals.reps,17)
  assert.equal(loadHint(w,machine,today,2,8),undefined)
  const state=readiness(w,context([42]).policy,today)[4]
  assert.equal(state.sets,2)
  assert.equal(state.lift,undefined)
  const lines=csv(w.history).split('\r\n').map(line=>line.split(','))
  assert.equal(lines[0].at(-1),'کمک دستگاه (کیلوگرم)')
  assert.deepEqual(lines.slice(1).map(x=>[x[7],x[8],x.at(-1)]),[['0','0','25.5'],['0','0','20']])
  for(const value of [-1,Infinity,NaN]){
    const invalid=structuredClone(w)
    invalid.history[0].log[0].assistKg=value
    assert.throws(()=>validateWork(invalid,ids))
  }
})
test('A band set records repetitions only and assistance never enters ordinary sets',()=>{
  for(const id of [band,chin,225]){
    assert.throws(()=>transition(start(id),'complete',now,{kg:0,reps:8,assistKg:10}))
  }
  for(const id of [machine,band,chin])assert.throws(()=>transition(start(id),'complete',now,{kg:10,reps:8}))
  assert.throws(()=>transition(start(machine),'complete',now,{kg:0,reps:8}))
  const w=transition(start(band),'complete',now,{kg:0,reps:8})
  assert.equal(w.run.log[0].assistKg,undefined)
  assert.equal(w.run.log[0].reps,8)
})
import {indexed,encode,decode} from '../src/backup.ts'
test('Machine assistance round trips through a backup without changing session identity',async()=>{
  let work=start(machine)
  for(const assistKg of [30,25])work=transition(work,'complete',now+1000,{kg:0,assistKg,reps:8})
  const record=indexed({version:1,answers:{},work})
  const raw=await encode('local',record)
  const restored=await decode(raw,'local',ids,()=>{})
  assert.deepEqual(restored.record.index.history,record.index.history)
  assert.deepEqual(restored.record.work.history[0].log.map(x=>x.assistKg),[30,25])
})
