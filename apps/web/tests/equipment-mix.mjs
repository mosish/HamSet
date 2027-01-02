import assert from 'node:assert/strict'
import catalog from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import {equipmentPolicy} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {equipmentNames} from '../src/questionnaire.ts'
import {empty} from '../src/migration.ts'
import {upcoming,weekOf} from '../src/week.ts'
import {enroll} from '../src/program.ts'
import {initialSettings,generateSession} from '../src/studio.ts'

const now=new Date('2026-12-28T12:00:00'),today='2026-12-28'
const all=equipmentNames.map((_,i)=>String(i))
const totals={sessions:0,distinctMachines:0,exercises:0}
for(const style of ['0','1','2','3'])for(const level of ['0','1','2'])for(const goal of ['0','1','2','3','4']){
  const answers={gear:all,days:['2','3','5','6'],level:[level],style:[style],min:['50'],goal:[goal],home:['0'],hold:['0']}
  const policy=equipmentPolicy(catalog,groups,answers)
  const config=preparePlan(policy.expanded,answers)
  const work=empty()
  const context={work,policy,prefs:config.prefs,date:today,today,tired:[]}
  const settings={...initialSettings(undefined,policy,config.prefs),full:true}
  const plans=[weekOf(now,work,config)[2].plan,generateSession(settings,context).plan]
  const course=upcoming(now,enroll(work,today,[2,3,5,6],'foundation'),config)
  plans.push(course.currentPilot,...course.plans.values())
  for(const plan of plans){
    const machines=new Set()
    for(const id of plan.ids){
      assert(!policy.reason(id))
      for(const n of policy.needs.get(id)??[]){
        if(n>=14&&n<=16)machines.add(14)
        if(n===17||n>=20&&n<=48||[68,69,70,71,73,78,79,88,89,90,93,94,97,98,99,100,101].includes(n))machines.add(n)
      }
    }
    totals.sessions++
    totals.distinctMachines+=machines.size
    totals.exercises+=plan.ids.length
  }
}
assert.equal(totals.sessions,420)
assert.equal(totals.exercises,2800)
assert(totals.distinctMachines>1108)
console.log(totals)
