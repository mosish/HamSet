import test from 'node:test'
import assert from 'node:assert/strict'
import {weekOf,totals,dateKey,shift} from '../src/week.ts'
import {empty} from '../src/migration.ts'
const date=new Date(2026,0,1,1)
const plan={ids:[0],before:[],after:[],sets:2,reps:9,rest:60}
test('Saturday first, local midnight and year rollover',()=>{
 const week=weekOf(date,empty())
 assert.equal(week[0].key,'2025-12-27')
 assert.equal(week[6].key,'2026-01-02')
 assert.equal(dateKey(shift(date,-1)),'2025-12-31')
 assert.equal(weekOf(shift(date,7),empty())[0].key,'2026-01-03')
})
test('dated override wins and completion counts days while sets include partial work',()=>{
 const work=empty()
 work.plans['2026-01-01']=plan
 const h={date:'2026-01-01',done:true,sec:40,log:[{id:0,j:1},{id:1,time:30}]}
 work.history=[h,h,{...h,done:false,date:'2026-01-02'},{...h,date:'2026-01-03'}]
 const week=weekOf(date,work)
 assert.equal(week[5].plan,plan)
 assert.equal(week[6].complete,false)
 assert(week[6].trained)
 assert.deepEqual(totals(week),{goal:1,days:1,minutes:2,sets:3})
})
