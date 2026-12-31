import test from 'node:test'
import assert from 'node:assert/strict'
import {questionnaire} from '../src/questionnaire.ts'
import {valid,preparePlan} from '../src/profileStore.ts'
import {planDay} from '../src/planner.ts'

const fields=questionnaire({0:'A',1:'B',2:'C'}).flatMap(page=>page[1])
const blank=Object.fromEntries(fields.map(([k])=>[k,[]]))
const answers={...blank,level:['0'],goal:['1'],days:['0'],min:['30'],home:['0'],hold:['0']}
test('required fields, ranges, exclusive options and duplicate selections',()=>{
  assert(valid(fields,answers))
  for(const invalid of [{days:[]},{min:['9']},{days:['1','1']},{hold:[]},{level:['0','1']},{age:['4.5']},{gear:['200']},{days:['length']},{name:[123]}]){
    assert(!valid(fields,{...answers,...invalid}))
  }
})
test('exclusion beats preference and available equipment limits suggestions',()=>{
  const groups=[[[96,'A'],[97,'B'],[250,'C',0]]]
  const draft=preparePlan(groups,{...answers,like:['96','250'],avoid:['96']})
  assert.deepEqual(planDay(draft.choices,draft.prefs,0).ids,[97])
  assert.equal(preparePlan(groups,{...answers,risk:['0']}),null)
  assert.equal(preparePlan(groups,{...answers,hold:['1']}),null)
  assert.equal(preparePlan(groups,{...answers,hold:[]}),null)
})
