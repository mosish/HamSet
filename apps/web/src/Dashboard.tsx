import {sameAction} from './coaching'
import {holdSeconds,rule} from './coaching'
import {names,groupFor} from './studio'
import {Studio,Pencil} from './SessionStudio'
import {eligibleSlot,perSide} from './foundation'
import {feedback} from './feedback'
import {replaceInSlot} from './program'
import {ProgramPanel,CycleHistory} from './ProgramPanel'
import {PastSession} from './PastSession'
import {Month} from './Month'
import {Muscles} from './Muscles'
import {moderate,recoveryGuard,readiness,movementGroups,easeToday} from './readiness'
import {DayExtras} from './DayExtras'
import {isMill} from './extras'
import type {Policy} from './compatibility'
import {Progress} from './Progress'
import {Downloads} from './Downloads'
import {useEffect,useState} from 'react'
import {dateKey,upcoming,weekOf,totals} from './week'
import type {Exercise,ExerciseKey} from './catalog'
import type {Plan,Work} from './migration'
import type {Tab} from './Navigation'
import {days} from './questionnaire'
import type {Answers,preparePlan} from './profileStore'
import {History,lookup} from './Workout'
import {imageUrl} from './Media'

const fa=(n:number)=>n.toLocaleString('fa-IR')
const date=(d:Date,month=true)=>d.toLocaleDateString('fa-IR-u-ca-persian',month?{day:'numeric',month:'long'}:{day:'numeric'})
const short=['ش','ی','د','س','چ','پ','ج']
const muscles=['سینه','سرشانه','پشت بازو','شکم','پشت','جلو بازو','چهارسر','پشت ران','باسن','ساق']
type Props={savePast:(next:Work)=>Promise<boolean>,error:string,saveStudio:(date:string,p:Plan)=>Promise<boolean>,saveProgram:(next:Work)=>void,remove:(position:number)=>void,saveDay:(key:string,plan:Plan)=>void,policy:Policy,rows:Exercise[],work:Work,config:ReturnType<typeof preparePlan>|undefined,saved?:Answers,
  select:(item:Exercise)=>void,start:(plan:Plan)=>void,resume:()=>void,busy:boolean,
  edit:(key:string,plan?:Plan)=>void,tab:Tab,go:(tab:Tab)=>void,signup:()=>void}
export function Dashboard({savePast,error,saveStudio,saveProgram,remove,saveDay,policy,rows,work,config,saved,select,start,resume,busy,tab,go,signup,edit}:Props){
  const [opened,setOpened]=useState<string>()
  const [now,setNow]=useState(()=>new Date())
  const [studio,open]=useState<'create'|'edit'|'preview'>()
  const [picked,pick]=useState<Date>()
  useEffect(()=>{open(undefined)},[tab,dateKey(now)])
  useEffect(()=>{if(tab!=='week')pick(undefined)},[tab])
  useEffect(()=>{
    const sync=()=>setNow(new Date())
    const id=setInterval(sync,30000)
    document.addEventListener('visibilitychange',sync)
    return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',sync)}
  },[])
  const today=dateKey(now),calendar=tab==='week',progress=tab==='progress'
  const selected=calendar&&picked?picked:now
  const horizon=upcoming(now,work,config)
  const week=weekOf(selected,work,config,horizon)
  const todaySlot=calendar?weekOf(now,work,config,horizon)[(now.getDay()+1)%7]:undefined
  const index=(selected.getDay()+1)%7
  const current=week[index]!,stats=totals(week)
  const [draft,stage]=useState<{key:string,plan:Plan}>()
  const states=readiness(work,policy,today)
  const dayStates=current.key===today?states:readiness(work,policy,current.key)
  const adjustment=current.plan&&moderate(current.plan,dayStates,policy)
  const base=current.custom||current.key<today?current.plan:adjustment?.plan
  const key=current.key+JSON.stringify(base)
  const modified=draft?.key===key&&JSON.stringify(base)!==JSON.stringify(draft.plan)
  const source=modified?draft.plan:base
  const [fatigue,setFatigue]=useState<{key:string,groups:number[]}>()
  const checkIn=current.key===today&&!current.custom&&!work.run&&policy.suggest&&source&&current.plan
  const tired=checkIn&&fatigue?.key===key?fatigue.groups:[]
  const allowed=recoveryGuard(policy,dayStates,tired)
  const eased=checkIn&&source&&tired.length?easeToday(checkIn,source,policy,tired):undefined
  const plan=eased??source
  const groupOptions=checkIn?movementGroups(checkIn,policy):[]
  const toggle=(g:number)=>setFatigue({key,groups:tired.includes(g)?tired.filter(x=>x!==g):g===-1?[-1]:[...tired.filter(x=>x!==-1),g]})
  const isToday=current.key===today
  const ids=plan?.ids??[]
  const nowPlan=!isToday&&!current.custom&&plan&&current.plan?{...plan,
    ...moderate(current.plan,states,policy).plan,before:plan.before,after:plan.after}:plan
  const invalid=plan&&policy.blocked(plan)
  const notes=plan&&!invalid&&!modified&&policy.suggest?feedback(work,today,current.key,plan):[]
  const advice={
    hold:'فشار پیشنهادی با توجه به عملکرد قبلی افزایش نیافت.',
    recovery:'برای ریکاوری، ست‌های کمتر را نگه دار.',
    partial:'جلسهٔ قبل ناقص بود. پیش از تغییر فشار، علت توقف را بررسی کن.',
    review:'برای مقایسه، وزنه و تکرار هر ست را ثبت کن.',
    repeat:'تکرارها کمتر از هدف یا نوبت قبل بود. فعلاً فشار را بیشتر نکن.',
    steady:'در وزنهٔ یکسان به هدف رسیدی. همین عملکرد را با فرم مناسب تکرار کن.'
  }
  const substitutions=!current.custom&&!plan?.foundation&&config?config.choices.flatMap(list=>{
    const first=list[0],used=list.find(([id])=>ids.some(k=>k===id))
    if(!first||!used||!policy.reason(first[0]))return []
    return [used[1]+' به‌جای '+first[1]+' · '+policy.reason(first[0])]
  }):[]
  const areas=[...new Set(ids.map(id=>names[groupFor(id,policy)??-1]).filter(Boolean))]
  const title=areas.length>4?'تمرین کل بدن':areas.length?areas.slice(0,3).join('، '):'تمرین قدرتی'
  const action=(d?:Date)=>{pick(d);go('week')}
  const past=current.key<today
  const deferred=current.key>today&&!!horizon.until&&horizon.plans.size===4&&current.key>horizon.until
  const nextKey=!calendar&&!plan?horizon.plans.keys().next().value:undefined
  const next=nextKey?{day:new Date(nextKey+'T12:00:00'),plan:horizon.plans.get(nextKey)}:undefined
  const done=work.history.filter(h=>h.done)
  const movements=(list:ExerciseKey[],timed=false)=>list.map((id,i)=>{
    const x=lookup(rows,id)!
    return <button className="entry exercise-link" key={i} onClick={()=>select(x)}>
      <img src={imageUrl(x)} alt="" loading="lazy"/>
      <div>{x.title}<small>{timed?(isMill(id)?fa(plan!.treadmillMinutes??5)+' دقیقه':'۳۰ ثانیه'):fa(plan!.targetsById?.[id]?.sets??plan!.sets)+' ست · '+(!!holdSeconds(id)||id===551||['cardio','sports'].includes(x.part)?fa(id===551?plan!.foundation?.seconds??30:holdSeconds(id)??30)+' ثانیه':fa(plan!.targetsById?.[id]?.reps??plan!.reps)+' تکرار'+((plan!.foundation||plan!.creator||rule(id)?.side)&&perSide(id)?' برای هر سمت':''))}{!timed&&plan?.foundation?.rest[id]?' · استراحت '+fa(plan.foundation.rest[id]!)+' ثانیه':''}</small></div>
      <span aria-hidden="true">‹</span>
    </button>
  })
  const summary=<div className="metrics">
    <div><strong>{fa(stats.days)}{stats.goal?' از '+fa(stats.goal):''}</strong><small>روز کامل</small></div>
    <div><strong>{fa(stats.sets)}</strong><small>ست ثبت‌شده</small></div>
    <div><strong>{fa(stats.minutes)}</strong><small>دقیقه تمرین</small></div>
  </div>
  return <section className="dash">
    <div className="dash-heading"><h1>{progress?'پیشرفت من':calendar?'تقویم تمرین':saved?.name?.[0]?'سلام، '+saved.name[0]:'تمرین امروز'}</h1>
      {calendar?<button className="text-btn" onClick={()=>pick(undefined)}>بازگشت به امروز</button>:<small>{days[(now.getDay()+1)%7]}، {date(now)}</small>}
    </div>
    {!calendar&&!progress&&saved&&stats.goal>0&&<div className="studio-goal"><div>هدف هفتگی <small>{fa(stats.days)} از {fa(stats.goal)} روز</small></div>
      <progress aria-label="هدف هفتگی" max={stats.goal} value={Math.min(stats.days,stats.goal)}/></div>}
    {calendar&&saved&&<ProgramPanel catalog={rows} work={work} now={now} selected={current.key} level={config?.prefs.level} returning={config?.prefs.returning} schedule={config?.prefs.days} busy={busy} save={saveProgram}/>}
    {calendar?<Month selected={selected} pick={pick} work={work} limit={{...horizon,current:!!todaySlot?.plan?.ids.length}}/>:
    <div className="week-strip">{week.map((d,i)=><button key={d.key} aria-current={d.key===today?'date':undefined}
      aria-label={days[i]+' '+date(d.day)+(d.complete?'، تکمیل شده':d.trained?'، ناتمام':d.plan?.ids.length?'، تمرین':'')}
      aria-pressed={i===index} onClick={()=>action(d.day)}>
      <small>{short[i]}</small><strong>{date(d.day,false)}</strong>
      <i className={d.complete?'checked':d.trained?'partial':d.plan?.ids.length?'scheduled':''} aria-hidden="true">{d.complete?'✓':''}</i>
    </button>)}</div>}
    {saved&&progress&&<CycleHistory catalog={rows} work={work}/>}
    {saved&&progress&&<Muscles states={states}/>}
    {progress?<><Progress policy={policy} now={now} work={work} rows={rows} open={action} goal={stats.goal}/>
      <h2>همه تمرین‌ها</h2>
      <p>{fa(done.length)} جلسه کامل · {fa(work.history.length-done.length)} جلسه ناتمام</p>
      {work.history.length?<History work={work} rows={rows}/>:<p>با ثبت اولین ست، گزارش تمرین اینجا نمایش داده می‌شود.</p>}
    </>:<>
      {calendar&&<div className="day-label">{days[index]}، {date(selected)}{current.complete?' · تکمیل شده':current.trained?' · ناتمام':''}</div>}
      {work.run&&(!calendar||work.run.date===current.key)&&<button className="resume-card" onClick={resume}>ادامه تمرین نیمه‌تمام <small>{lookup(rows,work.run.q[work.run.i]!.id)?.title} · مرحله {fa(work.run.i+1)} از {fa(work.run.q.length)}</small></button>}
      {calendar&&current.history.length>0&&<div className="day-history" key={current.key}>
        <History work={{...work,history:current.history}} rows={rows} remove={i=>remove(work.history.indexOf(current.history[i]!))}/>
      </div>}
      {calendar&&past&&!current.history.length&&work.run?.date!==current.key&&
        (saved?<PastSession key={current.key} date={current.key} today={today} work={work} rows={rows} busy={busy} save={savePast}/>:<p>تمرینی برای این روز ثبت نشده است.</p>)}
      {saved&&!work.run&&!past&&!deferred&&config&&<div className="studio-launch">
        <div><h2>تمرین دلخواه</h2><small>کل بدن یا عضلات منتخب</small></div>
        <button type="button" aria-label="ساخت تمرین" disabled={busy} onClick={()=>open('create')}>ساخت تمرین</button>
      </div>}
      {studio&&config&&!work.run&&!past&&!deferred&&<Studio key={current.key} mode={studio} date={current.key} today={today}
        weight={Number(saved?.weight?.[0])} age={Number(saved?.age?.[0])} scheduled={current.scheduled} initial={studio==='create'?undefined:plan} config={config} policy={policy} work={work} rows={rows}
        manual={()=>{open(undefined);edit(current.key,plan)}} busy={busy} error={error} start={start} save={saveStudio} tired={tired} onClose={()=>open(undefined)}/>}
      {deferred?<p>برنامهٔ این روز پس از به‌روزرسانی چهار جلسهٔ پیش رو نمایش داده می‌شود.</p>:past&&!plan?null:!saved?<div className="training-cover">
        <div className="eyebrow">شروع با هم‌ست</div><h2>برنامه‌ای برای تو</h2>
        <p>هدفت و روزهای تمرینت را انتخاب کن.</p>
        <button onClick={signup}>ساخت برنامه شخصی</button>
      </div>:plan&&ids.length?<div className="training-cover">
        <div className="eyebrow">{current.custom?(isToday?'تمرین امروز · ذخیره‌شده':'برنامه ذخیره‌شده'):isToday?'برنامه امروز':'برنامه '+days[index]}</div>
        <h2>{plan.foundation?'پایهٔ قدرت · '+plan.foundation.title:title}</h2>
        {plan.foundation&&<>
          <p>هفتهٔ {fa(plan.foundation.week)} · هدف {plan.foundation.rir} تکرار ذخیره</p>
          <small>وزنه‌ای انتخاب کن که در پایان ست هنوز بتوانی همین تعداد تکرار با فرم درست انجام بدهی. اگر درد داری تمرین را متوقف کن.</small>
          {!!plan.foundation.held.length&&<small>براساس آخرین ثبت، فشار این حرکت‌ها افزایش نیافت · {plan.foundation.held.map(id=>lookup(rows,id)?.title).join('، ')}</small>}
          {!!plan.foundation.missing.length&&<small>حرکت سازگار پیدا نشد · {plan.foundation.missing.map(i=>muscles[i]).join('، ')}</small>}
        </>}
        <p>{fa(ids.length)} حرکت · {fa(ids.reduce<number>((n,id)=>n+(plan.targetsById?.[id]?.sets??plan.sets),0))} ست{!current.custom&&config?' · '+fa(config.prefs.min)+' دقیقه':''}</p>
        {nowPlan&&nowPlan!==plan&&JSON.stringify(nowPlan.targetsById)!==JSON.stringify(plan.targetsById)&&
          <small>برای اجرای امروز با توجه به ریکاوری، مجموع ست‌ها به {fa(ids.reduce<number>((n,id)=>n+(nowPlan.targetsById?.[id]?.sets??nowPlan.sets),0))} تغییر می‌کند.</small>}
        {checkIn&&source&&<details className="daily-effort">
          <summary>{tired.length?'تمرین سبک‌تر امروز':'امروز چقدر انرژی داری؟'}</summary>
          <small>برای سبک‌تر شدن جلسه، عضلات خسته را انتخاب کن. این انتخاب فقط برای همین پیش‌نمایش است.</small>
          <div className="muscle-choices">{[-1,...groupOptions].map(g=><button type="button" disabled={busy} key={g} aria-pressed={tired.includes(g)} onClick={()=>toggle(g)}>{g===-1?'کل بدن':states[g]?.label}</button>)}</div>
          {eased&&<div aria-live="polite">
            <small>{eased.changed.map(id=>lookup(rows,id)?.title).join('، ')}</small>
            <small>{fa(ids.reduce<number>((n,id)=>n+(source.targetsById?.[id]?.sets??source.sets)-(plan.targetsById?.[id]?.sets??plan.sets),0))} ست کمتر · حداقل یک ست برای هر حرکت حفظ می‌شود. کاهش ریکاوری دوباره اعمال نمی‌شود.</small>
            <button type="button" className="text-btn" onClick={()=>setFatigue(undefined)}>لغو انتخاب خستگی</button>
          </div>}
        </details>}
        {!work.run&&config&&!past&&<button className="studio-pencil" type="button" aria-label="ویرایش برنامهٔ این روز" disabled={busy} onClick={()=>open('edit')}><Pencil/></button>}
        {!work.run&&invalid?<button disabled={busy} onClick={()=>edit(current.key,plan)}>بررسی جایگزین‌ها</button>:!work.run&&<button disabled={busy} onClick={()=>isToday&&config?open('preview'):start(nowPlan!)}>{past?'اجرای برنامه ذخیره‌شده برای امروز':!isToday?'اجرای برنامه '+days[index]+' برای امروز':current.complete?'اجرای دوباره تمرین':'شروع تمرین'}</button>}
      </div>:<div className="rest-card">
        <h2>{current.complete?'تمرین ثبت شد':current.scheduled&&current.trained?'تمرین ناتمام ثبت شده':current.scheduled&&config&&!plan?'حرکت سازگار پیدا نشد':!config?'بررسی محدودیت‌ها':plan?'حرکتی پیدا نشد':'روز استراحت'}</h2>
        <p>{current.scheduled&&!plan&&config&&!current.history.length?'تجهیزات و فهرست حرکت‌های حذف‌شده را در پروفایل بررسی کن.':!config?'پیشنهاد خودکار تا بررسی پروفایل متوقف است.':plan?'تجهیزات و ترجیحاتت را بازبینی کن.':'برای دیدن برنامه، یک روز تمرینی را انتخاب کن.'}</p>
        <button className="text-btn" onClick={()=>go(!config||plan||current.scheduled?'profile':'library')}>{!config||plan||current.scheduled?'بررسی پروفایل':'مرور حرکات'} ←</button>
      </div>}
      {plan?.foundation&&policy.suggest&&config&&!work.run&&!current.custom&&<details className="session-list cycle-swaps">
        <summary>تعویض حرکت در همین جلسه</summary>
        <small>انتخابت با جابه‌جایی جلسه حفظ می‌شود. تعداد ست، تکرار و وزنه با سابقهٔ حرکت جدید تنظیم می‌شود.</small>
        {modified&&<p>ابتدا تغییرات موقت گرم کردن یا سرد کردن را لغو کن.</p>}
        {plan.ids.map(id=>{
          const spec=plan.foundation!,position=spec.positions[id]!,group=spec.groups[id]!
          const requested=work.program?.swaps?.[spec.slot]?.[position]
          const options=(config.choices[group]??[]).filter(([k])=>sameAction(id,k)&&allowed(id,k)&&eligibleSlot(k,group,spec.rest[id]===120)&&!policy.reason(k)&&
            !plan.ids.includes(k)&&![...plan.before,...plan.after].includes(k))
          return <div key={id}><label>{lookup(rows,id)?.title}
            <select value="" disabled={busy||modified||!options.length} onChange={event=>{
              const next=options[Number(event.target.value)]
              if(next&&event.target.value!==''&&dateKey(new Date())===today)
                saveProgram(replaceInSlot(work,spec.slot,position,next[0],today))
            }}>
              <option value="">{options.length?'انتخاب جایگزین':'جایگزین سازگار پیدا نشد'}</option>
              {options.map(([k,title],i)=><option value={i} key={k}>{title}</option>)}
            </select></label>
            {requested!==undefined&&<button type="button" className="text-btn" disabled={busy||modified}
              onClick={()=>saveProgram(replaceInSlot(work,spec.slot,position,undefined,dateKey(new Date())))}>بازگشت به انتخاب خودکار</button>}
          </div>
        })}
      </details>}
      {plan?.foundation&&<details className="session-list"><summary>چرا این حرکت‌ها انتخاب شدند؟</summary>
        {plan.ids.map(id=><p key={id}><strong>{lookup(rows,id)?.title}</strong><br/>{plan.foundation?.reasons[id]?.join(' · ')}</p>)}
        <small>برای تغییر اولویت عضلات، تجهیزات یا حرکات دلخواه، پروفایل را ویرایش کن.</small>
      </details>}
      {adjustment&&adjustment.affected.length>0&&current.key>=today&&!modified&&!work.run&&<div className="recovery-note">
        <strong>ریکاوری · {adjustment.affected.join('، ')}</strong>
        {current.custom?<button disabled={busy} onClick={()=>stage({key,plan:adjustment.plan})}>پیش‌نمایش با ست‌های کمتر</button>:
        <small>برای این گروه‌ها فشار تمرین محدود شده است.</small>}
      </div>}
      {!eased&&notes.length>0&&<details className="session-list">
        <summary>پیشنهاد بر اساس تمرین‌های قبلی</summary>
        <small>آخرین ثبت هر حرکت در ۲۸ روز اخیر · حجم وزنه حاصل جمع وزنه × تکرار هر ست است و قدرت را اندازه نمی‌گیرد.</small>
        {notes.map(n=><p key={n.id}><strong>{lookup(rows,n.id)?.title}</strong> · {date(new Date(n.date+'T12:00:00'))}
          <br/>{fa(n.sets)} ست · {fa(n.reps)} تکرار{n.kg?' · '+fa(n.kg)+' کیلوگرم':''}
          {n.volume>0?' · حجم '+fa(n.volume)+' کیلوگرم':''}<br/>{advice[n.reason]}</p>)}
      </details>}
      {!past&&plan&&!!ids.length&&!work.run&&<>
        <DayExtras suggestionsOnly plan={source??plan} policy={policy} change={p=>stage({key,plan:p})} busy={busy} profile={()=>go('profile')}/>
        {modified&&<div className="extras-actions">
          <small>تغییرات در اجرای همین جلسه اعمال می‌شوند. برای نگه داشتن برنامهٔ این روز، آن را ذخیره کن.</small>
          <button disabled={busy} onClick={()=>saveDay(current.key,source??plan)}>ذخیره تغییرات این روز</button>
          <button disabled={busy} onClick={()=>stage(undefined)}>لغو تغییرات</button>
        </div>}
      </>}
      {next&&!work.run&&<button className="upcoming" onClick={()=>action(next.day)}>
        <small>تمرین بعدی · {days[(next.day.getDay()+1)%7]} {date(next.day)}</small>
        <strong>{fa(next.plan!.ids.length)} حرکت</strong><span aria-hidden="true">‹</span>
      </button>}
      {(!plan||!ids.length||!config)&&!deferred&&saved&&!work.run&&current.key>=today&&<button className="edit-plan" disabled={busy} onClick={()=>edit(current.key,plan)}>
        {current.custom||plan?'ویرایش برنامه':'ساخت برنامه'} {isToday?'امروز':date(selected)}
      </button>}
      {!calendar&&<><div className="section-title"><h2>این هفته</h2><button className="text-btn" onClick={()=>go('progress')}>مشاهده پیشرفت ←</button></div>{summary}</>}
      {invalid&&<p role="status">برخی حرکات با تجهیزات فعلی سازگار نیستند. پیش از اجرا جایگزین‌ها را بررسی کن.</p>}
      {!!substitutions.length&&<details className="gear-issue"><summary>جایگزین‌های متناسب با تجهیزات من · {fa(substitutions.length)}</summary>
        {substitutions.map(s=><p key={s}>{s}</p>)}</details>}
      {plan&&ids.length>0?<><details className="session-list" key={current.key} onToggle={e=>setOpened(e.currentTarget.open?current.key:undefined)}><summary>حرکت‌های جلسه · {fa(ids.length)} حرکت</summary>
        <small>{plan.foundation?'استراحت هر حرکت زیر نام آن آمده است.':'استراحت '+fa(plan.rest)+' ثانیه'}</small>
        {!!plan.before.length&&<details><summary>گرم کردن</summary>{movements(plan.before,true)}</details>}
        {movements(ids)}
        {!!plan.after.length&&<details><summary>سرد کردن</summary>{movements(plan.after,true)}</details>}
        </details>
        <Downloads day auto={opened===current.key||picked!==undefined} items={[...plan.before,...plan.ids,...plan.after].map(id=>lookup(rows,id)!)}/>
      </>:!saved&&<button className="guest-library" onClick={()=>go('library')}>جست‌وجو در کتابخانه حرکات ←</button>}
      {calendar&&!!work.history.length&&<details className="history-dates"><summary>همهٔ سوابق تمرین · {fa(work.history.length)}</summary>
        {[...new Set(work.history.map(h=>h.date))].sort().reverse().map(k=><button key={k} className="text-btn" data-history={k}
          onClick={e=>{pick(new Date(k+'T12:00:00'));e.currentTarget.closest('details')!.open=false;window.scrollTo(0,0)}}>
          {new Date(k+'T12:00:00').toLocaleDateString('fa-IR',{dateStyle:'long'})}
        </button>)}
      </details>}
    </>}
  </section>
}
