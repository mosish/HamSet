import assert from 'node:assert/strict'
import test from 'node:test'
import rows from '../src/catalog.generated.json' with {type:'json'}
import groups from '../src/groups.generated.json' with {type:'json'}
import review from '../src/review.json' with {type:'json'}
import {equipmentNames} from '../src/questionnaire.ts'
import {equipmentPolicy} from '../src/compatibility.ts'
import {preparePlan} from '../src/profileStore.ts'
import {empty} from '../src/migration.ts'
import {levelFor,emphasis,rule,sameAction} from '../src/coaching.ts'
import {alternatives} from '../src/catalog.ts'
import {readiness,recoveryGuard} from '../src/readiness.ts'
import {pattern,dynamicCore,families} from '../src/coach.ts'
import {begin} from '../src/session.ts'
import {hamstringHint,initialSettings,generateSession,choicesFor,estimate,exerciseSeconds,replacements} from '../src/studio.ts'

const active=rows.filter(x=>!x.archived)
const today='2026-12-28'
function profile(options={}){
  const a={gear:equipmentNames.map((_,i)=>String(i)),level:['1'],status:['1'],goal:['1'],min:['70'],home:['0'],days:['0'],hold:['0'],...options}
  const policy=equipmentPolicy(rows,groups,a)
  return {policy,prefs:preparePlan(policy.expanded,a).prefs,work:empty(),date:today,today,tired:[]}
}
const settings=(c,groups)=>({...initialSettings(undefined,c.policy,c.prefs),groups,full:false})

test('Every active ID has exactly one level source and unknown IDs cannot enter suggestions',()=>{
  const legacy=Object.values(review.legacyLevels).flat()
  assert.equal(legacy.length,new Set(legacy).size)
  assert(legacy.every(id=>active.some(x=>x.id===id)&&!rule(id)))
  for(const row of active){
    assert([0,1,2].includes(levelFor(row.id)),String(row.id))
    assert.notEqual(!!rule(row.id),legacy.includes(row.id))
  }
  const c=profile({status:['2'],level:['2']})
  assert(!c.policy.approved('planfit:unknown'))
  assert(!c.policy.approved('planfit:deadlift'))
  assert(!c.policy.approved('planfit:pull-up'))
  assert(c.policy.approved(96))
  for(let g=0;g<13;g++)for(const id of choicesFor(g,settings(c,[g]),c.policy))assert.equal(levelFor(id),0)
})

test('Scapular work, supported knee raises and carries have specific labels and clocks',()=>{
  const c=profile()
  assert.equal(emphasis(29078),'scapular')
  assert.equal(emphasis(29041),'scapular')
  assert.notEqual(emphasis(29079),'scapular')
  for(const id of [29028,'planfit:haining-knee-raise'])assert.equal(pattern(id,3,c.policy),'kneeRaise')
  const side='planfit:side-plank',carry='planfit:dumbbell-famers-walk'
  assert(!choicesFor(3,settings(c,[3]),c.policy).includes(side))
  assert(choicesFor(3,{...settings(c,[3]),home:true},c.policy).includes(side))
  const plan={before:[],after:[],ids:[side,carry],sets:1,reps:8,rest:60}
  assert.deepEqual(begin(c.work,plan,()=>false,Date.now()).run.q.map(x=>x.time),[30,20])
  assert.deepEqual(plan.ids.map(id=>exerciseSeconds(id,plan,c.policy)),[30,20])
  assert(sameAction(carry,29068))
  for(let g=0;g<13;g++)for(const id of choicesFor(g,settings(c,[g]),c.policy))assert(families[pattern(id,g,c.policy)],String(id))
})

test('No accidental swap from unknown actions, unavailable equipment or additional fatigue',()=>{
  assert(!sameAction(192,555))
  assert(!sameAction(460,659))
  const c=profile({gear:['0','5','6','32','39','63']})
  const p=c.policy,s={...settings(c,[6,7,8,9]),excluded:[32],minutes:50,rest:90}
  const plan=generateSession(s,c).plan
  const i=plan.ids.indexOf('planfit:dumbbell-backward-lunge')
  assert(i>=0)
  assert.deepEqual(replacements(plan,'ids',i,s,p,c),[])
  const withBell=profile({gear:['0','1','5','6','32','39','63']})
  assert.deepEqual(replacements(plan,'ids',i,s,withBell.policy,withBell),[29072])
  const row=p.byId.get('planfit:dumbbell-backward-lunge')
  assert(!alternatives(rows,row,p).some(x=>x.id===29072))
  assert(alternatives(rows,row,withBell.policy).some(x=>x.id===29072))
  const beginner=profile({gear:['0','1'],level:['0']})
  assert(!alternatives(rows,row,beginner.policy).some(x=>x.id===29072))
  const draft={...plan,ids:[29023],creator:{...s,excluded:[0]}}
  assert.equal(p.replacement(29023,draft),undefined)
  assert(p.reason(225,draft.creator)&&!p.reason(225))
  assert(p.reason(424,{...s,home:true,excluded:[]}))
  assert(p.blocked({...draft,ids:[225]}))
  const states=readiness(c.work,p,today)
  states[1].remaining=1
  const allowed=recoveryGuard(p,states)
  assert(!allowed(192,225))
  assert(allowed(225,45))
})

test('Upper, lower and mixed sessions are repeatable, budgeted and respect profile equipment',()=>{
  for(const gear of [[],['0'],['54'],equipmentNames.map((_,i)=>String(i))]){
    const c=profile({gear,home:[gear.length<=1?'1':'0']})
    for(const areas of [[0,4,1],[6,7,8,9],[6,0,4,3]])for(const minutes of [20,50,70,90]){
      const s={...settings(c,areas),minutes}
      const result=generateSession(s,c)
      assert.deepEqual(result,generateSession(s,c))
      const {plan}=result
      assert(plan?.ids.length&&estimate(plan,c.policy)<=minutes)
      const all=[...plan.before,...plan.ids,...plan.after]
      assert.equal(new Set(all).size,all.length)
      for(const id of all)assert(!c.policy.reason(id),String(id))
    }
  }
})

test('Fresh goal tie breaks preserve favorites and dynamic core work gets a stabilizer',()=>{
  const first=c=>generateSession(settings(c,[0]),c).plan.ids[0]
  assert.notEqual(first(profile()),first(profile({goal:['2']})))
  assert.equal(first(profile({goal:['2'],like:['225']})),225)
  const c=profile({goal:['3']})
  const kinds=generateSession(settings(c,[3]),c).plan.ids.map(id=>pattern(id,3,c.policy))
  assert(kinds.some(dynamicCore)&&kinds.some(k=>k==='hold'||k==='stability'))
})

test('Home beginners get a wall hint only when no eligible hamstring exercise remains',()=>{
  for(const gear of [[],['0'],['2'],['1'],['52']]){
    const c=profile({gear,home:['1'],level:['0']})
    const s=settings(c,[7])
    const result=generateSession(s,c)
    const supported=gear.includes('52')||gear.includes('1')
    assert.equal(!!result.plan,supported)
    assert.equal(!!hamstringHint(s,c.policy),!supported)
    if(gear.includes('52')){
      assert(result.plan.ids.includes('planfit:standing-leg-curl'))
      assert.match(hamstringHint({...s,excluded:[52]},c.policy),/دوباره/)
    }
    assert.equal(hamstringHint({...s,home:false},c.policy),undefined)
  }
})
