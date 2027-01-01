import test from 'node:test'
import assert from 'node:assert/strict'
import catalog from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import specs from '../src/coaching.json' with {type:'json'}
import {equipmentPolicy} from '../src/compatibility.ts'
import {equipmentNames} from '../src/questionnaire.ts'
import {preparePlan} from '../src/profileStore.ts'
import {activation} from '../src/activation.ts'
import {readiness} from '../src/readiness.ts'
import {englishGuide} from '../src/englishGuide.ts'
import {generateSession,choicesFor,estimate,initialSettings} from '../src/studio.ts'
import {begin} from '../src/session.ts'
import {empty,validateWork} from '../src/migration.ts'

const all=equipmentNames.map((_,i)=>String(i))
const date='2026-12-24'
function scenario(options={}){
  const answers={gear:all,goal:['1'],days:['0'],level:['2'],hold:['0'],min:['50'],home:['0'],...options}
  const policy=equipmentPolicy(catalog,groups,answers)
  const prefs=preparePlan(policy.expanded,answers).prefs
  return {policy,prefs,date,today:date,work:empty(),tired:[]}
}
const setup=(c,g)=>({...initialSettings(undefined,c.policy,c.prefs),groups:[g],full:false,rest:120})
test('108 promoted clips have a bilingual guide, stable ID, complete kit and explicit activation',()=>{
  const c=scenario({like:specs.map(x=>String(x.id))})
  assert.equal(new Set(catalog.map(x=>x.id)).size,1264)
  for(const r of specs){
    const x=c.policy.byId.get(r.id)
    assert(x.hd&&!x.extended&&x.steps.length>=2&&x.steps.every(t=>/[آ-ی]/.test(t)),r.file)
    assert(englishGuide(x).length>=2&&englishGuide(x).every(t=>!/[\u0600-\u06ff]/.test(t)),r.file)
    assert(!activation(x).estimated&&activation(x).primary.length,r.file)
    assert.deepEqual(c.policy.needs.get(r.id),r.gear)
    assert(r.gear.every(n=>equipmentNames[n]))
    const s=setup(c,r.focus)
    assert.equal(choicesFor(r.focus,s,c.policy).includes(r.id),!r.manual&&!x.archived&&!x.homeOnly,r.file)
    for(const n of r.gear)assert(!choicesFor(r.focus,{...s,excluded:[n]},c.policy).includes(r.id),r.file)
  }
})
test('experience, technical opt-in, avoidance and temporary exclusions are independent gates',()=>{
  for(const opts of [{level:['0']},{status:['2']},{avoid:['29002']},{gear:['5','6']},{home:['1']}]){
    const c=scenario(opts)
    assert(!choicesFor(6,setup(c,6),c.policy).includes(29002))
  }
  const c=scenario()
  assert(!choicesFor(6,setup(c,6),c.policy).includes(29097))
  assert(!choicesFor(0,setup(c,0),c.policy).includes(29003))
})
test('personalized picks, per-side estimates, recovery and backup preserve the new IDs',()=>{
  const c=scenario({like:['29002']})
  const s={...setup(c,6),excluded:[76]}
  const {plan}=generateSession(s,c)
  assert(plan.ids.includes(29002))
  assert(estimate(plan,c.policy)<=50)
  const work=begin(c.work,plan,()=>false,Date.now())
  assert(work.run.q.some(row=>row.id===29002&&row.eachSide))
  validateWork(JSON.parse(JSON.stringify(work)),new Set(c.policy.byId.keys()))
  c.work.history.push({date,done:false,log:[{id:29002,j:1,reps:6,kg:10}]})
  const states=readiness(c.work,c.policy,date)
  assert(states[6].remaining>0&&states[8].remaining>0)
})
test('holds and carries use duration instead of a rep counter',()=>{
  const p={before:[],after:[],ids:[29032,29068,29076],sets:1,reps:10,rest:60}
  assert.deepEqual(begin(empty(),p,()=>false,Date.now()).run.q.map(x=>x.time),[20,20,10])
})

test('Snatch requires explicit preference, advanced experience, a platform and long rest',()=>{
  const c=scenario({like:['29097']})
  const s=setup(c,6)
  assert(choicesFor(6,s,c.policy).includes(29097))
  for(const change of [{rest:90},{level:1},{excluded:[75]},{excluded:[76]}])
    assert(!choicesFor(6,{...s,...change},c.policy).includes(29097))
})

test('New equipment keeps stable indices across backups and cardio stays manual and timed',()=>{
  const c=scenario()
  assert.equal(new Set(equipmentNames).size,102)
  const cardio=['ski-erg','assault-bike','elliptical-machine','stationary-bike','rowing-machine','step-machine'].map(x=>'planfit:'+x)
  const missing=scenario({gear:all.slice(0,77)})
  cardio.forEach((id,i)=>{
    assert.deepEqual(c.policy.byId.get(id).kit,[80+i])
    assert(!c.policy.reason(id)&&missing.policy.reason(id))
    for(const g of [4,6])assert(!choicesFor(g,setup(c,g),c.policy).includes(id))
  })
  const {plan}=generateSession({...setup(c,6),excluded:[77,85]},c)
  assert.deepEqual(plan.creator.excluded,[77,85])
  const keys=new Set(c.policy.byId.keys())
  c.work.plans[date]=plan
  validateWork(structuredClone(c.work),keys)
  plan.creator.excluded.push(102)
  assert.throws(()=>validateWork(c.work,keys))
  const timed={before:[],after:[],ids:cardio,sets:1,reps:10,rest:60}
  assert.deepEqual(begin(empty(),timed,()=>false,Date.now()).run.q.map(x=>x.time),Array(6).fill(30))
})
