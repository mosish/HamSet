import test from 'node:test'
import assert from 'node:assert/strict'
import {exerciseSeries,report,summarize,csv} from '../src/analytics.ts'
import {dateKey} from '../src/week.ts'

const set={id:0,j:1,kg:12.5,reps:8,time:0}
const session=(date,log=[set],done=true)=>({date,log,done,total:log.length,sec:91})
const monday=new Date(2026,11,28,0,1)
test('Saturday through today compares the same weekdays, excludes tomorrow and groups by local start',()=>{
  const r=report(['2026-12-19','2026-12-21','2026-12-22','2026-12-26','2026-12-28','2026-12-29'].map(d=>session(d)),monday,7,0)
  assert.deepEqual([r.first,r.end,r.prior,r.priorEnd].map(dateKey),['2026-12-26','2026-12-28','2026-12-19','2026-12-21'])
  assert.equal(r.current.sessions,2)
  assert.equal(r.previous.sessions,2)
  assert.equal(r.buckets.filter(b=>!b.future).length,3)
  const older=report([],monday,7,1)
  assert.equal(dateKey(older.end),'2026-12-25')
})
test('multiple sessions, partial work, bodyweight and timed movements use actual values',()=>{
  const entries=[session('2026-12-26',[set,{...set,kg:0},{id:3,time:30,actual:18}]),
    session('2026-12-26',[{...set,time:30,actual:0},{id:3,time:30}],false)]
  const totals=summarize(entries)
  assert.deepEqual([totals.days,totals.fullDays,totals.sessions,totals.complete],[1,1,2,1])
  assert.deepEqual([totals.duration,totals.sets,totals.reps,totals.volume,totals.seconds,totals.missing],[182,3,16,100,18,1])
  const rows=csv(entries).slice(1).split('\r\n').slice(1).map(line=>line.split(','))
  assert.equal(rows.length,5)
  assert.equal(rows.reduce((n,row)=>n+Number(row[3]),0),182)
  assert.equal(rows.reduce((n,row)=>n+Number(row[8]),0),100)
  assert.equal(rows[3][9],'0')
  assert.equal(rows[4][9],'')
})
test('per-movement trends canonicalize aliases and retain unknown historical movements',()=>{
  const entries=[session('2026-12-26',[set,{...set,id:'planfit:row',kg:15}]),
    session('2026-12-25',[{...set,kg:10},{...set,id:999}])]
  const [row,unknown]=exerciseSeries(entries,[{id:0,legacyId:'planfit:row',title:'Row'}])
  assert.equal(row.id,0)
  assert.equal(row.total.volume,300)
  assert.deepEqual(row.days.map(d=>d.peak),[10,15])
  assert.equal(unknown.title,'999')
})
test('rolling periods cover exactly 4 or 12 weeks across leap days with no overlap',()=>{
  const end=new Date(2024,2,12)
  const history=Array.from({length:200},(_,i)=>session(dateKey(new Date(2024,2,12-i))))
  for(const length of [28,84]){
    const r=report(history,end,length,0)
    assert.equal(r.buckets.length,length/7)
    assert.equal(r.previous.sets,length)
    assert.equal(r.current.sets,length)
    assert.equal(r.buckets.reduce((n,b)=>n+b.current.sets,0),length)
    assert.equal(dateKey(report(history,end,length,1).end),dateKey(r.priorEnd))
  }
  assert.equal(report([],end,7,0).current.volume,0)
})
