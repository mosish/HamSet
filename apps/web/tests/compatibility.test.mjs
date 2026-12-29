import test from 'node:test'
import assert from 'node:assert/strict'
import {equipmentPolicy,swap} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {planDay} from '../src/planner.ts'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}

const profile={hold:['0'],home:['0'],gear:['0'],days:['0','1','2'],min:['90'],level:['1'],goal:['1']}
const draft={before:[],after:[],ids:[225],targetsById:{225:{sets:4,reps:9}}}
test('all generated movements fit the selected equipment, including body-only and individual items',()=>{
  const keys=Array.from({length:66},(_,i)=>String(i))
  for(const gear of [[],keys,...keys.map(k=>[k]),['0','6'],['5','6','10']]){
    for(const home of [['0'],['1'],['2']]){
      const a={...profile,gear,home}
      const policy=equipmentPolicy(rows,groups,a)
      const config=preparePlan(policy.expanded,a)
      for(let day=0;day<3;day++){
        const p=planDay(config.choices,config.prefs,day)
        assert(!policy.blocked(p))
        assert.equal(new Set(p.ids).size,p.ids.length)
        if(!gear.length)assert(!p.ids.includes(225))
      }
    }
  }
})
test('missing bench, aliases, step, excluded choices and unknown gear fail closed',()=>{
  const policy=equipmentPolicy(rows,groups,profile)
  assert.match(policy.reason(225),/نیمکت/)
  assert.match(policy.reason(772),/استپ/)
  assert(policy.reason('planfit:trx-biceps-curl'))
  assert(policy.blocked({...draft,ids:[580],after:[225]}))
  const alias=rows.find(x=>x.id===225).legacyId
  if(alias)assert.equal(policy.reason(alias),policy.reason(225))
  const full=equipmentPolicy(rows,groups,{...profile,gear:['0','6']})
  assert(!full.blocked(draft))
  assert(equipmentPolicy(rows,groups,{...profile,gear:['0','6'],avoid:['225']}).blocked(draft))
})
test('replace with an unused same-group exercise, preserve targets without mutating source',()=>{
  const policy=equipmentPolicy(rows,groups,profile)
  const alt=policy.replacement(225,draft)
  assert.equal(alt.id,580)
  assert.notEqual(policy.replacement(225,{...draft,ids:[225,580]}).id,580)
  const p=swap(draft,'ids',0,alt.id)
  assert.deepEqual(p.targetsById,{580:{sets:4,reps:9}})
  assert.deepEqual(draft.ids,[225])
  assert(!policy.blocked(p))
  assert.equal(equipmentPolicy(rows,groups,{...profile,risk:['3']}).replacement(225,draft),undefined)
})
