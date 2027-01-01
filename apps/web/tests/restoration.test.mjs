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
import {rule,swapAction,emphasis} from '../src/coaching.ts'
import {initialSettings,choicesFor,generateSession,replacements,exerciseSeconds} from '../src/studio.ts'

// ID, kit, Studio target, pattern, minimum level, per side, primary and secondary catalog muscle indices.
const reviewed=[
  [227,[0],5,"arm",0,false,[5],[10]],
  [646,[0,77],5,"arm",0,false,[5],[10]],
  ["planfit:dumbbell-seated-hammer-curl",[0,77],5,"hammer",0,false,[5,10],[]],
  ["planfit:barbell-pullover",[5,6],0,"pullover",1,false,[0,14],[2,3]],
  [29051,[3,6],4,"pullover",1,false,[14,0],[2,3]],
  ["planfit:pullover-machine-back-target",[78],4,"pullover",0,false,[14],[0,2]],
  [29014,[48],4,"row",1,false,[14,4],[5,16]],
  ["planfit:dips",[12],0,"press",1,false,[0,2],[1]],
  ["planfit:jm-press",[5,6,10],2,"triceps",2,false,[2],[0,1]],
  [29096,[17,6],2,"triceps",2,false,[2],[0,1]],
  ["planfit:bench-dips",[6],2,"press",1,false,[2],[0,1]],
  ["planfit:cabel-y-raise",[14],1,"yRaise",1,false,[1,15],[4]],
  [29031,[14,66,7],1,"yRaise",1,false,[1,15],[4]],
  [29035,[0],1,"rear",1,false,[1,4],[5,15]],
  [29040,[0,6],1,"rotation",1,true,[1],[0]],
  ["planfit:barbell-upright-row",[5],1,"uprightRow",1,false,[1,15],[5,10]],
  ["planfit:cable-upright-row",[16],1,"uprightRow",1,false,[1,15],[5,10]],
  ["planfit:dumbbell-upright-row",[0],1,"uprightRow",1,false,[1,15],[5,10]],
  [29075,[1],1,"uprightRow",1,false,[1,15],[5,10]],
  [29102,[17],1,"uprightRow",1,false,[1,15],[5,10]],
  [29001,[5,10],11,"shrug",1,false,[15],[10]],
  [29093,[17],11,"shrug",1,false,[15],[10]],
  ["planfit:belt-squat",[79],6,"squat",1,false,[6,8],[7,12]],
  ["planfit:leg-raise",[],3,"legRaise",1,false,[3],[6]],
  [704,[],3,"core",1,false,[3],[6]],
  ["planfit:barbell-clean-and-press",[5,75,76],1,"power",2,false,[6,8,1],[7,15,2]],
  [29097,[5,75,76],6,"power",2,false,[6,8],[7,15,1]],
  ["planfit:ski-erg",[80],4,"cardio",1,false,[14,3],[2,8]],
  ["planfit:assault-bike",[81],6,"cardio",0,false,[6,8],[7,0,4]],
  ["planfit:elliptical-machine",[82],6,"cardio",0,false,[6,8],[7,9]],
  ["planfit:stationary-bike",[83],6,"cardio",0,false,[6,8],[7,9]],
  ["planfit:rowing-machine",[84],4,"cardio",1,false,[6,8,4],[7,14,5]],
  ["planfit:step-machine",[85],6,"cardio",0,false,[6,8],[9,7]],
  ["planfit:decline-bench-press",[5,8,10],0,"press",2,false,[0],[2,1]],
  ["planfit:decline-smith-machine-bench-press",[17,8],0,"press",1,false,[0],[2,1]],
  ["planfit:incline-cable-bench-press",[14,7],0,"press",1,false,[0],[1,2]],
  ["planfit:decline-dumbbell-fly",[0,8],0,"fly",1,false,[0],[1]],
  ["planfit:hammer-decline-chest-press",[24],0,"press",1,false,[0],[2,1]],
  [29007,[5,6,10],0,"press",2,false,[0],[2,1,3]],
  [29042,[0,6],0,"press",2,false,[0],[2,1,3]],
  [719,[17,6],2,"press",1,false,[2],[0,1]],
  ["planfit:close-grip-incline-bench-press",[5,7,10],2,"press",2,false,[2],[0,1]],
  [29059,[17,7],2,"press",1,false,[2],[0,1]],
  ["planfit:barbell-tricep-extension",[5,6],2,"triceps",2,false,[2],[1]],
  ["planfit:one-arm-dumbbell-kickback",[0,6],2,"triceps",0,true,[2],[1]],
  ["planfit:one-arm-cable-kickback",[16],2,"triceps",1,true,[2],[1]],
  ["planfit:lying-barbell-tricep-extension",[5,6],2,"triceps",1,false,[2],[1]],
  ["planfit:overhead-cable-tricep-extension-i",[16,74],2,"triceps",1,false,[2],[1]],
  ["planfit:overhead-cable-tricep-extension-ii",[15,74],2,"triceps",1,false,[2],[1]],
  ["planfit:overhead-tricep-extension-machine",[31],2,"triceps",0,false,[2],[1]],
  [29027,[16],2,"triceps",1,false,[2],[1]],
  ["planfit:concentration-curl",[0,6],5,"arm",0,true,[5],[10]],
  ["planfit:cable-hammer-curl",[16,74],5,"hammer",0,false,[5,10],[]],
  ["planfit:ezbar-preacher-curl",[3,11],5,"arm",0,false,[5],[10]],
  ["planfit:incline-dumbbell-curl",[0,7],5,"arm",1,true,[5],[10]],
  ["planfit:cable-reverse-curl",[16],5,"arm",1,false,[10],[5]],
  ["planfit:barbell-drag-curl",[5],5,"arm",1,false,[5],[10]],
  ["planfit:one-arm-dumbbell-preacher-curl",[0,11],5,"arm",0,true,[5],[10]],
  ["planfit:spider-dumbbell-curl",[0,7],5,"arm",1,false,[5],[10]],
  ["planfit:bayesian-curl",[14],5,"arm",1,false,[5],[10]],
  ["planfit:t-bar-row",[48],4,"row",1,false,[4,14],[5,1,16]],
  ["planfit:pendlay-row",[5,75,76],4,"row",2,false,[4,14],[5,1,16]],
  ["planfit:rack-pull",[5,10],12,"hinge",2,false,[16,8],[7,10,15]],
  ["planfit:smith-machine-bent-over-row",[17],4,"row",1,false,[4,14],[1,5,16]],
  ["planfit:one-arm-cable-lat-pulldown",[15,7],4,"pull",1,true,[14],[4,5,10]],
  ["planfit:neutral-grip-seated-cable-row",[46],4,"row",0,false,[4,14],[5,10]],
  ["planfit:close-grip-cable-lat-pulldown",[15,6],4,"pull",1,false,[14],[4,5,10]],
  ["planfit:neutral-grip-lat-pulldown",[47],4,"pull",0,false,[14],[4,5,10]],
  ["planfit:rope-arm-pulldown",[15,74],4,"straightPull",1,false,[14],[2,3,1]],
  ["planfit:hammer-strength-plate-loaded-iso-lateral-wide-pulldown",[69],4,"pull",1,false,[14],[4,5,10]],
  ["planfit:seated-overhead-press",[5,6,10],1,"press",2,false,[1],[2,3]],
  ["planfit:barbell-front-raise",[5],1,"front",1,false,[1],[0,15]],
  ["planfit:cable-front-raise",[16],1,"front",1,false,[1],[0,15]],
  ["planfit:cable-shoulder-press",[14],1,"press",1,false,[1],[2,3]],
  ["planfit:smith-machine-shrug",[17],11,"shrug",0,false,[15],[10]],
  ["planfit:landmine-press",[26,5],1,"press",1,false,[1,0],[2,3]],
  ["planfit:one-arm-landmine-press",[26,5],1,"press",1,true,[1,0],[2,3]],
  ["planfit:cable-external-rotation",[14],1,"rotation",1,true,[1],[4]],
  ["planfit:barbell-calf-raise",[5,10],9,"calf",2,false,[9],[]],
  ["planfit:barbell-stiff-leg-deadlift",[5],7,"hinge",2,false,[7,8],[16,10]],
  ["planfit:glute-ham-raise",[68],7,"curl",2,false,[7,8],[16,9]],
  ["planfit:zercher-squat",[5,10],6,"squat",2,false,[6,8],[3,16,5]],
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
const previouslyHeld=[
  29016,"barbell-wrist-curl",29101,"archer-pull-up","muscle-up","weighted-pull-up","weighted-dips",29103,"reverse-grip-bench-press",29034,"hammer-strength-plate-loaded-iso-lateral-shoulder-press","shoulder-press-machine","reverse-pec-deck-fly-back-target",29003,"behind-neck-press","squat-clean","assault-run",
  'dumbbell-step-up','barbell-walking-lunge','pistol-squat',29006,'one-leg-hip-thrust','hip-thrust',
  'trap-bar-deadlift','nordic-curl',29077,'single-leg-seated-leg-curl',29043,29082,29080,29106,
  'close-grip-pull-up',29086,29056,29104,
  29087,
  "hammer-strength-plate-loaded-iso-lateral-bench-press",
  "hammer-strength-plate-loaded-iso-lateral-incline-press",
  29105,
  29107,
  29066,
  "v-bar-cable-pushdown",
  "incline-dumbbell-hammer-curl",
  "underhand-barbell-row",
  "low-row-machine",
  "one-arm-seated-cable-row",
  "hammer-strength-plate-loaded-iso-front-lat-pulldown",
  "hammer-strength-plate-loaded-iso-high-row",
  "arnold-press",
  "smith-machine-overhead-press",
  29050,
  "pendulum-squat",
  "sissy-squat",
  "calf-raise-on-seated-leg-press-machine",
  "box-barbell-squat",
  "rear-kick-machine",
].map(id=>typeof id==='number'?id:'planfit:'+id)
const retired=["planfit:pistol-squat","planfit:muscle-up","planfit:nordic-curl","planfit:single-leg-seated-leg-curl","planfit:sissy-squat"]
const replaced=["planfit:barbell-wrist-curl","planfit:incline-dumbbell-hammer-curl",29050,"planfit:reverse-pec-deck-fly-back-target","planfit:shoulder-press-machine"]
const manual=["planfit:jm-press",29096,"planfit:barbell-clean-and-press","planfit:ski-erg","planfit:assault-bike","planfit:elliptical-machine","planfit:stationary-bike","planfit:rowing-machine","planfit:step-machine","planfit:glute-ham-raise","planfit:zercher-squat",'planfit:good-morning',29098]
const today='2026-12-28'
function profile(level=2,returning=false){
  const a={gear:Array.from({length:102},(_,i)=>String(i)),level:[String(level)],home:['0'],goal:['1'],min:['50'],hold:['0'],days:['0'],status:[returning?'2':'0']}
  const policy=equipmentPolicy(rows,groups,a)
  return {policy,prefs:preparePlan(policy.expanded,a).prefs,work:empty(),today,date:today,tired:[]}
}
test('Batches 10–44 retain 175 distinct male sources, reviewed guides and the archive boundary',()=>{
  const ids=[...reviewed.map(([id])=>id),...previouslyHeld],sources=new Set()
  for(const id of ids){
    const x=rows.find(row=>row.id===id)
    const source=media.find(m=>'m28-'+m.sha256.slice(0,16)===(x.originalHd??x.hd))
    assert(source,String(id))
    sources.add(source.sha256)
    assert.equal(!!x.archived,retired.includes(id)||replaced.includes(id)||['planfit:one-leg-hip-thrust','planfit:hip-thrust'].includes(id),String(id))
    if(x.archived)continue
    if(x.originalHd)assert(replaced.some(key=>rows.find(row=>row.id===key).hd===x.hd))
    else assert([source.sha256,coaching.find(t=>t.id===id)?.previewHash].includes(x.stream.hash))
    assert.equal(x.steps.length,3)
    assert.deepEqual(englishGuide(x),x.englishSteps)
    assert.equal(x.englishSteps.length,3)
    assert(x.steps.every(s=>/[آ-ی]/.test(s))&&x.englishSteps.every(s=>/[a-z]/i.test(s)))
    assert(swapAction(id),String(id))
  }
  assert.equal(sources.size,175)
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
    const duration=rule(id).seconds??0
    assert.equal(step.time,duration)
    assert.equal(exerciseSeconds(id,plan,p),duration||(side?64:32))
  }
})
test('Levels, returning profiles, home setups and unavailable items constrain the reviewed choices',()=>{
  for(const c of [profile(0),profile(1),profile(2),profile(2,true)]){
    const p=c.policy
    for(const [id,kit,g,,level] of reviewed){
      const s={...initialSettings(undefined,p,c.prefs),full:false,groups:[g]}
      const ok=!rule(id).optIn&&!manual.includes(id)&&level<=(c.prefs.returning?0:s.level)
      assert.equal(choicesFor(g,s,p).includes(id),ok&&!rows.find(x=>x.id===id).homeOnly,String(id))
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

test('Decline targets and press substitutions retain angle, grip and leg support',()=>{
  const c=profile(),p=c.policy
  for(const [id,g,allowed,blocked] of [
    ['planfit:decline-bench-press',0,201,'planfit:decline-dumbbell-fly'],
    [29007,0,29042,45],[719,2,174,29059],
    [29059,2,'planfit:close-grip-incline-bench-press',719],
    ['planfit:one-arm-dumbbell-kickback',2,'planfit:one-arm-cable-kickback',29027],
    ['planfit:rope-arm-pulldown',4,'planfit:arm-pulldown','planfit:neutral-grip-lat-pulldown']
  ]){
    const s={...initialSettings(undefined,p,c.prefs),full:false,groups:[g]}
    const plan={...generateSession(s,c).plan,ids:[id],before:[],after:[]}
    const swaps=replacements(plan,'ids',0,s,p,c)
    assert(swaps.includes(allowed)&&!swaps.includes(blocked),JSON.stringify({id,swaps}))
  }
  for(const id of [201,'planfit:decline-dumbbell-fly','planfit:decline-smith-machine-bench-press','planfit:hammer-decline-chest-press'])
    assert.equal(emphasis(id),'lowerChest')
  assert.equal(emphasis('planfit:incline-cable-bench-press'),'upperChest')
  assert.equal(p.muscles.get('planfit:rack-pull'),4)
  assert.equal(p.muscles.get('planfit:smith-machine-shrug'),4)
})

test('A low pulley, high pulley and rope are independent profile requirements',()=>{
  const low='planfit:overhead-cable-tricep-extension-i',high=low+'i'
  for(const gear of [[],[15],[16],[15,74],[16,74],[15,16,74]]){
    const c=profile()
    const p=equipmentPolicy(rows,groups,{gear:gear.map(String),level:['1'],home:['0'],hold:['0']})
    const s={...initialSettings(undefined,p,c.prefs),level:1,full:false,groups:[2]}
    const options=choicesFor(2,s,p)
    assert.equal(options.includes(low),gear.includes(16)&&gear.includes(74))
    assert.equal(options.includes(high),gear.includes(15)&&gear.includes(74))
    assert.equal(options.includes(29027),gear.includes(16))
  }
})

test('Review backlog counts original sources once even when an archived ID shares an active clip',()=>{
  const originals=new Set(media.map(x=>'m28-'+x.sha256.slice(0,16)))
  const active=new Set(rows.filter(x=>!x.archived&&originals.has(x.hd)).map(x=>x.hd))
  const holds=retired
  const pending=new Set(rows.map(x=>x.originalHd).filter(hd=>originals.has(hd)))
  for(const id of holds){
    const row=rows.find(x=>x.id===id)
    assert(row.archived&&originals.has(row.hd),String(id))
    if(!active.has(row.hd))pending.add(row.hd)
  }
  const candidates=[...originals].filter(hd=>!active.has(hd)&&!pending.has(hd))
  assert.equal(originals.size,338)
  assert.equal(active.size,329)
  assert.equal(pending.size,9)
  assert.equal(candidates.length,0)
  assert.equal(rows.filter(x=>x.originalHd).length,5)
})
