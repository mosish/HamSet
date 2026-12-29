import type {ExerciseKey} from './catalog'
import type {Plan,Work,Target} from './migration'
import type {Groups,Preferences,Movement} from './planner'
import type {slots} from './program'
import {dateKey,shift} from './week.ts'

type Slot=ReturnType<typeof slots>[number]
export type Prescription={slot:string,date:string,week:number,title:string,rir:string,missing:number[],
  reasons:Record<string,string[]>,rest:Record<string,number>,seconds:number,raise:Record<string,number>,held:ExerciseKey[]}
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
        kg:sets.every(x=>x.kg===kg)?kg:undefined,rir:sets.at(-1)?.rir,
        volume:sets.reduce((n,x)=>n+(x.kg??0)*(x.reps??0),0)}]
    })
  return recent
}
export function foundation(work:Work,today:string,row:Slot,rows:Slot[],choices:Groups,p:Preferences):Plan|undefined{
  if(!row.date||p.risk.length)return
  const kind=splitFor(row,rows,p.days.length),week=row.week
  const spec:Prescription={slot:row.id,date:row.date,week,title:titles[kind],rir:['۳','۲ تا ۳','۲','۳ تا ۴'][week-1]!,
    reasons:{},rest:{},seconds:[20,25,30,20][week-1]!,raise:{},missing:[],held:[]}
  const ids:ExerciseKey[]=[],targets:Record<string,Target>={}
  const from=dateKey(shift(new Date(today+'T12:00:00'),-28))
  const returning=p.returning&&week===1
  const sets=(p.level===0||returning?2:3)-(week===4?1:0)
  const reps=[8,9,10,8][week-1]!
  const main=(n:number)=>n<(kind==='upper'||kind==='B'?4:kind==='A'?3:1)
  const list=routines[kind].map(([g,preferred],i)=>({g,preferred,compound:main(i)}))
  // Time-limited sessions keep compound lifts first and prioritize selected groups.
  list.sort((a,b)=>Number(b.compound)-Number(a.compound)||Number(p.focus.includes(b.g))-Number(p.focus.includes(a.g)))
  let budget=p.min*60-120
  const matches=(gear:number[])=>[false,gear.some(x=>x<6),gear.some(x=>x>=12&&x<50),!gear.length][p.style??0]
  const familiar=new Set(work.history.filter(h=>h.date>=from&&h.date<=today&&h.done)
    .flatMap(h=>h.log.filter(s=>s.j).map(s=>s.id)))
  const rank=([k,,...gear]:Movement,preferred:number)=>
    Number(p.likes?.includes(Number(k)))*10+Number(k===preferred)*3+
    Number(!!matches(gear))*4+Number(familiar.has(k))*(returning?4:1)+
    Number(p.goal===4&&!gear.length)*4+Number(p.goal===1&&gear.length>0)*2
  for(const {g,preferred,compound} of list){
    const options=(choices[g]??[]).filter(([id,,...gear])=>!ids.includes(id)&&
      gear.every(k=>p.gear.includes(k)&&(!p.home||k<6||k>=50)))
    const choice=options.sort((a,b)=>rank(b,preferred)-rank(a,preferred))[0]
    if(!choice){spec.missing.push(g);continue}
    const [id,,...gear]=choice
    const rest=compound?120:90,base=compound?8:10
    const [last,prior,third]=performance(work,id,today,from)
    const comparable=last&&prior&&last.date!==prior.date&&third?.date!==prior.date&&last.count===prior.count&&
      !!last.kg&&last.kg===prior.kg
    const hold=last&&(!last.done||last.rir===0||last.min<base||comparable&&last.volume<prior.volume)
    const extra=p.level===2&&week===3&&ids.length<2&&compound&&last?.done&&
      last.min>=base+1&&(last.rir??0)>=2&&!hold
    const cost=50+rest
    const remainingMain=list.filter(x=>x.compound).length-ids.length-1
    const reserve=compound?Math.min(Math.max(0,remainingMain)*170,Math.max(0,budget-cost)):0
    const count=Math.min(sets+Number(!!extra),Math.floor((budget-reserve)/cost))
    if(count<1)continue
    budget-=cost*count
    const goal=base+reps-8-Number(!!extra&&count>sets)
    const target=week===4||!last?base:hold?Math.max(1,Math.min(goal,last.min||base)):Math.min(goal,last.min+1)
    if(hold)spec.held.push(id)
    if(week>1&&week!==4&&!hold&&!extra&&comparable&&last.done&&prior.done&&last.kg&&
       last.min>=base+2&&prior.min>=base+2&&(last.rir??0)>=2&&(prior.rir??0)>=2&&count===last.count)
      spec.raise[id]=last.kg
    const reasons=[gear.length?'تجهیزات در دسترس':'بدون وسیله']
    if(p.focus.includes(g))reasons.push('عضلهٔ اولویت‌دار')
    if(p.likes?.includes(Number(id)))reasons.push('حرکت مورد علاقه')
    if(matches(gear))reasons.push('سبک دلخواه')
    if(familiar.has(id))reasons.push('سابقهٔ اجرای کامل جلسه')
    if(returning)reasons.push('شروع دوباره پس از وقفه')
    if(id!==preferred)reasons.push('جایگزین متناسب با پروفایل')
    if(count<sets)reasons.push('ست کمتر برای رعایت زمان')
    spec.reasons[id]=reasons
    ids.push(id)
    targets[id]={sets:count,reps:target}
    spec.rest[id]=rest
  }
  if(ids.length)return {ids,sets,reps,targetsById:targets,rest:120,before:[],after:[],foundation:spec}
}

export function cycleReport(w:Work,rows:Slot[]){
  const entries=w.history.filter(h=>rows.some(s=>s.id===h.slot&&s.date===h.date))
  const complete=new Set(entries.filter(h=>h.done).map(h=>h.slot))
  const partial=new Set(entries.filter(h=>!h.done&&!complete.has(h.slot)).map(h=>h.slot))
  const percent=Math.round(100*complete.size/Math.max(1,rows.length))
  const steps=entries.flatMap(h=>h.log.filter(s=>s.j))
  const volume=steps.reduce((n,s)=>n+(s.time?0:(s.kg??0)*(s.reps??0)),0)
  const minutes=Math.floor(entries.reduce((n,h)=>n+h.sec,0)/60)
  let compared=0,better=0,lower=0
  for(const id of new Set(steps.map(s=>s.id))){
    const records=performance({...w,history:entries},id,'9999-12-31','0001-01-01').filter(r=>r.done&&r.kg)
    const last=records[0]
    if(!last)continue
    const first=records.reverse().find(r=>r.date<last.date&&r.kg===last.kg&&r.count===last.count)
    if(!first)continue
    compared++
    if(last.volume>first.volume)better++
    if(last.volume<first.volume)lower++
  }
  const advice=!entries.length?'برای پیشنهاد دقیق‌تر، ابتدا تمرین‌های دوره را ثبت کن.':
    percent<60?'دوره را با جلسه‌های کوتاه‌تر یا روزهای کمتر تکرار کن.':
    !compared?'وزنه و تکرارهای یک حرکت را در چند جلسه ثبت کن تا مقایسه ممکن شود.':
    lower>better?'پیش از افزایش فشار، حجم تمرین و فرصت ریکاوری را بازبینی کن.':
    percent>=85&&better>0&&!lower?'برای حرکت‌های پیشرفت‌کرده، افزایش تدریجی فشار را بررسی کن.':
    'دوره را با تنظیم زمان و تجهیزات متناسب با شرایط فعلی تکرار کن.'
  return {complete:complete.size,partial:partial.size,percent,sets:steps.length,minutes,volume,compared,better,advice}
}
