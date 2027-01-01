// Compare identical settings at cold start, after two repeats and after a partial session.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import {equipmentPolicy} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {empty} from '../src/migration.ts'
import {initialSettings,choicesFor,generateSession,names,estimate} from '../src/studio.ts'
import {equipmentNames} from '../src/questionnaire.ts'
import {availableAt} from '../src/review.ts'

const source=readFileSync(new URL('../src/Equipment.tsx',import.meta.url),'utf8')
const preset=JSON.parse(source.match(/gymPreset=(\[.*?\])/)[1]).map(String)
const today='2026-12-28'
let sessions=0
for(const [gym,gear] of Object.entries({preset,full:equipmentNames.map((_,i)=>String(i))})){
  const seen=new Set(),afterHistory=new Set()
  let changed=0,reduced=0
  for(const level of [0,1,2]){
    const a={gear,level:[String(level)],goal:['1'],home:['0'],min:['50'],hold:['0'],days:['0','2','4']}
    const policy=equipmentPolicy(rows,groups,a)
    const {prefs}=preparePlan(policy.expanded,a)
    const options=new Set()
    for(let g=0;g<names.length;g++){
      const base={...initialSettings(undefined,policy,prefs),groups:[g],full:false,warm:true,cool:true}
      const candidates=choicesFor(g,base,policy)
      for(const id of candidates)options.add(id)
      for(let goal=0;goal<5;goal++)for(const minutes of [20,50,70,90]){
        const {plan}=generateSession({...base,minutes},{policy,prefs:{...prefs,goal,min:minutes},
          work:empty(),date:today,today,tired:[]})
        assert(plan?.ids.length&&estimate(plan,policy)<=minutes,JSON.stringify({gym,level,g,goal,minutes}))
        assert.equal(new Set(plan.ids).size,plan.ids.length)
        for(const id of [...plan.before,...plan.ids,...plan.after]){
          assert(availableAt(id,false)&&!policy.reason(id),String(id))
        }
        for(const id of plan.ids){assert(candidates.includes(id));seen.add(id)}
        const work=empty()
        work.history=['2026-12-18','2026-12-20'].map(date=>({
          date,done:true,total:plan.ids.length,sec:minutes*60,
          log:plan.ids.map(id=>({id,j:1,time:0,kg:0,reps:12}))
        }))
        const next=generateSession({...base,minutes},{policy,prefs:{...prefs,goal,min:minutes},
          work,date:today,today,tired:[]}).plan
        assert(next?.ids.length&&estimate(next,policy)<=minutes)
        assert.equal(new Set(next.ids).size,next.ids.length)
        for(const id of next.ids){assert(candidates.includes(id));afterHistory.add(id)}
        if(next.ids.some(id=>!plan.ids.includes(id)))changed++
        // A recent partial session counts toward fatigue but cannot authorize progression.
        const first=plan.ids[0]
        work.history.push({date:'2026-12-27',done:false,total:3,sec:45,
          log:[{id:first,j:1,time:0,actual:0,kg:5,reps:5,rir:0}]})
        const partial=generateSession({...base,minutes},{policy,prefs:{...prefs,goal,min:minutes},
          work,date:today,today,tired:[]}).plan
        assert(partial?.ids.length&&estimate(partial,policy)<=minutes)
        assert.equal(new Set(partial.ids).size,partial.ids.length)
        assert(partial.ids.every(id=>candidates.includes(id)))
        if(partial.ids.includes(first)){
          assert.equal(partial.targetsById[first].sets,1)
          assert(partial.targetsById[first].reps<=5)
        }
        const sets=p=>p.ids.reduce((sum,id)=>sum+p.targetsById[id].sets,0)
        if(sets(partial)<sets(plan))reduced++
        sessions++
      }
    }
    console.log(gym,level,options.size,'eligible')
  }
  console.log(gym,reduced,'sessions with fewer sets after recent partial work')
  console.log(gym,afterHistory.size,'distinct after two repeats,',changed,'sessions with a new movement')
  console.log(gym,seen.size,'distinct main exercises selected')
}
assert.equal(sessions,1560)
console.log(sessions,'sessions passed')

// Floor-only and home equipment options cannot be measured in the gym matrix.
const bridge='planfit:hip-bridge',bike='planfit:bicycle-crunch',row='planfit:one-arm-kettlebell-row'
const hands='planfit:incline-push-up',feet='planfit:decline-push-up',wide='planfit:wide-push-up',diamond='planfit:diamond-push-up'
const homeHits=new Map([bridge,bike,row,hands,wide,diamond].map(id=>[id,0]))
const repeatedHits=new Map(homeHits)
let homeSessions=0
for(const gear of [[],['1'],['54'],['63']])for(const level of [0,1,2]){
  const a={gear,level:[String(level)],goal:['1'],home:['1'],min:['50'],hold:['0'],days:['0','2','4']}
  const policy=equipmentPolicy(rows,groups,a),{prefs}=preparePlan(policy.expanded,a)
  for(const g of [0,2,3,4,8])for(let goal=0;goal<5;goal++)for(const minutes of [20,50,70,90]){
    const s={...initialSettings(undefined,policy,prefs),groups:[g],full:false,minutes}
    const options=choicesFor(g,s,policy)
    assert(!options.includes(feet))
    assert.equal(options.includes(hands),g===0&&gear.includes('63'))
    assert.equal(options.includes(wide),g===0&&level>0)
    assert.equal(options.includes(diamond),g===2&&level>0)
    assert.equal(options.includes(bridge),g===8)
    assert.equal(options.includes(bike),g===3&&level>0)
    assert.equal(options.includes(row),g===4&&level>0&&gear.includes('1'))
    const {plan}=generateSession(s,{policy,prefs:{...prefs,goal,min:minutes},work:empty(),date:today,today,tired:[]})
    assert(plan?.ids.length&&estimate(plan,policy)<=minutes)
    for(const id of plan.ids){
      assert(options.includes(id)&&!policy.reason(id))
      if(homeHits.has(id))homeHits.set(id,homeHits.get(id)+1)
    }
    const work=empty()
    work.history=['2026-12-18','2026-12-20'].map(date=>({
      date,done:true,total:plan.ids.length,sec:minutes*60,
      log:plan.ids.map(id=>({id,j:1,time:0,actual:0,kg:0,reps:12,rir:2}))
    }))
    const next=generateSession(s,{policy,prefs:{...prefs,goal,min:minutes},work,date:today,today,tired:[]}).plan
    assert(next?.ids.length&&estimate(next,policy)<=minutes)
    assert(next.ids.every(id=>options.includes(id)))
    for(const id of next.ids)if(repeatedHits.has(id))repeatedHits.set(id,repeatedHits.get(id)+1)
    homeSessions++
  }
}
assert.equal(homeSessions,1200)
assert(repeatedHits.get(bike)>0)
assert(homeHits.get(hands)>0&&homeHits.get(diamond)>0)
assert(repeatedHits.get(wide)>homeHits.get(wide))
console.log('Home after two repeats',Object.fromEntries(repeatedHits))
console.log(homeSessions,'home sessions passed',Object.fromEntries(homeHits))

// Isolate home equipment gaps without requiring a plan when the requested target has no option.
const tracked=new Map(['standing-leg-curl','kettlebell-deadlift','dumbbell-split-squat','dumbbell-walking-lunge',
  'plate-front-raise','russian-twist','reverse-plank'].map(slug=>['planfit:'+slug,[0,0]]))
let trials=0,unavailable=0
for(const gear of [['52'],['1'],['0'],['2'],[]])for(const level of [0,1,2]){
  const answers={gear,level:[String(level)],goal:['1'],home:['1'],min:['50'],hold:['0'],days:['0','2','4']}
  const policy=equipmentPolicy(rows,groups,answers),{prefs}=preparePlan(policy.expanded,answers)
  for(const g of [1,3,6,7])for(const minutes of [20,50,90]){
    const s={...initialSettings(undefined,policy,prefs),groups:[g],full:false,minutes}
    const candidates=choicesFor(g,s,policy)
    assert.equal(candidates.includes('planfit:standing-leg-curl'),g===7&&gear.includes('52'))
    assert.equal(candidates.includes('planfit:kettlebell-deadlift'),g===7&&gear.includes('1'))
    assert.equal(candidates.includes('planfit:dumbbell-split-squat'),g===6&&level>0&&gear.includes('0'))
    assert.equal(candidates.includes('planfit:plate-front-raise'),g===1&&level>0&&gear.includes('2'))
    assert.equal(candidates.includes('planfit:reverse-plank'),g===3&&level>0)
    const work=empty()
    for(const pass of [0,1]){
      const result=generateSession(s,{policy,prefs:{...prefs,min:minutes},work,date:today,today,tired:[]})
      const {plan}=result
      if(!candidates.length){
        assert(!plan&&result.missing.includes(g))
        unavailable++
        break
      }
      assert(plan?.ids.length&&estimate(plan,policy)<=minutes)
      for(const id of plan.ids){
        assert(candidates.includes(id)&&!policy.reason(id))
        if(tracked.has(id))tracked.get(id)[pass]++
      }
      trials++
      if(!pass)work.history=['2026-12-18','2026-12-20'].map(date=>({
        date,done:true,total:plan.ids.length,sec:minutes*60,
        log:plan.ids.map(id=>id==='planfit:reverse-plank'?{id,j:1,time:20,actual:20}:{id,j:1,time:0,kg:0,reps:10,rir:2})
      }))
    }
  }
}
assert.equal(trials+2*unavailable,360)
console.log(unavailable,'home cases without compatible equipment')
console.log(trials,'additional home sessions (initial, repeated)',Object.fromEntries(tracked))
