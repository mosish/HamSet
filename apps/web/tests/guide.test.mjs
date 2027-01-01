import {englishGuide} from '../src/englishGuide.ts'
import media from '../src/maleMedia.json' with {type:'json'}
import {perSide} from '../src/foundation.ts'
import coaching from '../src/coaching.json' with {type:'json'}
import test from 'node:test'
import assert from 'node:assert/strict'
import {activation,areas} from '../src/activation.ts'
import {bmiGuide} from '../src/bmi.ts'
import catalog from '../src/catalog.generated.json' with {type:'json'}

test('primary groups are unique, disjoint from assistants and drawable',()=>{
  const results=catalog.map(activation)
  assert.equal(results.filter(x=>!x.estimated).length,418)
  assert.equal(results.filter(x=>x.primary.length).length,1258)
  for(const {primary,secondary} of results){
    const groups=[...primary,...secondary]
    assert.equal(new Set(groups).size,groups.length)
    assert(groups.every(k=>areas[k]))
  }
  assert.deepEqual(activation(catalog.find(x=>x.id===225)),{primary:[0],secondary:[1,2],estimated:false})
  assert.deepEqual(activation(catalog.find(x=>x.id===96)).primary,[6])
  assert.deepEqual(activation(catalog.find(x=>x.id==='planfit:deadlift')).primary,[8,6])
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

test('Restored variants retain reviewed anatomy, limb timing and media identity',()=>{
  for(const [id,main,assist,side] of [[29029,[5],[10],false],[29057,[9],[],false],[29063,[1],[4],true]]){
    const row=catalog.find(x=>x.id===id)
    assert(!row.archived&&row.hd)
    assert.deepEqual(activation(row),{primary:main,secondary:assist,estimated:false})
    assert.equal(perSide(id),side)
    const spec=coaching.find(x=>x.id===id)
    assert([spec.previewHash,media.find(x=>x.file===spec.file).sha256].includes(row.stream.hash))
  }
  for(const id of [29041,29078])assert(!catalog.find(x=>x.id===id).archived)
})

test('Batch three videos, anatomy and guides match the reviewed setup',()=>{
  for(const [id,main,assist,kit,side] of [
    [29010,[3],[4,1,8],[5,75],false],[29023,[3],[4],[15],true],
    [29024,[2],[1],[16],true],[29038,[0],[2,1],[0,6],false],
    [29074,[4],[10],[1],false],['planfit:cable-hip-abduction',[13],[8],[16,72],true]
  ]){
    const x=catalog.find(x=>x.id===id)
    const original=media.find(m=>'m28-'+m.sha256.slice(0,16)===x.hd)
    assert(!x.archived&&original)
    assert([original.sha256,coaching.find(y=>y.id===id)?.previewHash].includes(x.stream.hash))
    assert.deepEqual(activation(x),{primary:main,secondary:assist,estimated:false})
    assert.deepEqual(x.kit,kit)
    assert.equal(perSide(id),side)
    assert.equal(x.steps.length,3)
    assert.deepEqual(englishGuide(x),x.englishSteps)
    assert.equal(x.englishSteps.length,3)
  }
  assert(!catalog.find(x=>x.id===29073).archived)
  const overhead=catalog.find(x=>x.id===29024)
  assert.match(overhead.steps[0],/قرقرهٔ پایین/)
  assert.match(englishGuide(overhead)[0],/low pulley/)
})

test('Home variants retain per-leg timing, primary muscles and reviewed video hashes',()=>{
  for(const [id,main,side] of [[29047,[10],false],[29067,[5],false],[29069,[6,8],true],[29072,[8,6],true]]){
    const x=catalog.find(x=>x.id===id)
    const spec=coaching.find(y=>y.id===id)
    const source=media.find(y=>y.file===spec.file)
    assert.equal(x.hd,'m28-'+source.sha256.slice(0,16))
    assert([source.sha256,spec.previewHash].includes(x.stream.hash))
    assert.deepEqual(activation(x).primary,main)
    assert.equal(perSide(id),side)
    assert.equal(x.steps.length,3)
    assert.deepEqual(englishGuide(x),spec.englishSteps)
  }
  assert(!catalog.find(x=>x.id===29089).archived)
  for(const id of [29047,29055,29108])assert.deepEqual(catalog.find(x=>x.id===id).secondary,[])
})
import {withheldDemo} from '../src/review.ts'
test('Batch five retains old IDs and verifies active original and preview identity',()=>{
  for(const id of ['planfit:split-squat','planfit:standing-hip-abduction']){
    const row=catalog.find(x=>x.id===id)
    assert(row.archived&&withheldDemo(row.id)&&!activation(row).estimated)
  }
  for(const id of [29082,29077])assert(!catalog.find(x=>x.id===id).archived)
  for(const [id,primary] of [[29036,[6,8]],[29061,[4,1]],[29095,[7,8]]]){
    const row=catalog.find(x=>x.id===id),spec=coaching.find(x=>x.id===id)
    const original=media.find(x=>x.file===spec.file)
    assert.equal(row.hd,'m28-'+original.sha256.slice(0,16))
    assert([original.sha256,spec.previewHash].includes(row.stream.hash))
    assert.equal(perSide(id),id===29036)
    assert.deepEqual(activation(row).primary,primary)
    assert.equal(row.steps.length,3)
    assert.equal(englishGuide(row).length,3)
  }
})

test('Batch six preserves source identity, anatomy, per-side counting and both guides',()=>{
  for(const [key,main,assist,each] of [
    ['hip-bridge',[8],[7,3],false],['bicycle-crunch',[3],[],true],
    ['one-arm-kettlebell-row',[4],[5,10,3],true],['pike-push-up',[1],[2,0,3],false]
  ]){
    const id='planfit:'+key,x=catalog.find(x=>x.id===id)
    const source=media.find(m=>m.ids.includes(id))
    assert(!x.archived)
    assert.equal(x.stream.hash,source.sha256)
    assert.deepEqual(activation(x),{primary:main,secondary:assist,estimated:false})
    assert.equal(perSide(id),each)
    assert.equal(x.steps.length,3)
    assert.equal(englishGuide(x).length,3)
    assert.deepEqual(englishGuide(x),x.englishSteps)
  }
  assert(catalog.find(x=>x.id==='planfit:hip-thrust').archived)
  for(const id of [29073,'planfit:assisted-chin-up','planfit:assisted-dips'])assert(!catalog.find(x=>x.id===id).archived)
})

import {emphasis} from '../src/coaching.ts'
test('Reviewed male wrist clips distinguish extensors and flexors with bilateral timing',()=>{
  for(const [id,file,extension] of [
    ['planfit:reverse-dumbbell-wrist-curl','dumbbell-wrist-extension',true],
    ['planfit:reverse-barbell-wrist-curl','barbell-wrist-extension',true],
    ['planfit:cable-wrist-curl','cable-wrist-curl',false],
    [29084,'reverse-cable-wrist-curl',true],[29025,'cable-standing-back-wrist-curl',false]
  ]){
    const row=catalog.find(x=>x.id===id),source=media.find(x=>x.file===file)
    assert(!row.archived)
    assert.equal(row.hd,'m28-'+source.sha256.slice(0,16))
    assert([source.sha256,coaching.find(x=>x.id===id)?.previewHash].includes(row.stream.hash))
    assert.deepEqual(activation(row),{primary:[10],secondary:[],estimated:false})
    assert.equal(perSide(id),false)
    assert.equal(emphasis(id),extension?'wristExtension':'wristFlexion')
    assert.equal(row.steps.length,3)
    assert.deepEqual(englishGuide(row),row.englishSteps)
    assert.match(row.steps.join(' '),extension?/از رو|رو به پایین/:/از زیر|رو به عقب/)
    assert.match(englishGuide(row).join(' '),extension?/overhand|palms down/:/underhand|palms facing back/)
  }
})

test('Push-up guides match the male source, support height, hand position and target',()=>{
  for(const [slug,source,main,assist,fa,en] of [
    ['incline','incline',[0],[2,1,3],/استپ/,/hands.*step/],
    ['decline','decline',[0],[2,1,3],/پنجه‌ها.*نیمکت/,/toes.*bench/],
    ['wide','wide-grip',[0],[2,1,3],/بازتر/,/wider/],
    ['diamond','diamond',[2],[0,1,3],/لوزی/,/diamond/]
  ]){
    const row=catalog.find(x=>x.id==='planfit:'+slug+'-push-up')
    assert(!row.archived)
    assert.equal(row.stream.hash,media.find(x=>x.file===source+'-push-up').sha256)
    assert.deepEqual(activation(row),{primary:main,secondary:assist,estimated:false})
    assert.equal(row.equipment,'body')
    assert.equal(row.part,slug==='diamond'?'triceps':'chest')
    assert.equal(row.steps.length,3)
    assert.equal(englishGuide(row).length,3)
    assert.match(row.steps[0],fa)
    assert.match(englishGuide(row)[0],en)
    assert.equal(perSide(row.id),false)
  }
  assert.equal(emphasis('planfit:decline-push-up'),'upperChest')
  assert(!catalog.find(x=>x.id==='planfit:handstand-push-up').archived)
})
