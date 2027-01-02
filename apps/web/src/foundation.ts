import {equipmentMix,styleMatch} from './equipmentMix.ts'
import {assistance,sessionReserve} from './coaching.ts'
import {summarize,matchedPerformance} from './analytics.ts'
import type {Exercise,ExerciseKey} from './catalog'
import type {Plan,Work,Target} from './migration'
import type {Groups,Preferences,Movement} from './planner'
import type {slots} from './program'
import {dateKey,shift} from './week.ts'

type Slot=ReturnType<typeof slots>[number]
export type Prescription={slot:string,date:string,week:number,title:string,rir:string,missing:number[],
  positions:Record<string,number>,groups:Record<string,number>,reasons:Record<string,string[]>,rest:Record<string,number>,seconds:number,raise:Record<string,number>,held:ExerciseKey[]}
// The same muscle group alone is insufficient for a compound slot.
// Exclude ambiguous variants from automated selection, including switches.
import {levelFor,rule,homeGear} from './coaching.ts'
export function eligibleSlot(id:ExerciseKey,group:number,compound:boolean){
  const recipe=rule(id)
  if(recipe)return !recipe.manual&&(!compound||!!recipe.compound)
  if(id===756||id===154||id==='planfit:superman-row')return false
  if(!compound)return true
  if(group===0)return ![230,349,'planfit:pec-deck-fly'].includes(id)
  if(group===1)return ![682,667,'planfit:standing-lateral-raise-machine','planfit:air-lateral-raise'].includes(id)
  if(group===6)return id!=='planfit:leg-extension'
  if(group===8)return id!==305
  return true
}
export const perSide=(id:ExerciseKey)=>!!rule(id)?.side||['planfit:standing-hip-abduction','planfit:one-leg-deadlift','planfit:standing-bicycle','planfit:dead-bug','planfit:bird-dog',97,702,238,495,305,224,491,'planfit:dumbbell-backward-lunge','planfit:lunge','planfit:staggered-deadlift','planfit:kettlebell-row'].includes(id)
const routines={
  A:[[6,250],[0,225],[4,86],[8,702],[3,551]],
  B:[[8,50],[4,881],[6,97],[0,54],[3,192]],
  upper:[[0,225],[4,86],[1,247],[4,179],[5,227],[2,847]],
  lower:[[6,424],[7,460],[8,702],[9,770],[3,551]]
} as const
const titles={A:'تمام‌بدن الف',B:'تمام‌بدن ب',upper:'بالاتنه',lower:'پایین‌تنه'}
export function splitFor(row:Slot,rows:Slot[],count:number){
  const pos=rows.findIndex(s=>s.id===row.id)
  return count===4?(pos%2?'lower':'upper'):(pos%2?'B':'A')
}
function performance(work:Work,id:ExerciseKey,today:string,from:string){
  const recent=work.history.filter(h=>h.date>=from&&h.date<=today)
    .sort((a,b)=>b.date.localeCompare(a.date)).flatMap(h=>{
      const sets=h.log.filter(x=>x.id===id&&x.j&&!x.time)
      if(!sets.length)return []
      const kg=sets[0]!.kg
      return [{date:h.date,done:h.done,count:sets.length,min:Math.min(...sets.map(s=>s.reps??0)),
        kg:sets.every(x=>x.kg===kg)?kg:undefined,rir:sessionReserve(sets),
        volume:sets.reduce((n,x)=>n+(x.kg??0)*(x.reps??0),0)}]
    })
  return recent
}
function pullDirection(id:ExerciseKey){
  const kind=rule(id)?.kind
  if(kind==='row'||kind==='pull')return kind
  if([641,86,495,'planfit:barbell-row','planfit:band-bent-over-row','planfit:t-bar-row-machine'].includes(id))return 'row'
  if([881,857,179,'planfit:lying-lat-pulldown'].includes(id))return 'pull'
}
export function foundation(work:Work,today:string,row:Slot,rows:Slot[],choices:Groups,p:Preferences):Plan|undefined{
  if(!row.date||p.risk.length)return
  const kind=splitFor(row,rows,p.days.length),week=row.week
  const spec:Prescription={slot:row.id,date:row.date,week,title:titles[kind],rir:['۳','۲ تا ۳','۲','۳ تا ۴'][week-1]!,
    positions:{},groups:{},reasons:{},rest:{},seconds:[20,25,30,20][week-1]!,raise:{},missing:[],held:[]}
  const ids:ExerciseKey[]=[],targets:Record<string,Target>={}
  const from=dateKey(shift(new Date(today+'T12:00:00'),-27))
  const returning=p.returning&&week===1
  const sets=(p.level===0||returning?2:3)-(week===4?1:0)
  const reps=[8,9,10,8][week-1]!
  const main=(n:number)=>n<(kind==='upper'||kind==='B'?4:kind==='A'?3:1)
  const list=routines[kind].map(([g,preferred],i)=>({g,preferred,position:i,compound:main(i)}))
  // Time-limited sessions keep compound lifts first and prioritize selected groups.
  list.sort((a,b)=>Number(b.compound)-Number(a.compound)||Number(p.focus.includes(b.g))-Number(p.focus.includes(a.g)))
  let budget=p.min*60-120
  const kits=new Map(choices.flat().map(([id,,...gear])=>[id,gear]))
  const mix=equipmentMix(work.history,row.date,id=>kits.get(id)??[])
  const familiar=new Set(work.history.filter(h=>h.date>=from&&h.date<=today&&h.done)
    .flatMap(h=>h.log.filter(s=>s.j).map(s=>s.id)))
  const rank=([k,,...gear]:Movement,preferred:number)=>
    Number(p.likes?.includes(Number(k)))*10+Number(k===preferred)*3+
    Number(styleMatch(p.style,gear))*4+(p.home||returning||p.style===3?0:mix.score(gear))+Number(familiar.has(k))*(returning?4:1)+
    Number(p.goal===4&&!gear.length)*4+Number(p.goal===1&&gear.length>0)*2
  const swaps=work.program?.swaps?.[row.id]
  const chosen=new Set<ExerciseKey>()
  const candidates=[]
  let firstPull:ReturnType<typeof pullDirection>
  for(const {g,preferred,compound,position} of list){
    const options=(choices[g]??[]).filter(([id,,...gear])=>eligibleSlot(id,g,compound)&&!rule(id)?.optIn&&(levelFor(id)??Infinity)<=(returning?0:p.level)&&!chosen.has(id)&&
      gear.every(k=>p.gear.includes(k)&&(!p.home||homeGear(k))))
    const requested=swaps?.[position]
    const picked=options.find(([k])=>k===requested)
    const reserved=new Set(list.filter(s=>s.g===g&&s.position!==position).map(s=>swaps?.[s.position]))
    const ranked=options.sort((a,b)=>rank(b,preferred)-rank(a,preferred))
    const available=ranked.filter(([k])=>!reserved.has(k))
    // Pair horizontal and vertical work when possible without replacing a saved choice.
    const complementary=kind==='upper'&&g===4&&firstPull
      ?available.find(([k])=>pullDirection(k)===(firstPull==='row'?'pull':'row')):undefined
    const choice=picked??complementary??available[0]??ranked[0]
    if(!choice){spec.missing.push(g);continue}
    const [id,,...gear]=choice
    const rest=compound?120:90,base=compound?8:10
    const cost=(perSide(id)?90:50)+rest
    if(cost>budget)continue
    if(g===4)firstPull=pullDirection(id)
    chosen.add(id)
    mix.include(gear)
    budget-=cost
    const [last,prior,third]=performance(work,id,today,from)
    const comparable=last&&prior&&last.date!==prior.date&&third?.date!==prior.date&&last.count===prior.count&&
      !!last.kg&&last.kg===prior.kg
    const hold=last&&(!last.done||last.rir===0||last.min<base||comparable&&last.volume<prior.volume)
    const extra=!assistance(id)&&p.level===2&&week===3&&chosen.size<=2&&compound&&last?.done&&
      last.count>=sets&&last.min>=base+1&&(last.rir??0)>=2&&!hold
    const cap=last&&!last.done?Math.min(sets,last.count):sets+Number(!!extra)
    candidates.push({g,preferred,position,requested,picked,id,gear,rest,base,cost,last,prior,comparable,hold,cap,count:1})
  }

  // Cover available slots first, then distribute sets in priority order, one round at a time.
  for(let round=2;round<=sets+1;round++){
    for(const candidate of candidates){
      if(candidate.cap<round||candidate.cost>budget)continue
      candidate.count++
      budget-=candidate.cost
    }
  }
  for(const {g,preferred,position,requested,picked,id,gear,rest,base,last,prior,comparable,hold,cap,count} of candidates){
    if(id===551&&week>1&&week<4){
      const previous=work.history.filter(h=>h.date>=from&&h.date<=today&&h.log.some(s=>s.id===id&&s.j&&s.time))
        .sort((a,b)=>b.date.localeCompare(a.date))[0]
      const timed=previous?.log.filter(s=>s.id===id&&s.j&&s.time)??[]
      const met=previous?.done&&timed.every(s=>s.actual!==undefined&&s.actual>=Number(s.time))
      const baseline=timed.length?Math.min(...timed.map(s=>Number(s.time))):20
      spec.seconds=Math.min(spec.seconds,Math.max(20,baseline+(met?5:0)))
    }
    const goal=base+reps-8-Number(count>sets)
    const target=!last?base:hold?Math.max(1,Math.min(goal,last.min||base)):week===4?base:Math.min(goal,last.min+1)
    if(hold)spec.held.push(id)
    if(!assistance(id)&&!rule(id)?.bodyweight&&gear.length&&week>1&&week!==4&&!hold&&count===sets&&comparable&&last?.done&&prior?.done&&last.kg&&
       last.min>=base+2&&prior.min>=base+2&&(last.rir??0)>=2&&(prior.rir??0)>=2&&count===last.count)
      spec.raise[id]=last.kg
    const reasons=[gear.length?'تجهیزات در دسترس':'بدون وسیله']
    if(hold&&last)reasons.push(!last.done?'جلسهٔ قبل ناقص بود':last.rir===0?'تکرار ذخیره نداشتی':last.min<base?'تکرار قبلی کمتر از هدف پایه بود':'حجم ثبت‌شده در وزنهٔ یکسان کمتر بود')
    if(p.focus.includes(g))reasons.push('عضلهٔ اولویت‌دار')
    if(p.likes?.includes(Number(id)))reasons.push('حرکت مورد علاقه')
    if(styleMatch(p.style,gear))reasons.push('سبک دلخواه')
    if(familiar.has(id))reasons.push('سابقهٔ اجرای کامل جلسه')
    if(returning)reasons.push('شروع دوباره پس از وقفه')
    if(picked)reasons.push('انتخاب تو برای این جلسه')
    else if(requested!==undefined)reasons.push('انتخاب قبلی با شرایط فعلی در دسترس نیست')
    else if(id!==preferred)reasons.push('جایگزین متناسب با پروفایل')
    spec.positions[id]=position
    spec.groups[id]=g
    if(cap<sets)reasons.push('تعداد ست بر اساس جلسهٔ ناقص قبلی محدود شد')
    if(count<Math.min(sets,cap))reasons.push('ست کمتر برای رعایت زمان')
    spec.reasons[id]=reasons
    ids.push(id)
    targets[id]={sets:count,reps:target}
    spec.rest[id]=rest
  }
  if(ids.length)return {ids,sets,reps,targetsById:targets,rest:120,before:[],after:[],foundation:spec}
}

export function cycleReport(w:Work,rows:Slot[],catalog:Exercise[]){
  const entries=w.history.filter(h=>rows.some(s=>s.id===h.slot))
  const complete=new Set(entries.filter(h=>h.done).map(h=>h.slot))
  const partial=new Set(entries.filter(h=>!h.done&&!complete.has(h.slot)).map(h=>h.slot))
  const percent=Math.round(100*complete.size/Math.max(1,rows.length))
  const steps=entries.flatMap(h=>h.log.filter(s=>s.j))
  const {volume,duration,reps,seconds}=summarize(entries)
  const minutes=Math.floor(duration/60)
  const weeks=[1,2,3,4].map(week=>{
    const weekRows=rows.filter(s=>s.week===week)
    const totals=summarize(entries.filter(h=>weekRows.some(s=>s.id===h.slot)))
    return {week,complete:weekRows.filter(s=>complete.has(s.id)).length,
      partial:weekRows.filter(s=>partial.has(s.id)).length,skipped:weekRows.filter(s=>!s.date).length,
      sets:totals.sets,minutes:totals.duration/60}
  })
  let compared=0,better=0,lower=0
  const ids=new Set(steps.map(s=>s.id))
  for(const item of catalog){
    if(!ids.has(item.id)&&(item.legacyId===undefined||!ids.has(item.legacyId)))continue
    const {latest,prior}=matchedPerformance(entries,item,true)
    if(!latest||!prior)continue
    compared++
    if(latest.value>prior.value)better++
    if(latest.value<prior.value)lower++
  }
  const advice=!entries.length?'برای پیشنهاد دقیق‌تر، ابتدا تمرین‌های دوره را ثبت کن.':
    percent<60?'دوره را با جلسه‌های کوتاه‌تر یا روزهای کمتر تکرار کن.':
    !compared?'یک حرکت را با تعداد ست و شرایط یکسان در چند جلسه ثبت کن تا مقایسه ممکن شود.':
    lower>better?'پیش از افزایش فشار، حجم تمرین و فرصت ریکاوری را بازبینی کن.':
    percent>=85&&better>0&&!lower?'برای حرکت‌های پیشرفت‌کرده، افزایش تدریجی فشار را بررسی کن.':
    'دوره را با تنظیم زمان و تجهیزات متناسب با شرایط فعلی تکرار کن.'
  return {weeks,reps,seconds,complete:complete.size,partial:partial.size,percent,sets:steps.length,minutes,volume,compared,better,advice}
}
