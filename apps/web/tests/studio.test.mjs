import test from 'node:test'
import assert from 'node:assert/strict'
import catalog from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import {equipmentPolicy} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {empty,validateWork} from '../src/migration.ts'
import {updatePlan} from '../src/planEditor.ts'
import {begin,transition} from '../src/session.ts'
import {initialSettings,generateSession,choicesFor,activeGear,equipmentFor,estimate,replacements,replaceExercise,withPhase,needs} from '../src/studio.ts'

const today='2026-12-28',now=new Date(today+'T12:00:00').getTime()
const all=Array.from({length:66},(_,i)=>i)
function profile(gear=all,options={}){
  const answers={hold:['0'],gear:gear.map(String),home:['0'],days:['2','4'],level:['1'],min:['45'],goal:['1'],...options}
  const policy=equipmentPolicy(catalog,groups,answers)
  const prefs=preparePlan(policy.expanded,answers).prefs
  return {prefs,policy,work:empty(),today,date:today,tired:[]}
}
const settings=(c,g)=>({...initialSettings(undefined,c.policy,c.prefs),...(g===undefined?{}:{full:false,groups:[g]})})
test('Studio considers only complete kits for the requested targets and honors temporary exclusions',()=>{
  const hip='planfit:barbell-hip-thrust'
  for(const gear of [[6],[5],[5,6],[5,6,47,63]]){
    const c=profile(gear),s=settings(c,8),p=c.policy
    assert.deepEqual(activeGear(s,p),gear.length>=2?[5,6]:gear.includes(5)?[5]:[])
    assert.equal(choicesFor(8,s,p).includes(hip),gear.length>=2)
    assert.equal(choicesFor(8,{...s,excluded:[6]},p).includes(hip),false)
    assert.equal(p.byId.get(hip).hd,'4014')
    assert.deepEqual(c.prefs.gear,gear)
  }
  const c=profile()
  for(const options of [{hold:['1']},{hold:['0'],risk:['1']}]){
    const policy=equipmentPolicy(catalog,groups,options)
    assert.deepEqual(activeGear(settings(c),policy),[])
    assert.equal(generateSession(settings(c),{...c,policy}).plan,undefined)
  }
})
test('Studio covers all targets with full gear and bounds time, exclusions and swap choices across 1008 configurations',()=>{
  for(const gear of [all,[],[0,6,32,63],[5,39,47]]){
    const c=profile(gear,{avoid:['225']}),p=c.policy
    for(const home of [true,false])for(const minutes of [10,45,60])for(const level of [0,1,2])for(let i=-1;i<13;i++){
      const s={...settings(c,i<0?undefined:i),home,minutes,level,rest:60,excluded:[32]}
      const allowed=activeGear(s,p)
      assert(allowed.every(n=>gear.includes(n)&&(!home||n<6||n>=50)))
      const {plan,missing}=generateSession(s,c)
      if(!home&&gear===all&&minutes===60)assert.deepEqual(missing,[])
      if(!plan){assert(missing.length);continue}
      const rows=[...plan.before,...plan.ids,...plan.after]
      assert.equal(new Set(rows.map(id=>p.byId.get(id).id)).size,rows.length)
      assert(!rows.includes(225)&&!p.blocked(plan))
      assert(equipmentFor(plan,p).every(n=>allowed.includes(n)&&n!==32))
      assert(estimate({...plan,before:[],after:[]},p)<=minutes)
      for(const phase of ['before','ids','after'])plan[phase].forEach((_,index)=>{
        for(const id of replacements(plan,phase,index,s,p)){
          assert(!rows.includes(id)&&!p.reason(id))
          assert(needs(id,p).every(n=>allowed.includes(n)&&n!==32))
        }
      })
    }
  }
})
test('Studio caps unfinished sets, ignores future loads and respects the session rest timer',()=>{
  const c=profile(all,{like:['225']}),s={...settings(c,0),warm:false,cool:false,rest:105}
  const log=[{id:225,j:1,kg:15,reps:7,time:0,rir:0}]
  c.work.history=[{date:'2027-01-02',log:[{...log[0],kg:100}],done:true,sec:50,total:1},{date:today,log,done:false,sec:50,total:3}]
  const {plan}=generateSession(s,c)
  assert.equal(plan.ids[0],225)
  assert.deepEqual(plan.targetsById[225],{sets:1,reps:7})
  const active=begin(c.work,plan,()=>false,now)
  assert.equal(active.run.q[0].kg,15)
  assert.equal(transition(active,'complete',now,{kg:15,reps:7}).run.until,105)
  const rested=generateSession(s,{...c,work:empty()}).plan
  assert.equal(generateSession(s,{...c,work:empty(),tired:[2]}).plan.targetsById[225].sets,rested.targetsById[225].sets-1)
})
test('Studio changes one date, validates settings on restore and swaps without duplicate or stale targets',()=>{
  const c=profile(),s={...settings(c,6),excluded:[32]}
  const {plan}=generateSession(s,c)
  for(const phase of ['before','after']){
    const off=withPhase(plan,phase,false,c.policy)
    assert.deepEqual(off[phase],[])
    assert(withPhase(off,phase,true,c.policy)[phase].length)
  }
  const id=replacements(plan,'ids',0,s,c.policy)[0]
  assert(id)
  const changed=replaceExercise(plan,'ids',0,id,s,c)
  assert.equal(changed.ids[0],id)
  assert(!changed.targetsById[plan.ids[0]])
  assert.equal(replaceExercise(plan,'ids',0,424,s,c),plan)
  const other='2026-12-30'
  const first=updatePlan(c.work,other,plan)
  const w=JSON.parse(JSON.stringify(updatePlan(first,today,changed)))
  const keys=new Set(c.policy.byId.keys())
  validateWork(w,keys)
  assert.deepEqual(w.history,first.history)
  assert.deepEqual(w.plans[other],JSON.parse(JSON.stringify(first.plans[other])))
  assert.deepEqual(initialSettings(w.plans[today],c.policy,c.prefs),s)
  assert.equal(first.plans[today],undefined)
  w.plans[today].creator.groups=[99]
  assert.throws(()=>validateWork(w,keys))
})
