import test from 'node:test'
import assert from 'node:assert/strict'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import media from '../src/maleMedia.json' with {type:'json'}
import coaching from '../src/coaching.json' with {type:'json'}
import {activation} from '../src/activation.ts'
import {englishGuide} from '../src/englishGuide.ts'
import {equipmentPolicy} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {empty} from '../src/migration.ts'
import {begin} from '../src/session.ts'
import {pattern} from '../src/coach.ts'
import {rule,swapAction} from '../src/coaching.ts'
import {initialSettings,choicesFor,generateSession,replacements,exerciseSeconds} from '../src/studio.ts'

// ID, kit, Studio target, pattern, minimum level, per side, primary and secondary catalog muscle indices.
const reviewed=[
  [29011,[5,10],6,"splitSquat",2,true,[6,8],[7,3]],
  [29094,[17,63],6,"splitSquat",1,true,[6,8],[7,3]],
  ["planfit:dumbbell-split-squat",[0],6,"splitSquat",1,true,[6,8],[7,3]],
  ["planfit:smith-machine-split-squat",[17],6,"splitSquat",1,true,[6,8],[7,3]],
  ["planfit:smith-machine-bulgarian-split-squat",[17,6],6,"splitSquat",2,true,[6,8],[7,3]],
  ["planfit:dumbbell-walking-lunge",[0],6,"lunge",1,true,[6,8],[7,3]],
  ["planfit:smith-machine-lunge",[17],6,"lunge",1,true,[6,8],[7,3]],
  ["planfit:dumbbell-hip-thrust",[0,6],8,"bridge",1,false,[8],[7,3]],
  ["planfit:smith-machine-hip-thrust",[17,6],8,"bridge",1,false,[8],[7,3]],
  ["planfit:kettlebell-deadlift",[1],7,"hinge",0,false,[7,8],[6,16,10]],
  ["planfit:cable-romanian-deadlift",[16],7,"hinge",1,false,[7,8],[16,10]],
  ["planfit:good-morning",[5,10],7,"hinge",2,false,[7,8],[16,3]],
  ["planfit:standing-leg-curl",[52],7,"curl",0,true,[7],[9]],
  ["planfit:one-leg-extension",[37],6,"extension",0,true,[6],[]],
  ["planfit:one-leg-press-4195",[32],6,"legPress",1,true,[6,8],[7]],
  [29046,[0,7],4,"row",1,true,[14,4],[5,1,10]],
  [29004,[5,7],4,"row",1,false,[4,14],[5,1]],
  [29100,[46],4,"row",1,false,[14,4],[5,10]],
  ["planfit:wide-grip-pull-up",[13],4,"pull",2,false,[14],[4,5,10]],
  ["planfit:close-grip-chin-up",[13],4,"pull",2,false,[14,5],[4,10]],
  [29048,[0],1,"press",2,false,[1],[2,3]],
  [29079,[29],1,"press",0,false,[1],[2]],
  [29081,[29],1,"press",0,false,[1],[2]],
  [29060,[0,7],1,"front",1,false,[1],[0,15]],
  ["planfit:plate-front-raise",[2],1,"front",1,false,[1],[0,15]],
  [29049,[0],5,"arm",1,false,[5,10],[]],
  [29090,[0,11],5,"arm",1,false,[10,5],[]],
  [29085,[3,11],5,"arm",1,false,[10,5],[]],
  [29088,[16,6],5,"arm",1,false,[5],[10]],
  [29012,[5,10],10,"wristFlexion",1,false,[10],[]],
  [29053,[3],10,"wristFlexion",1,false,[10],[]],
  [29054,[3,6],10,"wristFlexion",0,false,[10],[]],
  ["planfit:barbell-reverse-curl",[5],5,"arm",1,false,[10],[5]],
  ["planfit:ez-bar-reverse-curl",[3],5,"arm",1,false,[10],[5]],
  [29098,[18],3,"rollout",2,false,[3],[14,1,8]],
  ["planfit:russian-twist",[],3,"twist",1,true,[3],[]],
  ["planfit:reverse-plank",[],3,"hold",1,false,[3,8],[7,1,2]]]
const withheld=[
  'dumbbell-step-up','barbell-walking-lunge','pistol-squat',29006,'one-leg-hip-thrust','hip-thrust',
  'trap-bar-deadlift','nordic-curl',29077,'single-leg-seated-leg-curl',29043,29082,29080,29106,
  'close-grip-pull-up',29086,29056,29104
].map(id=>typeof id==='number'?id:'planfit:'+id)
const manual=['planfit:good-morning',29098]
const today='2026-12-28'
function profile(level=2,returning=false){
  const a={gear:Array.from({length:77},(_,i)=>String(i)),level:[String(level)],home:['0'],goal:['1'],min:['50'],hold:['0'],days:['0'],status:[returning?'2':'0']}
  const policy=equipmentPolicy(rows,groups,a)
  return {policy,prefs:preparePlan(policy.expanded,a).prefs,work:empty(),today,date:today,tired:[]}
}
test('Batches 10–20 retain 55 distinct male sources, reviewed guides and the archive boundary',()=>{
  const ids=[...reviewed.map(([id])=>id),...withheld],sources=new Set()
  for(const id of ids){
    const x=rows.find(row=>row.id===id)
    const source=media.find(m=>'m28-'+m.sha256.slice(0,16)===x.hd)
    assert(source,String(id))
    sources.add(source.sha256)
    assert.equal(!!x.archived,withheld.includes(id),String(id))
    if(x.archived)continue
    assert([source.sha256,coaching.find(t=>t.id===id)?.previewHash].includes(x.stream.hash))
    assert.equal(x.steps.length,3)
    assert.deepEqual(englishGuide(x),x.englishSteps)
    assert.equal(x.englishSteps.length,3)
    assert(x.steps.every(s=>/[آ-ی]/.test(s))&&x.englishSteps.every(s=>/[a-z]/i.test(s)))
    assert(swapAction(id),String(id))
  }
  assert.equal(sources.size,55)
})
test('Anatomy, timers and unilateral set durations follow the demonstrations',()=>{
  const p=profile().policy
  for(const [id,kit,g,kind,level,side,primary,secondary] of reviewed){
    const row=p.byId.get(id)
    const muscles=['chest','shoulders','triceps','abdominals','middle back','biceps','quadriceps','hamstrings','glutes','calves','forearms','neck','adductors','abductors','lats','traps','lower back']
    assert.deepEqual(row.primary,primary.map(i=>muscles[i]))
    assert.deepEqual(row.secondary,secondary.map(i=>muscles[i]))
    // Lats, traps and lower back share the existing back region on the body map.
    const regions=indices=>[...new Set(indices.map(i=>i>=14?4:i))]
    const main=regions(primary)
    assert.deepEqual(activation(row),{primary:main,secondary:regions(secondary).filter(i=>!main.includes(i)),estimated:false},String(id))
    assert.deepEqual(row.kit,kit)
    assert.equal(pattern(id,g,p),kind)
    assert.equal(rule(id).level,level)
    const plan={ids:[id],before:[],after:[],sets:1,reps:8,rest:0}
    const step=begin(empty(),plan,()=>false,Date.now()).run.q[0]
    assert.equal(!!step.eachSide,side,String(id))
    const hold=id==='planfit:reverse-plank'
    assert.equal(step.time,hold?20:0)
    assert.equal(exerciseSeconds(id,plan,p),hold?20:side?64:32)
  }
})
test('Levels, returning profiles, home setups and unavailable items constrain the reviewed choices',()=>{
  for(const c of [profile(0),profile(1),profile(2),profile(2,true)]){
    const p=c.policy
    for(const [id,kit,g,,level] of reviewed){
      const s={...initialSettings(undefined,p,c.prefs),full:false,groups:[g]}
      const ok=!manual.includes(id)&&level<=(c.prefs.returning?0:s.level)
      assert.equal(choicesFor(g,s,p).includes(id),ok,String(id))
      assert.equal(choicesFor(g,{...s,home:true},p).includes(id),ok&&kit.every(k=>k<6||k===52||k===63),String(id))
      for(const k of kit)assert(!choicesFor(g,{...s,excluded:[k]},p).includes(id))
    }
  }
})
test('Swaps preserve foot elevation, grip and support',()=>{
  const c=profile(),p=c.policy
  for(const [id,g,peer,blocked] of [
    [29094,6,29036,29011],[29011,6,'planfit:dumbbell-split-squat',29094],
    [29090,5,29085,'planfit:ez-bar-reverse-curl'],[29060,1,'planfit:plate-front-raise',29079],
    [29079,1,undefined,29081],['planfit:dumbbell-hip-thrust',8,'planfit:smith-machine-hip-thrust',702]
  ]){
    const s={...initialSettings(undefined,p,c.prefs),full:false,groups:[g]}
    const plan={...generateSession(s,c).plan,ids:[id],before:[],after:[]}
    const options=replacements(plan,'ids',0,s,p,c)
    if(peer)assert(options.includes(peer),JSON.stringify({id,options}))
    assert(!options.includes(blocked))
  }
})

test('Repeated reverse preacher curls rotate within the available grip and keep saved selections',()=>{
  const c=profile()
  const p=c.policy
  const allowed=new Set([29090,29085])
  // Isolate the two preacher options so unrelated curls cannot mask the ranking.
  const reason=p.reason
  p.reason=id=>allowed.has(id)?reason(id):'Excluded by fixture'
  const s={...initialSettings(undefined,p,c.prefs),full:false,groups:[5],warm:false,cool:false}
  const first=generateSession(s,c).plan
  const id=first.ids[0]
  assert(allowed.has(id))
  c.work.history=['2026-12-18','2026-12-20'].map(date=>({date,done:true,sec:120,total:1,log:[{id,j:1,time:0,kg:4,reps:12,rir:2}]}))
  const next=generateSession(s,c).plan.ids[0]
  assert(allowed.has(next)&&next!==id)
  assert.equal(generateSession(s,c,first).plan.ids[0],id)
  assert.equal(generateSession(s,{...c,prefs:{...c.prefs,likes:[id]}}).plan.ids[0],id)
  assert.equal(generateSession({...s,excluded:[next===29090?0:3]},c).plan.ids[0],id)
})
