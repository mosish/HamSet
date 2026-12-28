import test from 'node:test'
import assert from 'node:assert/strict'
import {search} from '../src/catalog.ts'
const rows=[{id:0,title:'حرکت کششی',name:'Stretch',alias:'Warm-up',steps:[]},{id:'planfit:squat',title:'اسکوات',name:'Squat',steps:[]}]
test('legacy identifiers and search',()=>{
  assert.equal(search(rows,'حركت‌كششي')[0].id,0)
  assert.equal(search(rows,'warm UP')[0].id,0)
  assert.equal(search(rows,'SQUAT')[0].id,'planfit:squat')
  assert.equal(search(rows,'').length,2)
  assert.equal(search(rows,'missing').length,0)
})
