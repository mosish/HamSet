import test from 'node:test'
import assert from 'node:assert/strict'
import {dateKey,monthDays,upcoming,weekOf} from '../src/week.ts'
import {empty} from '../src/migration.ts'
const now=new Date(2026,11,28,12)
const config={choices:Array.from({length:10},(_,i)=>[[i,'Body']]),prefs:{days:[0,1,2,3,4,5,6],focus:[],gear:[],risk:[],home:0,min:60,rest:60,level:1,goal:1}}
test('Persian month handles leap Esfand and Nowruz',()=>{
  assert.equal(monthDays(new Date(2025,2,10)).length,30)
  assert.equal(monthDays(new Date(2026,2,10)).length,29)
  const days=monthDays(new Date(2026,2,28))
  assert.equal(days.length,31)
  assert.equal(dateKey(days[0]),'2026-03-21')
})
test('rolling horizon limits mixed plans across weeks and years, never backfills history',()=>{
  const work=empty()
  const plan={ids:[225],before:[],after:[],sets:2,reps:9,rest:60}
  work.plans['2027-01-03']=plan
  work.plans['2026-12-30']=plan
  const limit=upcoming(now,work,config)
  assert.deepEqual([...limit.plans.keys()],['2026-12-29','2026-12-30','2026-12-31','2027-01-01'])
  assert.equal(limit.plans.get('2026-12-30'),plan)
  assert.equal(weekOf(now,work,config,limit)[0].plan,undefined)
  assert.equal(weekOf(new Date(2027,0,3),work,config,limit)[1].plan,undefined)
  assert.equal(upcoming(new Date(2026,11,31),work,config).plans.get('2027-01-03'),plan)
  assert.equal(work.plans['2027-01-03'],plan)
})
test('one weekly training day still gives four sessions, empty profiles get none',()=>{
  const a=upcoming(now,empty(),{...config,prefs:{...config.prefs,days:[0]}})
  assert.equal(a.plans.size,4)
  assert.equal(a.until,'2027-01-23')
  assert.equal(upcoming(now,empty()).plans.size,0)
})
