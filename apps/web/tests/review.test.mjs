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
const gear=Array.from({length:77},(_,i)=>String(i))
test('current library has unique non-treadmill clips, complete guides and recoverable historical IDs',()=>{
  assert.equal(rows.length,1264)
  assert.equal(active.length,200)
  const other=active.filter(x=>!x.kit.includes(65))
  assert.equal(other.length,198)
  assert.equal(new Set(other.map(x=>x.stream.hash)).size,198)
  assert.equal(new Set(active.map(x=>x.stream.hash)).size,199)
  assert.equal(active.filter(x=>x.homeOnly).length,10)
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
