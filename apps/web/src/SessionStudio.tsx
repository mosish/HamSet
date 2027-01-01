import {useEffect,useRef,useState} from 'react'
import {pattern,families,loadHint,dose,lower} from './coach'
import {readiness} from './readiness'
import {TargetArt} from './BodyMap'
import {Picture} from './Equipment'
import {Guide} from './Guide'
import {MotionTile} from './Media'
import {Downloads} from './Downloads'
import {holdSeconds,rule} from './coaching.ts'
import {equipmentNames} from './questionnaire'
import {dateKey,upcoming} from './week'
import {Mill} from './DayExtras'
import {minutesOptions,nearestMinutes} from './durations'
import {isMill,duration,millPosition,placeMill} from './extras'
import {replaceInSlot} from './program'
import {perSide} from './foundation'
import type {Exercise,ExerciseKey as Key} from './catalog'
import type {Plan,Work} from './migration'
import type {Policy} from './compatibility'
import type {preparePlan} from './profileStore'
import {hamstringHint,activeGear,adapt,groupFor,choicesFor,equipmentFor,estimate,generateSession,initialSettings,lastSet,names,needs,
  replacements,replaceExercise,whole,withPhase,type Phase,type Settings} from './studio'
import './studio.css'

const fa=(n:number)=>n.toLocaleString('fa-IR')
const order=[3,2,4,0,5,1,12,6,7,8,9,10,11]
const levels=['سبک','متوسط','سنگین']
const toggle=(list:number[],id:number)=>list.includes(id)?list.filter(n=>n!==id):[...list,id]
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
type Config=NonNullable<ReturnType<typeof preparePlan>>
type Page='create'|'edit'|'kit'|'preview'
type Props={manual:()=>void,mode:Page,initial?:Plan,work:Work,config:Config,policy:Policy,date:string,today:string,rows:Exercise[],
  weight:number,age:number,scheduled:boolean,busy:boolean,error:string,tired:number[],onClose:()=>void,start:(plan:Plan)=>void,save:(date:string,p:Plan)=>Promise<boolean>}

export const Pencil=()=> <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
  <path d="M4 16 17 3Q19 1 22 5L8 20 3 21Z M14 6 18 10"/></svg>
const Arrows=()=> <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
  <path d="M3 8h17l-4-4M21 16H4l4 4"/></svg>

function Rest({value,change}:{value:number,change:(n:number)=>void}){
  return <div className="studio-rest"><div>استراحت بین ست‌ها<small>ثانیه</small></div>
    <div dir="ltr"><button type="button" disabled={!value} aria-label="کاهش استراحت" onClick={()=>change(Math.max(0,value-15))}>−</button>
    <strong aria-live="polite">{fa(value)}</strong>
    <button type="button" disabled={value>=3600} aria-label="افزایش استراحت" onClick={()=>change(Math.min(3600,value+15))}>+</button></div></div>
}
function Switch({label,on,change}:{label:string,on:boolean,change:()=>void}){
  return <button type="button" className="studio-switch" aria-label={label} role="switch" aria-checked={on} onClick={change}><i/></button>
}
function Kit({ids,exclude,change}:{ids:number[],exclude?:number[],change?:(id:number)=>void}){
  return <div className="studio-kit">{ids.map(n=>{
    const content=<><Picture id={String(n)}/>{equipmentNames[n]}</>
    return change?<button key={n} type="button" aria-label={equipmentNames[n]} aria-pressed={!exclude?.includes(n)} onClick={()=>change(n)}>{content}</button>:<div key={n}>{content}</div>
  })}</div>
}

export function Studio({manual,mode,initial,policy,config,work,today,date,rows,age,weight,scheduled,tired,busy,error,onClose,start,save}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const [page,show]=useState<Page>(mode)
  const [plan,setPlan]=useState(initial)
  const [draft,setDraft]=useState(()=>{
    const s=initialSettings(initial,policy,config.prefs)
    return initial?s:{...s,minutes:nearestMinutes(s.minutes)}
  })
  const emptyPlan:Plan={ids:[],before:[],after:[],sets:1,reps:1,rest:0}
  const [mill,setMill]=useState(initial??emptyPlan)
  const millChanged=millPosition(mill)!==millPosition(plan??emptyPlan)||mill.treadmillMinutes!==plan?.treadmillMinutes
  const [settings,remember]=useState(draft)
  const [openKit,expandKit]=useState(false)
  const [guide,inspect]=useState<Exercise>()
  const [swap,choose]=useState<{phase:Phase,index:number,id:Key}>()
  const [playing,play]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [expanded,expand]=useState<Phase[]>([])
  const [notice,tell]=useState('')
  const [localWork,stage]=useState(work)
  const [original]=useState({work,prefs:config.prefs})
  const stale=original.work!==work&&!same(original.work,work)||!same(original.prefs,config.prefs)
  const [dirty,mark]=useState(false)
  const [missing,report]=useState<number[]>([])
  const [saving,wait]=useState(false)
  const prevScroll=useRef(0)
  const creating=mode==='create'
  const context={policy,prefs:config.prefs,work,today,date,tired}
  const label=new Date(date+'T12:00:00').toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long'})
  const groups=draft.full?whole:draft.groups
  const options=activeGear(draft,policy)
  const allowed=options.filter(n=>!draft.excluded.includes(n))
  const kitOnly=page==='kit'
  function proposal(){
    if(page==='preview')return
    const {warm,cool,rest}=settings
    // A rest or phase edit keeps the exact roster, including earlier substitutions.
    if(plan&&same({...settings,warm:draft.warm,cool:draft.cool,rest:draft.rest},draft)){
      let next=millChanged?{...placeMill(plan,millPosition(mill)),treadmillMinutes:mill.treadmillMinutes}:plan
      if(rest!==draft.rest)next={...next,rest:draft.rest,uniformRest:true}
      if(warm!==draft.warm)next=withPhase(next,'before',draft.warm,policy)
      if(cool!==draft.cool)next=withPhase(next,'after',draft.cool,policy)
      if(next.creator)next={...next,creator:draft}
      return {plan:next,missing}
    }
    return generateSession(draft,context,mill)
  }
  const result=proposal()
  const wallHint=result?.missing.includes(7)?hamstringHint(draft,policy):undefined
  const unfilled=result?.missing.filter(g=>g!==7||!wallHint)??[]
  const targets=settings.full?whole:settings.groups
  const change=(patch:Partial<Settings>)=>setDraft({...draft,...patch})
  const states=readiness(work,policy,date)
  const scene=swap?'swap':page
  useEffect(()=>{
    const d=dialog.current!
    d.showModal()
    return ()=>d.close()
  },[])
  useEffect(()=>{if(dialog.current)dialog.current.scrollTop=page==='preview'&&!swap?prevScroll.current:0},[scene])
  function back(){
    if(saving||busy)return
    if(swap){choose(undefined);return}
    if(page!=='preview'&&plan&&mode!=='edit'){show('preview');return}
    if(page!=='preview'&&dirty){show('preview');return}
    onClose()
  }
  function edit(kit=false){
    prevScroll.current=dialog.current!.scrollTop
    setMill(plan??emptyPlan);setDraft(settings);expandKit(kit);show(kit?'kit':'edit');tell('')
  }
  function update(p:Plan){
    setPlan(p);mark(true);tell('')
  }
  function build(){
    if(!result?.plan)return
    const next=result.plan
    prevScroll.current=0
    update(next);report(result.missing);remember(draft);show('preview')
  }
  const gearPanel=<>
    <button className="studio-pair kit-open" type="button" aria-expanded={kitOnly||openKit} disabled={kitOnly} onClick={()=>expandKit(!openKit)}>
      وسایل مرتبط من <strong>{fa(allowed.length)} از {fa(options.length)} وسیله {kitOnly?'':openKit?'⌃':'⌄'}</strong>
    </button>
    {(kitOnly||openKit)?<>
      <small>فقط وسایل پروفایل که برای این عضلات قابل استفاده‌اند. تغییر انتخاب‌ها مخصوص همین جلسه است.</small>
      {options.length?<Kit ids={options} exclude={draft.excluded} change={n=>change({excluded:toggle(draft.excluded,n).sort((a,b)=>a-b)})}/>:
        <p>{!groups.length?'ابتدا عضلات را انتخاب کن.':'وسیلهٔ مرتبط در دسترس نیست. حرکات بدون وسیله بررسی می‌شوند.'}</p>}
      {result?.plan&&<div className="studio-note">لازم برای اجرا · {equipmentFor(result.plan,policy).map(k=>equipmentNames[k]).join('، ')||'بدون وسیله'}</div>}
    </>:<small>{allowed.map(n=>equipmentNames[n]).join('، ')||'بدون وسیله'}</small>}
  </>
  function restAdvice(level:number,areas:number[]){
    const recovering=areas.some(g=>states[g===10?5:g>10?4:g]?.remaining)||tired.length
    const suggested=level===2||recovering?120:level===0?60:90
    return <button type="button" className="text-btn" onClick={()=>change({rest:suggested})}>
      پیشنهاد هم‌ست · {fa(suggested)} ثانیه {recovering?'با توجه به خستگی یا تمرین اخیر':'براساس شدت انتخابی'}</button>
  }
  function form(){
    return <>
      {kitOnly?<><h2>{settings.full?'کل بدن':targets.map(n=>names[n]).join('، ')}</h2>{gearPanel}</>:<>
        <div className="studio-pair"><h3>محل تمرین</h3><small>تمرین قدرتی</small></div>
        <div className="studio-segment">{['خانه','باشگاه'].map((l,i)=><button key={l} disabled={!!config.prefs.home&&i===1} aria-pressed={draft.home===(i===0)} onClick={()=>change({home:!i})}>{l}</button>)}</div>
        <h3>زمان کل جلسه · دقیقه</h3>
        {!minutesOptions.includes(draft.minutes)&&<small>زمان قبلی · {fa(draft.minutes)} دقیقه</small>}
        <div className="studio-segment times">{minutesOptions.map(n=>
          <button key={n} aria-label={fa(n)+' دقیقه'} aria-pressed={draft.minutes===n} onClick={()=>change({minutes:n})}>{fa(n)}</button>)}</div>
        <div className="studio-pair"><h3>عضلات هدف</h3><small>{draft.full?'کل بدن':fa(groups.length)+' گروه'}</small></div>
        <div className="studio-muscles">{[-1,...order].map(g=><button type="button" key={g} aria-label={g===-1?'کل بدن':names[g]} aria-pressed={g===-1?draft.full:!draft.full&&groups.includes(g)}
          onClick={()=>change({full:g===-1,groups:g===-1?whole:draft.full?[g]:toggle(groups,g)})}>
          <TargetArt groups={g===-1?whole:[g]}/>{g===-1?'کل بدن':names[g]}</button>)}</div>
        {gearPanel}
        <h3>شدت تمرین</h3>
        <div className="studio-segment">{levels.map((name,i)=><button type="button" key={i} aria-pressed={draft.level===i} onClick={()=>change({level:i})}>{name}</button>)}</div>
        <Rest value={draft.rest} change={rest=>change({rest})}/>
        {restAdvice(draft.level,groups)}
        <fieldset className="day-extras"><Mill plan={mill} policy={policy} change={setMill}/></fieldset>
        {mode==='edit'&&<button type="button" className="text-btn manual-edit" onClick={manual}>ویرایش دستی ست‌ها و الگوها</button>}
        <div className="studio-pair">گرم کردن<Switch label="گرم کردن" on={draft.warm} change={()=>change({warm:!draft.warm})}/></div>
        <div className="studio-pair">سرد کردن<Switch label="سرد کردن" on={draft.cool} change={()=>change({cool:!draft.cool})}/></div>
      </>}
      {wallHint&&<p role="status">{wallHint}</p>}
      {!!unfilled.length&&<p role="status">زمان یا تجهیزات کافی نیست · {unfilled.map(i=>names[i]).join('، ')}</p>}
      {!result?.plan?wallHint?null:<p role="status">{groups.length?'حرکت سازگار پیدا نشد. زمان، وسایل یا عضلات انتخابی را بررسی کن.':'حداقل یک عضله انتخاب کن.'}</p>:
        <small>بازسازی تمرین، حرکات این پیش‌نمایش را از نو انتخاب می‌کند. تا ذخیره نکنی، تقویم تغییری نمی‌کند.</small>}
      <div className="studio-footer"><button className="studio-cta" disabled={busy||!result?.plan||page!=='create'&&!millChanged&&same(settings,draft)} onClick={build}>
        {kitOnly?'اعمال برای این جلسه':page==='create'?'ساخت تمرین':'مشاهدهٔ تغییرات'}{result?.plan?' · '+fa(result.plan.ids.length)+' حرکت اصلی':''}</button></div>
    </>
  }
  function option(id:Key,phase:Phase,i:number,asChoice=false){
    const row=policy.byId.get(id)!
    const timed=phase!=='ids'||!!holdSeconds(id)||id===551||['cardio','sports'].includes(row.part)
    const t=plan?.targetsById?.[id]
    const last=phase==='ids'&&!timed?lastSet(work,id,today)?.last:undefined
    const group=groupFor(id,policy)
    const kind=group===undefined?undefined:pattern(id,group,policy)
    const range=kind&&!rule(id)?.optIn&&dose(kind,settings.level,config.prefs.goal)
    const hint=last&&plan?.creator&&loadHint(work,id,today,t?.sets??plan.sets,t?.reps??plan.reps)
    const alternatives=!asChoice&&plan&&replacements(plan,phase,i,settings,policy,context)
    return <div className="studio-row" key={phase+':'+id+':'+i}>
      <button className="studio-item" onClick={()=>inspect(row)} aria-label={'راهنمای '+row.title}>
        <MotionTile item={row} play={playing&&!guide}/>
        <div>{row.title}
          {asChoice?<small>{needs(id,policy).map(n=>equipmentNames[n]).join('، ')||'وزن بدن'}</small>:<>
            <small>{phase==='ids'?fa(t?.sets??plan!.sets)+' ست · ':''}
            {timed?fa(isMill(id)?duration(plan!,id):id===551?plan?.foundation?.seconds??30:holdSeconds(id)??30)+' ثانیه':
              fa(t?.reps??plan!.reps)+' تکرار'+((plan?.creator||plan?.foundation||rule(id)?.side)&&perSide(id)?' هر سمت':'')}</small>
            {phase==='ids'&&plan?.foundation&&!plan.uniformRest&&<small>استراحت · {fa(plan.foundation.rest[id]!)} ثانیه</small>}
          </>}
          {phase==='ids'&&kind&&<small>{families[kind]}{!asChoice&&plan?.creator&&!timed&&range?' · بازهٔ معمول '+fa(range.low)+' تا '+fa(range.high):''}</small>}
          {phase==='ids'&&alternatives&&alternatives.length===0&&<small>با تنظیمات فعلی جایگزین سازگار پیدا نشد.</small>}
          {last?.assistKg!==undefined?<small>کمک دستگاه (کیلوگرم) · {fa(last.assistKg)}</small>:hint?<small>پیشنهاد شروع · {fa(hint)} کیلوگرم، در صورت آمادگی</small>:!!last?.kg&&<small>آخرین ثبت · {fa(last.kg)} کیلوگرم</small>}
        </div>
      </button>
      {asChoice?<button aria-label={'انتخاب '+row.title} className="studio-icon" aria-pressed={swap?.id===id} onClick={()=>choose({...swap!,id})}>{swap?.id===id?'◉':'○'}</button>:
        !!alternatives&&alternatives.length>0&&<button className="studio-icon" aria-label={'تعویض '+row.title} onClick={()=>{
          prevScroll.current=dialog.current!.scrollTop;choose({phase,index:i,id});tell('')
        }}><Arrows/></button>}
    </div>
  }
  function confirmSwap(){
    if(!swap||!plan)return
    const {phase,index,id}=swap
    if(phase==='ids'&&plan.foundation){
      const f=plan.foundation
      const w=replaceInSlot(localWork,f.slot,f.positions[plan.ids[index]!]!,id,today)
      const h=upcoming(new Date(today+'T12:00:00'),w,config)
      const generated=date===today&&'currentPilot' in h?h.currentPilot:h.plans.get(date)
      if(!generated?.foundation||!generated.ids.includes(id)){tell('این جایگزین در زمان یا شرایط فعلی قابل اجرا نیست.');return}
      stage(w)
      update({...adapt(generated,context),before:plan.before,after:plan.after,treadmillMinutes:plan.treadmillMinutes,uniformRest:plan.uniformRest,rest:plan.rest})
    }else{
      const changed=replaceExercise(plan,phase,index,id,settings,context)
      if(changed===plan){tell('این حرکت در زمان باقی‌مانده جا نمی‌شود. حرکت دیگری انتخاب کن.');return}
      update(changed)
    }
    choose(undefined)
  }
  function picker(){
    const {phase,index,id}=swap!,current=plan![phase][index]!
    return <><h3>حرکت فعلی</h3>{option(current,phase,index,true)}
      <h3>جایگزین‌های سازگار</h3>
      {replacements(plan!,phase,index,settings,policy,context).map(k=>option(k,phase,index,true))}
      <div className="studio-footer"><button className="studio-cta" disabled={id===current} onClick={confirmSwap}>تأیید جایگزین</button></div></>
  }

  function section(p:Plan,phase:Phase,title:string){
    const main=phase==='ids',list=p[phase],open=expanded.includes(phase)
    const active=list.some(id=>!isMill(id))
    const seconds=list.reduce<number>((n,id)=>n+duration(p,id),0)
    return <section className="studio-phase">
      <div className="studio-pair"><h3>{title}</h3>
        {main?<button className="text-btn" onClick={()=>play(!playing)}>{playing?'توقف پخش':'پخش حرکات'}</button>:
          <><small>{fa(seconds)} ثانیه</small>
          <Switch label={title} on={active} change={()=>{
            const next=withPhase(p,phase,!active,policy)
            if(!active&&same(next[phase],p[phase])){tell('برای این عضلات حرکت سازگاری پیدا نشد.');return}
            const options={...settings,[phase==='before'?'warm':'cool']:!active}
            remember(options);update(next.creator?{...next,creator:options}:next)
          }}/></>}
      </div>
      {!main&&active&&<small>برای حرکات یک‌طرفه، زمان را بین دو سمت تقسیم کن.</small>}
      {(main||open?list:list.slice(0,1)).map((id,i)=>option(id,phase,i))}
      {!main&&list.length>1&&<button className="text-btn studio-expand" aria-expanded={open}
        onClick={()=>expand(open?expanded.filter(k=>k!==phase):[...expanded,phase])}>{open?'بستن فهرست ⌃':'همهٔ '+fa(list.length)+' حرکت ⌄'}</button>}
    </section>
  }
  async function storeDay(p:Plan){
    if(dateKey(new Date())!==today){tell('روز تغییر کرد. تقویم را تازه کن.');return}
    if((work.plans[date]||initial?.foundation||scheduled)&&!confirm('تمرین ذخیره‌شده یا پیشنهادی این روز با این نسخهٔ دستی جایگزین شود؟ تمرین دستی مستقل از گزارش دوره است. سوابق قبلی حفظ می‌شوند.'))return
    wait(true)
    try{
      const {before,ids,after,sets,reps,rest,targetsById,treadmillMinutes}=p
      if(await save(date,{before,ids,after,sets,reps,rest,targetsById,treadmillMinutes,creator:settings})){onClose();return}
      tell('ذخیره انجام نشد. وضعیت اتصال و فضای دستگاه را بررسی کن.')
    }catch{tell('ذخیره نشد. تنظیمات و وضعیت جلسهٔ فعال را بررسی کن.')}
    finally{wait(false)}
  }
  function preview(p:Plan){
    const all=[...p.before,...p.ids,...p.after]
    const gear=equipmentFor(p,policy)
    const invalid=policy.blocked(p)
    const recent=p.ids.filter(id=>lastSet(work,id,today)).length
    const mainMinutes=estimate({...p,before:[],after:[]},policy)
    const active=[...new Set(p.ids.flatMap(id=>{const g=groupFor(id,policy);return g===undefined?[]:[g]}))]
    const uncovered=p.creator?targets.filter(g=>!active.includes(g)):missing
    const kcal=age>=19&&age<=59&&weight>0&&Number.isFinite(weight)?Math.round(3.5*weight*mainMinutes/60):0
    const count=p.ids.reduce<number>((n,id)=>n+(p.targetsById?.[id]?.sets??p.sets),0)
    return <>
      <div className="studio-hero"><TargetArt groups={active}/>
        <div><small>{label} · {settings.home?'خانه':'باشگاه'}</small><h2>{p.foundation?.title??(active.length&&active.every(lower)?'تمرین پایین‌تنه':settings.full?'تمرین کل بدن':creating?'تمرین دلخواه':'تمرین روز')}</h2>
          <small>{active.map(g=>names[g]).join('، ')}</small></div>
      </div>
      <div className="metrics">{[[estimate(p,policy),'دقیقه، تقریبی'],[all.length,'حرکت'],[count,'ست اصلی']].map(([value,label])=>
        <div key={label}><strong>{fa(Number(value))}</strong><small>{label}</small></div>)}</div>
      {uncovered.length>0&&<div className="studio-note">بدون حرکت مستقیم · {uncovered.map(g=>names[g]).join('، ')}</div>}
      {p.creator&&<div className="studio-note">{levels[settings.level]} · حدود {fa(mainMinutes)} دقیقه تمرین اصلی · هدف کل جلسه {fa(settings.minutes)} دقیقه
        {estimate(p,policy)<settings.minutes-3&&<small>جلسه کوتاه‌تر از زمان انتخابی است. برای پر کردن زمان، ست اضافی فراتر از ظرفیت برنامه پیشنهاد نمی‌شود.</small>}
        <small>{recent?'برای '+fa(recent)+' حرکت، ثبت‌های ۲۸ روز اخیر در نظر گرفته شده‌اند.':'برای این حرکت‌ها در ۲۸ روز اخیر رکوردی ثبت نشده است.'}</small>
        <details><summary>چرا این چیدمان؟</summary>
          <small>اولویت با پوشش عضلات انتخابی است. برای پر کردن زمان، الگوی تکراری اضافه نمی‌شود.</small>
          {active.map(g=><small key={g}>{names[g]} · {fa(p.ids.filter(id=>groupFor(id,policy)===g).reduce<number>((n,id)=>n+(p.targetsById?.[id]?.sets??p.sets),0))} ست مستقیم
            {states[g===10?5:g>10?4:g]?.remaining?' · تمرین اخیر در برآورد ریکاوری لحاظ شده':''}</small>)}
          <small>{kcal?'حدود '+fa(kcal)+' کیلوکالری برای بخش اصلی با فرض میانگین ۳٫۵ مت؛ با تغییر شدت و استراحت متفاوت است.':'برای تخمین انرژی، سن و وزن لازم است. این برآورد مخصوص ۱۹ تا ۵۹ سال است.'}</small>
          <small>وزنهٔ شروع فقط با ثبت کامل و قابل‌مقایسه پیشنهاد می‌شود. در صورت خستگی وزنه را سبک‌تر کن.</small>
        </details></div>}
      <div className="studio-pair"><h3>وسایل لازم</h3><button className="text-btn" onClick={()=>edit(true)}>تغییر وسایل</button></div>
      {gear.length?<Kit ids={gear}/>:<p>وزن بدن</p>}
      <Rest value={p.rest} change={rest=>{remember({...settings,rest});update({...p,rest,uniformRest:true,...(p.creator?{creator:{...p.creator,rest}}:{})})}}/>
      {p.foundation&&!p.uniformRest&&<small>استراحت اختصاصی دوره زیر هر حرکت آمده است. تغییر زمان، استراحت همهٔ ست‌ها را یکسان می‌کند.</small>}

      {dirty&&<small>تغییرات فقط برای همین اجراست. برای ثبت در تقویم، پایین فهرست ذخیره کن.</small>}
      {p.creator&&estimate(p,policy)>settings.minutes&&<small>با این تنظیمات، کل جلسه از زمان انتخابی طولانی‌تر می‌شود.</small>}
      {section(p,'before','گرم کردن')}{section(p,'ids','تمرین اصلی')}{section(p,'after','سرد کردن')}
      <Downloads day auto items={all.map(id=>policy.byId.get(id)!)}/>
      {dirty&&date===today&&<button disabled={invalid||saving||busy} className="studio-save" onClick={()=>void storeDay(p)}>ذخیره فقط برای {label}</button>}
      {dirty&&(scheduled||initial?.foundation||p.foundation)&&<small>با ذخیرهٔ دستی، این روز از پیشنهاد پویای دوره جدا می‌شود و زمان استراحت انتخابی برای همهٔ ست‌ها یکسان خواهد بود.</small>}
      {invalid&&<p role="alert">وسایل یا محدودیت‌های این جلسه را بررسی کن.</p>}
      <div className="studio-footer"><button className="studio-cta" disabled={invalid||busy||saving} onClick={()=>{
        if(dateKey(new Date())!==today){tell('روز تغییر کرد. تقویم را تازه کن.');return}
        if(date!==today){void storeDay(p);return}
        start(p)
      }}>{date===today?'شروع تمرین':'ذخیره فقط برای '+label}</button></div>
    </>
  }
  return <dialog className="studio" ref={dialog} onCancel={e=>{e.preventDefault();back()}} aria-labelledby="studio-title">
    <div className="studio-head">
      {page==='preview'&&!swap?<button className="studio-icon" aria-label="ویرایش تنظیمات جلسه" disabled={busy} onClick={()=>edit()}><Pencil/></button>:<div/>}
      <h2 id="studio-title">{swap?'تعویض حرکت':page==='kit'?'وسایل این جلسه':page==='create'?'ساخت تمرین':page==='edit'?'ویرایش تمرین روز':'پیش‌نمایش تمرین'}</h2>
      <button className="text-btn" disabled={busy||saving} onClick={back}>بازگشت</button>
    </div>
    {(notice||error)&&<p className="studio-alert" role="alert">{notice||error}</p>}
    {stale&&<p role="alert">اطلاعات برنامه تغییر کرده است. برگرد و دوباره تمرین را باز کن.</p>}
    <fieldset disabled={busy||saving||stale}>
      {swap?picker():page==='preview'&&plan?preview(plan):form()}
    </fieldset>
    {guide&&<Guide session item={guide} rows={rows} onClose={()=>inspect(undefined)}/>}
  </dialog>
}
