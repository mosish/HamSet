import test from 'node:test'
import assert from 'node:assert/strict'
import {arrange,contains,updatePlan} from '../src/planEditor.ts'
import {weekOf} from '../src/week.ts'
import {begin} from '../src/session.ts'
const p={ids:[0,225],sets:2,reps:9,rest:75,before:[25],after:[676]}
const date='2026-01-03'
const w={history:[],plans:{'2026-01-02':p}}
test('ordered daily override, independent dates, restore rest day and protect session',()=>{
 const first=arrange(p,'ids',1,-1)
 assert.deepEqual(first.ids,[225,0])
 assert.deepEqual(arrange(first,'ids',0,0).ids,[0])
 const edited=updatePlan(w,date,first)
 assert.deepEqual(w.plans['2026-01-02'].ids,[0,225])
 assert.equal(weekOf(new Date(2026,0,3),edited)[0].plan.ids[0],225)
 assert.deepEqual(begin(edited,edited.plans[date],()=>false,100).run.q.map(x=>x.id),[25,225,225,0,0,676])
 assert.deepEqual(updatePlan(edited,date),w)
 assert.throws(()=>updatePlan({...w,run:{date}},date,p))
})
test('reject invalid plans and recognize aliases and zero',()=>{
 assert(contains([0],{id:0}))
 assert(contains(['planfit:row'],{id:641,legacyId:'planfit:row'}))
 for(const overrides of [{ids:[]},{sets:0},{reps:0},{rest:-1},{rest:NaN}]){
   assert.throws(()=>updatePlan(w,date,{...p,...overrides}))
 }
})
