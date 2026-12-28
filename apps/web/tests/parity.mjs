import {migrate} from '../src/migration.ts'
import {questionnaire} from '../src/questionnaire.ts'
import {valid} from '../src/profileStore.ts'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {planDay} from '../src/planner.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch(process.env.CHROME?{channel:'chrome'}:{})
try{
  const page=await browser.newPage({timezoneId:'Asia/Tehran'})
  await page.goto(new URL('../../../mobile/index.html',import.meta.url).href)
  const raw=await page.evaluate(()=>{
    s.plans[key(0)]=generate(settings(0))
    return JSON.stringify(s)
  })
  const rows=JSON.parse(readFileSync(new URL('../src/catalog.generated.json',import.meta.url)))
  const fields=questionnaire({}).flatMap(p=>p[1])
  const result=migrate(raw,fields,new Set(rows.flatMap(r=>r.legacyId?[r.id,r.legacyId]:[r.id])))
  assert(valid(fields,result.answers))
  assert.deepEqual(result.work.plans,JSON.parse(raw).plans)
  console.log('Phase 0 generated plan imported')
  const {groups,fixtures}=await page.evaluate(()=>{
    const fixtures=[]
    for(const days of [[1],[0,2],[4,0,2],[0,1,2,3,4,5,6]]){
      for(let i=0;i<15;i++){
        s.p={...initial,days,home:i%2,goal:i%5,level:i%3,min:[10,15,30,60,90][i%5],
          rest:[30,60,90][i%3],gear:i%4===0?[]:initial.gear,focus:[i%10],risk:i>=8?[i-8]:[],
          warm:i%2===0,cool:i%3!==0}
        for(let d=0;d<7;d++){
          const {targets,off,sets,reps,ids,before,after}=generate(settings(d))
          fixtures.push([s.p,dow(d),{targets,off,sets,reps,ids,before,after}])
        }
      }
    }
    return {groups:library,fixtures}
  })
  for(const [p,day,expected] of fixtures)assert.deepEqual(planDay(groups,p,day),expected)
  console.log('Legacy session drafts matched:',fixtures.length)
}finally{await browser.close()}
