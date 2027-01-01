import test from 'node:test'
import assert from 'node:assert/strict'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import {filterCatalog,alternatives} from '../src/catalog.ts'
import {englishGuide} from '../src/englishGuide.ts'
import {equipmentPolicy} from '../src/compatibility.ts'
import {availableAt} from '../src/review.ts'
import {preparePlan} from '../src/profileStore.ts'
import {choicesFor,generateSession,initialSettings,replacements} from '../src/studio.ts'
import {empty} from '../src/migration.ts'

const active=filterCatalog(rows,'',{part:'',equipment:''})
const gear=Array.from({length:102},(_,i)=>String(i))
test('current library has unique non-treadmill clips, complete guides and recoverable historical IDs',()=>{
  assert.equal(rows.length,1264)
  assert.equal(active.length,401)
  const other=active.filter(x=>!x.kit.includes(65))
  assert.equal(other.length,398)
  assert.equal(new Set(other.map(x=>x.stream.hash)).size,398)
  assert.equal(new Set(active.map(x=>x.stream.hash)).size,400)
  assert.equal(active.filter(x=>x.homeOnly).length,14)
  const policy=equipmentPolicy(rows,groups,{gear})
  for(const x of rows){
    assert.equal(policy.byId.get(x.id),x)
    if(x.archived)continue
    assert(x.primary.length&&x.steps.length&&x.steps.every(s=>/[آ-ی]/.test(s)),x.name)
    assert(englishGuide(x).length&&englishGuide(x).every(s=>!/[آ-ی]/.test(s)),x.name)
    assert.deepEqual(policy.needs.get(x.id),x.kit)
    assert(alternatives(rows,x).every(y=>!y.archived&&(!y.homeOnly||x.homeOnly)))
  }
  assert(!active.some(x=>x.id===154))
  assert(!availableAt(50,false)&&availableAt(50,true))
  assert(availableAt(460,false)&&availableAt('hamset:floor-calf',false))
})
test('location and archive rules apply across levels, targets, phases and replacement lists',()=>{
  for(const home of [false,true])for(const level of [0,1,2]){
    const a={gear,level:[String(level)],home:[String(+home)],goal:['1'],days:['0'],min:['50'],hold:['0']}
    const policy=equipmentPolicy(rows,groups,a)
    const {prefs,choices}=preparePlan(policy.expanded,a)
    const c={policy,prefs,work:empty(),today:'2026-12-28',date:'2026-12-28',tired:[]}
    const allowed=id=>availableAt(id,home)
    assert(choices.every(list=>list.every(([id])=>allowed(id))))
    for(let g=0;g<13;g++){
      const s={...initialSettings(undefined,policy,prefs),groups:[g],full:false,warm:true,cool:true}
      const options=choicesFor(g,s,policy)
      assert(options.length&&options.every(allowed),JSON.stringify({home,level,g}))
      const {plan}=generateSession(s,c)
      assert(plan?.ids.length)
      for(const phase of ['before','ids','after'])for(const [index,id] of plan[phase].entries()){
        assert(allowed(id),String(id))
        assert(replacements(plan,phase,index,s,policy,c).every(allowed))
      }
    }
  }
})

test('Library anatomy filters intersect with search, kit and reviewed primary muscles',()=>{
  const find=(part,equipment='',query='')=>filterCatalog(rows,query,{part:'muscle:'+part,equipment})
  assert.deepEqual(find('adductors').map(x=>x.id),['planfit:hip-adduction-machine'])
  assert.equal(find('abductors').length,3)
  assert.deepEqual(find('abductors','cable','دور کردن').map(x=>x.id),['planfit:cable-hip-abduction'])
  for(const name of ['lats','middle back','traps']){
    assert.deepEqual(find(name),active.filter(x=>x.primary.includes(name)))
  }
  for(const row of [...find('adductors'),...find('abductors')]){
    assert(alternatives(rows,row).every(x=>x.primary[0]===row.primary[0]))
  }
})

test('Chest angles and shoulder emphasis stay independent of the broad body-map indices',()=>{
  const find=key=>filterCatalog(rows,'',{part:'focus:'+key,equipment:''})
  const cases={upperChest:[54,349,'planfit:incline-dumbbell-bench-press'],midChest:[45,225,29038],
    front:['planfit:dumbbell-front-raise'],lateral:[667,29063],rear:['planfit:face-pull','planfit:pec-deck-rear-delt']}
  for(const [key,expected] of Object.entries(cases)){
    const list=find(key)
    for(const id of expected)assert(list.some(x=>x.id===id))
    for(const x of list){
      assert(x.primary.includes(key.endsWith('Chest')?'chest':'shoulders'))
      assert(alternatives(rows,x).every(y=>list.includes(y)))
    }
  }
  assert(!find('midChest').some(x=>x.id===201||x.id===174))
  assert(!find('lateral').some(x=>x.id===29039))
})
