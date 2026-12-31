import {alternatives} from '../src/catalog.ts'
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
    assert.deepEqual(activeGear(s,p),gear.filter(n=>n===5&&gear.includes(6)||n===6))
    assert.equal(choicesFor(8,s,p).includes(29058),gear.includes(6))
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
      assert(estimate(plan,p)<=minutes)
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
  assert.equal(active.run.q[0].kg,0) // incomplete session is visible but never a load recommendation
  const complete={...c.work,history:[c.work.history[0],{...c.work.history[1],done:true,total:1,log:[{...log[0],rir:2}]}]}
  assert.equal(begin(complete,plan,()=>false,now).run.q[0].kg,15)
  assert.equal(transition(active,'complete',now,{kg:15,reps:7}).run,null) // no accessories after recent loading
  const rested=generateSession(s,{...c,work:empty()}).plan
  const multi=begin(empty(),rested,()=>false,now)
  assert.equal(transition(multi,'complete',now,{kg:15,reps:7}).run.until,105)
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

test('Smart Coach leg day is independent of tap order and retains calf coverage without a step',()=>{
  const c=profile([0,26,32,49],{goal:['0']})
  const s={...settings(c,6),minutes:60,rest:90,groups:[6,7,12,8,9]}
  const {plan,missing}=generateSession(s,c)
  assert.deepEqual(missing,[])
  assert.deepEqual(plan.ids,generateSession({...s,groups:s.groups.toReversed()},c).plan.ids)
  assert.deepEqual(plan.ids,[424,'planfit:dumbbell-romanian-deadlift','planfit:dumbbell-backward-lunge',305,'planfit:standing-hip-abduction','planfit:back-extension','hamset:floor-calf'])
  assert.deepEqual([plan.before.length,plan.after.length],[5,4])
  assert(!plan.before.some(id=>c.policy.byId.get(id).name.toLowerCase().includes('shoulder')))
  assert.equal(estimate(plan,c.policy),58)
  assert.deepEqual(equipmentFor(plan,c.policy),[32,0,49])
  assert.equal(plan.targetsById['hamset:floor-calf'].reps,18)
  assert.equal(replacements(plan,'ids',1,s,c.policy,c)[0],'planfit:dumbbell-stiff-leg-deadlift')
  assert(!activeGear(s,c.policy).includes(26))
  assert(activeGear(s,profile([26,5]).policy).includes(26))
  assert(generateSession(s,profile([0,26,32,49,63])).plan.ids.includes(772))
  const w=begin(updatePlan(empty(),today,plan),plan,()=>false,now)
  validateWork(JSON.parse(JSON.stringify(w)),new Set(c.policy.byId.keys()))
  assert(w.run.q.some(x=>x.id==='planfit:dumbbell-backward-lunge'&&x.eachSide))
})
test('Coach counts recent work including partial sets, limits additional volume and releases the cap after seven days',()=>{
  const c=profile([0,32],{like:['424']})
  const s=settings(c,6)
  const log=Array.from({length:8},(_,i)=>({id:424,j:i+1,time:0,kg:35,reps:10}))
  c.work.history=[{date:'2026-12-24',done:false,total:9,sec:600,log}]
  const a=generateSession(s,c).plan
  assert.deepEqual(a.ids,[424])
  assert.equal(a.targetsById[424].sets,2)
  c.work.history[0].date='2026-12-21'
  assert.equal(generateSession(s,c).plan.targetsById[424].sets,3)
})
import {diagram} from '../src/motion.ts'
import {pattern} from '../src/coach.ts'
test('Each Studio target offers motion for exercise and accessory selections',()=>{
  const c=profile(),p=c.policy
  for(let i=0;i<13;i++){
    const s=settings(c,i),plan=generateSession(s,c).plan
    const extras=['before','after'].flatMap(h=>[...plan[h],...plan[h].flatMap((_,j)=>replacements(plan,h,j,s,p))])
    for(const id of [...choicesFor(i,s,p),...extras]){
      const x=p.byId.get(id)
      assert(x.hd||diagram(x)||id==='hamset:floor-calf',String(id))
    }
  }
})
test('Mixed sessions track total time and isolated groups stop at distinct patterns',()=>{
  const c=profile(),p=c.policy
  for(const groups of [undefined,[0,1,2,3,4,5],[6,7,8,9,12]]){
    for(const minutes of [10,15,20,30,40,50,60]){
      const s={...settings(c),...(groups?{full:false,groups}:{}),minutes,rest:90}
      const {plan}=generateSession(s,c)
      assert(estimate(plan,p)<=minutes)
      if(!groups?.includes(6))assert(estimate(plan,p)>=minutes-3)
      assert.equal(plan.rest,90)
    }
  }
  for(const [g,kinds] of [[0,['press','fly']],[1,['press','lateral']],[3,['core','hold']],[4,['row','pull']],[5,['arm','hammer']]]){
    const {plan}=generateSession({...settings(c,g),minutes:60},c)
    assert.deepEqual(plan.ids.map(id=>pattern(id,g,p)),kinds)
    assert(estimate(plan,p)<60)
  }
})
import {minutesOptions} from '../src/durations.ts'
import {patterns} from '../src/patterns.ts'
import {englishGuide} from '../src/englishGuide.ts'
import {first,last,placeMill} from '../src/extras.ts'
test('Extended motion keys and English guides resolve against the catalog',()=>{
  const keys=Object.keys(patterns)
  assert.equal(keys.length,432)
  assert(keys.every(slug=>catalog.some(x=>x.id==='planfit:'+slug&&(diagram(x)||x.hd))))
  for(const x of catalog){
    assert(x.hd||diagram(x)||x.id==='hamset:floor-calf')
    const guide=englishGuide(x)
    assert(guide.length&&!/[\u0600-\u06ff]/.test(guide.join(' ')))
  }
})
test('Each duration supports treadmill placement without duplicate intervals or loss on restore',()=>{
  assert.deepEqual(minutesOptions,[20,50,70,90])
  const c=profile(),p=c.policy
  for(const minutes of minutesOptions)for(const position of ['first','last']){
    const s={...settings(c),minutes,rest:75}
    const previous=placeMill({...generateSession(s,c).plan,treadmillMinutes:5},position)
    const {plan}=generateSession(s,c,previous)
    assert.equal(plan.treadmillMinutes,5)
    assert(estimate(plan,p)<=minutes)
    assert.deepEqual([...plan.before,...plan.after].filter(k=>k===first||k===last),[position==='first'?first:last])
    const work=updatePlan(c.work,today,plan)
    validateWork(JSON.parse(JSON.stringify(work)),new Set(p.byId.keys()))
  }
})

test('Phase 4 reviewed movements respect equipment, venue, difficulty and substitution targets',()=>{
  const face='planfit:face-pull',knee='planfit:haining-knee-raise'
  const c=profile([13,14,15,16,28,63,74]),p=c.policy
  for(const [id,g,kit] of [[face,1,[15,74]],[29026,6,[16,63]],[knee,3,[13]]]){
    const s=settings(c,g)
    assert(choicesFor(g,s,p).includes(id))
    for(const n of kit)assert(!choicesFor(g,{...s,excluded:[n]},p).includes(id))
    assert(!choicesFor(g,{...s,level:0},p).includes(id))
    assert(!choicesFor(g,{...s,home:true},p).includes(id))
    assert(!choicesFor(g,s,profile(kit,{status:['2']}).policy).includes(id))
  }
  const s=settings(c,1)
  const plan={...generateSession(s,c).plan,ids:[face],before:[],after:[]}
  const swaps=replacements(plan,'ids',0,s,p,c)
  assert(swaps.includes('planfit:reverse-cable-fly')&&swaps.includes('planfit:pec-deck-rear-delt'))
  assert(swaps.every(k=>pattern(k,1,p)==='rear'))
  assert(!choicesFor(6,{...settings(c,6),level:2},profile([16,63],{avoid:[String(29026)]}).policy).includes(29026))
})
test('Repeated shrug sessions favor an equivalent option without overriding a saved session',()=>{
  const c=profile([0,5]),s=settings(c,11)
  const original=generateSession(s,c).plan
  const id=original.ids[0]
  c.work.history=['2026-12-18','2026-12-20'].map(date=>({date,done:true,total:1,sec:60,log:[{id,j:1,time:0,kg:8,reps:12}]}))
  const rotated=generateSession(s,c).plan.ids[0]
  assert.notEqual(rotated,id)
  assert.equal(pattern(rotated,11,c.policy),'shrug')
  assert.equal(generateSession(s,c,original).plan.ids[0],id)
})

test('Reviewed variants require their exact kit and level across venue changes',()=>{
  const c=profile(),p=c.policy
  for(const [id,g,kit,min,home] of [[29029,5,[3],0,true],[29057,9,[34],1,false],[29063,1,[0,7],1,false]]){
    const s=settings(c,g)
    assert.deepEqual(needs(id,p),kit)
    for(const level of [0,1,2]){
      assert.equal(choicesFor(g,{...s,level},p).includes(id),level>=min,String(id))
      assert.equal(choicesFor(g,{...s,level,home:true},p).includes(id),home&&level>=min,String(id))
    }
    for(const n of kit)assert(!choicesFor(g,{...s,excluded:[n]},p).includes(id))
  }
  for(const gear of [[],[0],[7],[50]])assert(!choicesFor(1,settings(c,1),profile(gear).policy).includes(29063))
})
test('Shoulder swaps keep the movement direction in Studio and the library',()=>{
  const c=profile(),p=c.policy,s=settings(c,1)
  const plan={...generateSession(s,c).plan,ids:[29063],before:[],after:[]}
  assert.equal(pattern(29039,1,p),'yRaise')
  assert.equal(pattern('planfit:dumbbell-front-raise',1,p),'front')
  for(const ids of [replacements(plan,'ids',0,s,p,c),alternatives(catalog,p.byId.get(29063)).map(x=>x.id)]){
    assert(ids.length)
    assert(ids.every(id=>pattern(id,1,p)==='lateral'))
  }
})
