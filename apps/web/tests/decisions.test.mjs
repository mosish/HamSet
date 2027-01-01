import test from 'node:test'
import assert from 'node:assert/strict'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import media from '../src/maleMedia.json' with {type:'json'}
import {equipmentNames,questionnaire} from '../src/questionnaire.ts'
import {equipmentPolicy} from '../src/compatibility.ts'
import {withheldDemo} from '../src/review.ts'
import {neckPress,pressWarmup,rule} from '../src/coaching.ts'
import {begin,transition} from '../src/session.ts'
import {empty,validateWork} from '../src/migration.ts'
import {valid} from '../src/profileStore.ts'

const gear=equipmentNames.map((_,i)=>String(i))
const base={gear,level:['2'],status:['1'],hold:['0'],home:['0'],days:['0'],min:['50'],goal:['1']}
const ready={shoulderRange:['1'],guardedPress:['1'],neckPress:['1'],inversion:['1'],trunkControl:['1']}
const policy=answers=>equipmentPolicy(rows,groups,{...base,...answers})
const plan={before:[],after:[],ids:[neckPress,29029],sets:1,reps:8,rest:60}
test('Review redirects preserve the five log keys and resolve the chosen male videos',()=>{
  const pairs=[[29108,'barbell-wrist-curl'],[29062,'dumbbell-incline-hammer-curl'],[718,'elevated-smith-machine-calf-raise'],
    ['planfit:pec-deck-rear-delt','rear-delt-fly-machine'],[29079,'shoulder-press-machine']]
  const p=policy({})
  for(const [key,file] of pairs){
    const row=p.byId.get(key)
    assert(row.originalHd&&!row.archived)
    assert.equal(row.hd,'m28-'+media.find(m=>m.file===file).sha256.slice(0,16))
    assert.equal(rows.filter(r=>r.hd===row.hd&&!r.archived).length,1)
  }
  for(const key of ['pistol-squat','muscle-up','nordic-curl','single-leg-seated-leg-curl','sissy-squat']){
    const id='planfit:'+key
    assert(p.byId.get(id).archived&&withheldDemo(id)&&p.reason(id))
  }
})
test('Each additional equipment index is independently required, including the lever press',()=>{
  const full=policy(ready)
  for(let i=86;i<102;i++){
    const matches=rows.filter(x=>!x.archived&&x.kit.includes(i))
    assert(matches.length>0,String(i))
    const missing=policy({...ready,gear:gear.filter(k=>k!==String(i))})
    for(const x of matches){
      assert(!full.reason(x.id),x.name)
      assert(missing.reason(x.id).includes(equipmentNames[i]))
    }
  }
  assert.deepEqual(rule(29077).gear,[93])
  assert.deepEqual(rule(29087).gear,[14,77])
  assert.deepEqual(rule('planfit:smith-machine-overhead-press').gear,[17,77])
  assert(!rule(29016).side)
  assert.equal(rule('planfit:assault-run').seconds,30)
})
test('Old profiles remain valid and cannot unlock supervised lifts without specific answers',()=>{
  const fields=questionnaire({}).flatMap(x=>x[1])
  const old={...Object.fromEntries(fields.filter(([k])=>!(k in ready)).map(([k])=>[k,[]])),...base,gear:gear.slice(0,86)}
  assert(valid(fields,old)&&valid(fields,{...old,...ready}))
  assert(!valid(fields,{...old,neckPress:['2']}))
  assert(!valid(fields,{...old,hold:[]}))
  assert(policy(old).blocked(plan))
  for(const field of Object.keys(ready))assert(fields.some(f=>f[0]===field))
  const full=policy(ready)
  for(const [id,requirements] of [[neckPress,['neckPress']],[29003,['guardedPress','shoulderRange']],
    [29105,['shoulderRange']],[29107,['shoulderRange']],[29056,['trunkControl']],['planfit:handstand-push-up',['inversion']]]){
    assert(full.reason(id)===''&&!full.approved(id))
    assert(full.blocked({...plan,before:[id]}))
    for(const k of requirements)for(const v of [[],['0']])assert(policy({...ready,[k]:v}).reason(id))
    for(const opts of [{level:['1']},{status:['2']},{risk:['3']},{hold:['1']},{pain:['shoulder']}]){
      assert(policy({...ready,...opts}).blocked({...plan,ids:[id]}))
    }
  }
  assert(policy({...ready,avoid:['25']}).blocked(plan))
})
test('Shoulder preparation is deduplicated, survives backup and cannot be bypassed by skipping',()=>{
  const now=100000
  const work=begin(empty(),{...plan,before:[25]},()=>false,now)
  assert.deepEqual(work.run.q.map(s=>s.id),[...pressWarmup,...plan.ids])
  const copy=structuredClone(work)
  validateWork(copy,new Set(rows.map(r=>r.id)))
  let w=copy
  for(let i=1;i<=3;i++)w=transition(w,'complete',now+30000*i)
  assert.equal(w.run.q[w.run.i].id,neckPress)
  for(const action of ['skip','complete']){
    const after=transition(work,action,now+2000)
    assert(!after.run.q.some(s=>s.id===neckPress))
    assert.equal(after.run.q.at(-1).id,29029)
  }
  assert.equal(work.run.q.length,5)
})
