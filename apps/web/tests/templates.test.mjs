import test from 'node:test'
import assert from 'node:assert/strict'
import {saveTemplate,arrange,updatePlan} from '../src/planEditor.ts'
import {empty,validateWork} from '../src/migration.ts'
import {begin} from '../src/session.ts'
import {combine,encode,decode,indexed} from '../src/backup.ts'

const ids=new Set([0,'planfit:row',551,25])
const plan={ids:[0,'planfit:row',551],before:[25],after:[],sets:3,reps:9,rest:75,
  targetsById:{0:{sets:1,reps:12},'planfit:row':{reps:7},551:{sets:2}}}

test('reusable plans are independent of dated copies and preserve identity on reorder',()=>{
  const work=saveTemplate(empty(),'First',plan)
  const t=work.templates[0]
  const date='2026-01-03'
  const scheduled=updatePlan(work,date,t.plan)
  const edited=saveTemplate(scheduled,'Second',arrange(plan,'ids',1,-1),t.id)
  validateWork(edited,ids)
  const u=edited.templates[0]
  assert.equal(u.version,2)
  assert.equal(u.id,t.id)
  assert.equal(u.items[2],t.items[1])
  assert.equal(edited.plans[date].ids[0],0)
  assert.equal(arrange(u.plan,'ids',1,0).targetsById[0],undefined)
  const {run}=begin(edited,u.plan,id=>id===551,10000)
  assert.deepEqual(run.q.map(x=>x.id),[25,'planfit:row','planfit:row','planfit:row',0,551,551])
  assert.deepEqual(run.q.map(x=>x.reps),[undefined,7,7,7,12,9,9])
  assert.equal(run.q.at(-1).time,30)
  assert.throws(()=>saveTemplate(edited,' Second ',plan))
})

test('invalid prescriptions and duplicate identities are blocked',()=>{
  for(const target of [{sets:0},{reps:0},{sets:101},{reps:1000},{sets:2.5},{kg:3}]){
    assert.throws(()=>validateWork(saveTemplate(empty(),'Test',{...plan,targetsById:{0:target}}),ids))
  }
  const bad=saveTemplate(empty(),'Test',plan)
  bad.templates[0].items.fill(bad.templates[0].id)
  assert.throws(()=>validateWork(bad,ids))
})

test('backup preserves templates, new local revisions and independent additions',async()=>{
  const work=saveTemplate(empty(),'One',plan)
  const profile=work=>indexed({version:1,answers:{},work})
  const {record,created}=await decode(await encode('local',profile(work)),'local',ids,()=>{})
  const latest=saveTemplate(saveTemplate(work,'Updated',plan,work.templates[0].id),'Two',plan)
  const restored=combine(profile(latest),record,created)
  validateWork(restored.work,ids)
  assert.deepEqual(restored.work.templates.map(t=>t.name),['Updated','Two'])
})
