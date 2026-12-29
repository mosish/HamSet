import {useState} from 'react'
import type {Work} from './migration'
import {change,enroll,endOf,locked,programWeeks,slots} from './program'
import {dateKey,shift} from './week'
import {days} from './questionnaire'

const statuses={skipped:'ردشده',running:'در حال اجرا',complete:'کامل',partial:'ناقص',manual:'برنامهٔ دستی',missed:'بدون ثبت',pending:'در برنامه'}
const label=(key:string)=>new Date(key+'T12:00:00').toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long'})
type Props={work:Work,now:Date,selected:string,schedule?:number[],busy:boolean,save:(next:Work)=>void}

export function ProgramPanel({work,now,selected,schedule,busy,save}:Props){
  const [notice,setNotice]=useState('')
  const p=work.program,today=dateKey(now),rows=p?slots(p):[]
  const row=rows.find(s=>s.date===selected)
  const skipped=rows.find(s=>s.date===null&&s.original===selected)
  const blocked=(d:string)=>locked(work,d)||rows.some(s=>s.date===d)
  const targets=p?Array.from({length:28},(_,i)=>dateKey(shift(new Date(p.start+'T12:00:00'),i)))
    .filter(d=>d>=today&&!blocked(d)):[]
  function apply(action:()=>Work){
    if(dateKey(new Date())!==today){setNotice('روز تغییر کرد. تقویم را تازه کن.');return}
    try{const next=action();setNotice('');save(next)}
    catch{setNotice('این تاریخ در دسترس نیست. روز دیگری انتخاب کن.')}
  }
  return <details className="session-list">
    <summary>دورهٔ چهارهفته‌ای · آزمایشی</summary>
    <fieldset disabled={busy||!!work.run} style={{border:0,padding:0,minWidth:0}}>
      {!p?<><p>از امروز، طبق روزهای تمرین پروفایل و تجهیزاتت. برنامه‌های دستی حفظ می‌شوند.</p>
        {schedule?.length?<button onClick={()=>apply(()=>enroll(work,today,schedule))}>شروع دوره · {schedule.map(i=>days[i]).join('، ')}</button>:<p>ابتدا روزهای تمرین و محدودیت‌ها را در پروفایل بررسی کن.</p>}</>:
        <><p>{label(p.start)} تا {label(endOf(p))} · {today>endOf(p)?'پایان دوره':'برای تغییر جلسه، روز آن را در تقویم انتخاب کن.'}</p>
          <details>
            <summary>گزارش چهار هفته</summary>
            <small>وضعیت بر اساس ثبت‌های هر تاریخ است. جلسهٔ جابه‌جاشده در هفتهٔ اصلی می‌ماند.</small>
            {programWeeks(work,today).map((week,i)=><details key={i}>
              <summary>هفتهٔ {(i+1).toLocaleString('fa-IR')} · {week.filter(r=>r.status==='complete').length.toLocaleString('fa-IR')} از {week.length.toLocaleString('fa-IR')} روز کامل</summary>
              <ul>{week.map(r=><li key={r.id}>{label(r.original)}{r.date&&r.date!==r.original?' به '+label(r.date):''} · {statuses[r.status]}</li>)}</ul>
            </details>)}
          </details>
          {row&&<p>{label(selected)} · هفتهٔ {row.week.toLocaleString('fa-IR')}</p>}
          {row&&selected>=today&&!locked(work,selected)&&<>
            {targets.length>0&&<select key={row.id+selected} aria-label="انتقال جلسه به روز آزاد" defaultValue="" onChange={e=>{
              const to=e.target.value;e.target.value=''
              if(to&&confirm('انتقال جلسه به '+label(to)+'؟'))apply(()=>change(work,row.id,to,today))
            }}><option value="">انتقال به روز آزاد…</option>{targets.map(d=><option key={d} value={d}>{label(d)}</option>)}</select>}
            <button className="text-btn" onClick={()=>apply(()=>change(work,row.id,null,today))}>رد کردن جلسهٔ {label(selected)}</button>
          </>}
          {skipped&&selected>=today&&!blocked(selected)&&<button onClick={()=>apply(()=>change(work,skipped.id,selected,today))}>بازگرداندن جلسهٔ ردشده</button>}
          <button className="text-btn" onClick={()=>{
            if(confirm('به برنامهٔ عادی برگردی؟ سوابق و برنامه‌های دستی می‌مانند.')){
              const next={...work};delete next.program;save(next)
            }
          }}>بازگشت به برنامهٔ عادی</button>
        </>}
    </fieldset>
    {work.run&&<p>پس از پایان تمرین می‌توانی دوره را تغییر بدهی.</p>}
    {notice&&<p role="alert">{notice}</p>}
  </details>
}
