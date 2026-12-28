import test from 'node:test'
import assert from 'node:assert/strict'
import {migrate} from '../src/migration.ts'
import {questionnaire} from '../src/questionnaire.ts'
import {valid} from '../src/profileStore.ts'
const fields=questionnaire({}).flatMap(p=>p[1])
const step={id:0,j:1,time:0,kg:0,reps:10}
const date='2026-01-03'
const history={date,sec:45,done:true,total:1,log:[step]}
const source={p:{name:'A',gear:[],focus:[],risk:[],days:[0],home:0,min:45,rest:75,level:0,goal:1},plans:{},history:[history,history],
 run:{date,i:1,log:[step],q:[step,{...step,id:'planfit:ab-wheel'}],elapsed:900,since:123,until:76,resting:true,rest:75},unknown:{x:1}}
const read=x=>migrate(JSON.stringify(x),fields,new Set([0,'planfit:ab-wheel']))
test('backup preserves duplicates, original bytes, zero, slug and paused cursor',()=>{
 const {work,answers}=read(source)
 assert(valid(fields,answers))
 assert.equal(work.source,JSON.stringify(source))
 assert.equal(work.history.length,2)
 assert.equal(work.run.since,0)
 assert.equal(work.run.i,1)
 assert.equal(work.run.q[0].id,0)
 assert.deepEqual(answers.hold,['1'])
})
test('reject malformed backup, invalid active movement, date and cursor',()=>{
 for(const patch of [{plans:{bad:{}}},{history:[{...history,date:'2026-02-31'}]},{run:{...source.run,i:3}},{run:{...source.run,q:[step,{...step,id:42}]}}]){
   assert.throws(()=>read({...source,...patch}))
 }
 assert.throws(()=>migrate('{',fields,new Set()))
})
