import test from 'node:test'
import assert from 'node:assert/strict'
import {activation,areas} from '../src/activation.ts'
import {bmiGuide} from '../src/bmi.ts'
import catalog from '../src/catalog.generated.json' with {type:'json'}

test('primary groups are unique, disjoint from assistants and drawable',()=>{
  const results=catalog.map(activation)
  assert.equal(results.filter(x=>!x.estimated).length,181)
  assert.equal(results.filter(x=>x.primary.length).length,1258)
  for(const {primary,secondary} of results){
    const groups=[...primary,...secondary]
    assert.equal(new Set(groups).size,groups.length)
    assert(groups.every(k=>areas[k]))
  }
  assert.deepEqual(activation(catalog.find(x=>x.id===225)),{primary:[0],secondary:[1,2],estimated:false})
  assert.deepEqual(activation(catalog.find(x=>x.id===96)).primary,[6])
  assert.deepEqual(activation(catalog.find(x=>x.id==='planfit:deadlift')).primary,[8,7])
})
test('optional BMI suggestion uses adult boundaries and keeps current in-range weight',()=>{
  assert.equal(bmiGuide(19,180,90),undefined)
  assert.equal(bmiGuide(20,0,90),undefined)
  assert.equal(bmiGuide(35,180,0),undefined)
  assert.equal(bmiGuide(20,180,75).target,75)
  assert.equal(bmiGuide(40,180,90).target,80.6)
  assert.equal(bmiGuide(40,180,50).target,60)
  assert.equal(bmiGuide(35,200,100).target,99.6)
})
