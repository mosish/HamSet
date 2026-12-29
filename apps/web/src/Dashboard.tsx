import {Downloads} from './Downloads'
import {useEffect,useState} from 'react'
import {dateKey,shift,weekOf,totals} from './week'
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
type Props={rows:Exercise[],work:Work,config:ReturnType<typeof preparePlan>|undefined,saved?:Answers,
  select:(item:Exercise)=>void,start:(plan:Plan)=>void,resume:()=>void,busy:boolean,
  edit:(key:string,plan?:Plan)=>void,tab:Tab,go:(tab:Tab)=>void,signup:()=>void}
export function Dashboard({rows,work,config,saved,select,start,resume,busy,tab,go,signup,edit}:Props){
  const [now,setNow]=useState(()=>new Date())
  const [picked,pick]=useState<Date>()
  useEffect(()=>{if(tab!=='week')pick(undefined)},[tab])
  useEffect(()=>{
    const sync=()=>setNow(new Date())
    const id=setInterval(sync,30000)
    document.addEventListener('visibilitychange',sync)
    return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',sync)}
  },[])
  const today=dateKey(now),calendar=tab==='week',progress=tab==='progress'
  const selected=calendar&&picked?picked:now
  const week=weekOf(selected,work,config)
  const index=(selected.getDay()+1)%7
  const current=week[index]!,plan=current.plan,stats=totals(week)
  const isToday=current.key===today
  const ids=plan?.ids??[]
  const areas=[...new Set(ids.map(id=>muscles[lookup(rows,id)?.group??-1]).filter(Boolean))]
  const title=areas.length>4?'تمرین کل بدن':areas.length?areas.slice(0,3).join('، '):'تمرین قدرتی'
  const action=(d?:Date)=>{pick(d);go('week')}
  const next=calendar||plan||!config?undefined:[...week.slice(index+1),...weekOf(shift(now,7),work,config)].find(d=>d.plan?.ids.length)
  const daily=week.map(d=>totals([d]).sets)
  const peak=Math.max(1,...daily)
  const done=work.history.filter(h=>h.done)
  const movements=(list:ExerciseKey[],timed=false)=>list.map((id,i)=>{
    const x=lookup(rows,id)!
    return <button className="entry exercise-link" key={i} onClick={()=>select(x)}>
      <img src={imageUrl(x)} alt="" loading="lazy"/>
      <div>{x.title}<small>{timed?'۳۰ ثانیه':fa(plan!.targetsById?.[id]?.sets??plan!.sets)+' ست · '+(id===551||['cardio','sports'].includes(x.part)?'۳۰ ثانیه':fa(plan!.targetsById?.[id]?.reps??plan!.reps)+' تکرار')}</small></div>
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
    {calendar&&<div className="week-controls">
      <button aria-label="هفته قبل" onClick={()=>pick(shift(selected,-7))}>›</button>
      <bdi>{date(week[0]!.day)} تا {date(week[6]!.day)}</bdi>
      <button aria-label="هفته بعد" onClick={()=>pick(shift(selected,7))}>‹</button>
    </div>}
    <div className="week-strip">{week.map((d,i)=><button key={d.key} aria-current={d.key===today?'date':undefined}
      aria-label={days[i]+' '+date(d.day)+(d.complete?'، تکمیل شده':d.trained?'، ناتمام':d.plan?.ids.length?'، تمرین':'')}
      aria-pressed={i===index} onClick={()=>action(d.day)}>
      <small>{short[i]}</small><strong>{date(d.day,false)}</strong>
      <i className={d.complete?'checked':d.trained?'partial':d.plan?.ids.length?'scheduled':''} aria-hidden="true">{d.complete?'✓':''}</i>
    </button>)}</div>
    {progress?<><h2>این هفته</h2>{summary}
      {stats.sets>0&&<section className="weekly-chart"><h3>ست‌های ثبت‌شده در هفته</h3>
        <div>{daily.map((n,i)=><button key={i} aria-label={days[i]+'، '+fa(n)+' ست'} onClick={()=>action(week[i]!.day)}>
          <small>{fa(n)}</small><i style={{height:Math.max(3,78*n/peak),opacity:n?1:.28}}/><small>{short[i]}</small>
        </button>)}</div>
      </section>}
      <h2>همه تمرین‌ها</h2>
      <p>{fa(done.length)} جلسه کامل · {fa(work.history.length-done.length)} جلسه ناتمام</p>
      {work.history.length?<History work={work} rows={rows}/>:<p>با ثبت اولین ست، گزارش تمرین اینجا نمایش داده می‌شود.</p>}
    </>:<>
      {calendar&&<div className="day-label">{days[index]}، {date(selected)}{current.complete?' · تکمیل شده':current.trained?' · ناتمام':''}</div>}
      {work.run&&<button className="resume-card" onClick={resume}>ادامه تمرین نیمه‌تمام <small>{lookup(rows,work.run.q[work.run.i]!.id)?.title} · مرحله {fa(work.run.i+1)} از {fa(work.run.q.length)}</small></button>}
      {!saved?<div className="training-cover">
        <div className="eyebrow">شروع با هم‌ست</div><h2>برنامه‌ای برای تو</h2>
        <p>هدفت و روزهای تمرینت را انتخاب کن.</p>
        <button onClick={signup}>ساخت برنامه شخصی</button>
      </div>:plan&&ids.length?<div className="training-cover">
        <div className="eyebrow">{current.custom?(isToday?'تمرین امروز · ذخیره‌شده':'برنامه ذخیره‌شده'):isToday?'برنامه امروز':'برنامه '+days[index]}</div>
        <h2>{title}</h2>
        <p>{fa(ids.length)} حرکت · {fa(ids.reduce<number>((n,id)=>n+(plan.targetsById?.[id]?.sets??plan.sets),0))} ست{!current.custom&&config?' · '+fa(config.prefs.min)+' دقیقه':''}</p>
        {!work.run&&<button disabled={busy} onClick={()=>start(plan)}>{!isToday?'اجرای برنامه '+days[index]+' برای امروز':current.complete?'اجرای دوباره تمرین':'شروع تمرین'}</button>}
      </div>:<div className="rest-card">
        <h2>{current.complete?'تمرین ثبت شد':!config?'بررسی محدودیت‌ها':plan?'حرکتی پیدا نشد':'روز استراحت'}</h2>
        <p>{!config?'پیشنهاد خودکار تا بررسی پروفایل متوقف است.':plan?'تجهیزات و ترجیحاتت را بازبینی کن.':'برای دیدن برنامه، یک روز تمرینی را انتخاب کن.'}</p>
        <button className="text-btn" onClick={()=>go(!config||plan?'profile':'library')}>{!config||plan?'بررسی برنامه من':'مرور حرکات'} ←</button>
      </div>}
      {next&&!work.run&&<button className="upcoming" onClick={()=>action(next.day)}>
        <small>تمرین بعدی · {days[(next.day.getDay()+1)%7]} {date(next.day)}</small>
        <strong>{fa(next.plan!.ids.length)} حرکت</strong><span aria-hidden="true">‹</span>
      </button>}
      {saved&&!work.run&&current.key>=today&&<button className="edit-plan" disabled={busy} onClick={()=>edit(current.key,plan)}>
        {current.custom||plan?'ویرایش برنامه':'ساخت برنامه'} {isToday?'امروز':date(selected)}
      </button>}
      {!calendar&&<><div className="section-title"><h2>این هفته</h2><button className="text-btn" onClick={()=>go('progress')}>مشاهده پیشرفت ←</button></div>{summary}</>}
      {current.history.length>0&&<div className="day-history"><History work={{...work,history:current.history}} rows={rows}/></div>}
      {plan&&ids.length>0?<><div className="section-title"><h2>حرکت‌های جلسه</h2><small>استراحت {fa(plan.rest)} ثانیه</small></div>
        {!!plan.before.length&&<details><summary>گرم کردن</summary>{movements(plan.before,true)}</details>}
        {movements(ids)}
        <Downloads items={[...plan.before,...plan.ids,...plan.after].map(id=>lookup(rows,id)!)}/>
        {!!plan.after.length&&<details><summary>سرد کردن</summary>{movements(plan.after,true)}</details>}
      </>:!saved&&<button className="guest-library" onClick={()=>go('library')}>جست‌وجو در کتابخانه حرکات ←</button>}
    </>}
  </section>
}
