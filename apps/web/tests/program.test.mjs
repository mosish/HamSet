import test from 'node:test'
import assert from 'node:assert/strict'
import {enroll,slots,change} from '../src/program.ts'
import {upcoming,weekOf,totals} from '../src/week.ts'
import {empty,validateWork} from '../src/migration.ts'
import {indexed,combine} from '../src/backup.ts'
import {anchor,reconcile} from '../src/reconcile.ts'
import {report} from '../src/analytics.ts'

const now=new Date(2026,11,28,23,59),today='2026-12-28'
const config={choices:Array.from({length:10},(_,i)=>[[i,'Body']]),prefs:{days:[2,4],focus:[],gear:[],risk:[],home:0,min:60,rest:60,level:1,goal:1}}
const work=enroll(empty(),today,config.prefs.days)
const [first,second]=slots(work.program)
test('completed days count once toward the goal without regenerating the session',()=>{
 const h={date:today,done:true,sec:90,log:[]}
 const week=weekOf(now,{...work,history:[h,h]},config)
 assert.equal(week[2].plan,undefined)
 assert.deepEqual(totals(week),{goal:2,days:1,sets:0,minutes:3})
})
test('equipment changes replace a loaded exercise without storing generated plans',()=>{
 const choices=config.choices.map((list,i)=>[[100+i,'Gear',3],...list])
 const plan=gear=>weekOf(now,work,{choices,prefs:{...config.prefs,gear}})[2].plan
 assert.equal(plan([3]).ids[0],100)
 assert.equal(plan([]).ids[0],0)
 assert.deepEqual(work.plans,{})
})
test('four weeks of intent, rolling four, repeat and skip',()=>{
 assert.equal(slots(work.program).length,8)
 assert.equal(enroll(work,today,[2,4]),work)
 const skipped=change(work,second.id,null,today)
 assert.equal(change(skipped,second.id,null,today),skipped)
 const limit=upcoming(now,skipped,config)
 assert.equal(limit.plans.size,4)
 assert(!limit.plans.has(second.date))
 assert.deepEqual(skipped.plans,{})
})
test('move retains identity, rejects manual and scheduled collisions',()=>{
 const manual={...work,plans:{'2027-01-01':{ids:[9]}}}
 for(const day of ['2027-01-01',second.date])assert.throws(()=>change(manual,first.id,day,today))
 const moved=change(manual,first.id,'2026-12-29',today)
 assert.equal(slots(moved.program)[0].id,first.id)
 assert(upcoming(now,moved,config).plans.has('2026-12-29'))
 assert.equal(weekOf(now,moved,config)[2].plan,undefined)
 assert.equal(upcoming(now,moved,null).plans.size,1)
 assert.equal(upcoming(now,moved,{...config,choices:config.choices.map(()=>[])}).plans.size,1)
})
test('partial and active days stay locked, no duplicate generation',()=>{
 for(const data of [{history:[{date:today,done:false,log:[{}]}]},{run:{date:today}}]){
  const w={...work,...data}
  assert.throws(()=>change(w,first.id,null,today))
  assert.equal(weekOf(now,w,config)[2].plan,undefined)
 }
})
test('backup validation and concurrent offline edits',()=>{
 const base=indexed({version:1,revision:'base',base:'base',answers:{},work})
 const edit=date=>indexed({...base,revision:crypto.randomUUID(),anchor:anchor(base),work:change(work,first.id,date,today)},base)
 assert(reconcile(edit(null),edit('2026-12-29')).conflicts.length)
 assert.deepEqual(combine(undefined,base,0).work.program,work.program)
 validateWork(work,new Set())
 assert.throws(()=>validateWork({...work,program:{...work.program,start:'2026-02-31'}},new Set()))
})
test('Friday session crossing midnight remains in start week with partial timed and loaded work',()=>{
 const w=empty(),friday=new Date(2027,0,1,23,59)
 w.history=[{date:'2027-01-01',done:false,sec:125,log:[{j:1,time:30,actual:24},{j:1,reps:8,kg:5}]}]
 const r=report(w.history,friday,7,0).current
 assert.deepEqual([r.seconds,r.volume,r.sets,r.complete],[24,40,2,0])
 assert.equal(totals(weekOf(friday,w)).sets,r.sets)
 assert.equal(report(w.history,new Date(2027,0,2),7,0).current.sets,0)
})

import {programWeeks} from '../src/program.ts'
test('program weeks retain intent after moves and distinguish skipped, missed, manual and partial dates',()=>{
 const moved=change(work,first.id,'2027-01-05',today)
 const w=change(moved,second.id,null,today)
 const snapshot={...w,plans:{'2027-01-04':{ids:[0]}},history:[
  {date:'2027-01-05',done:false,log:[{}]},{date:'2027-01-05',done:true,log:[{}]},
  {date:'2027-01-11',done:false,log:[{}]}]}
 assert.deepEqual(programWeeks(snapshot,'2027-01-12').map(list=>list.map(x=>x.status)),
  [['complete','skipped'],['manual','missed'],['partial','pending'],['pending','pending']])
 assert.equal(programWeeks({...w,run:{date:'2027-01-05'}},'2027-01-06')[0][0].status,'running')
 assert.deepEqual(programWeeks(empty(),today),[])
})
