import {useState} from 'react'
import type {Exercise} from './catalog'
import type {Work} from './migration'
import {change,closeCycle,suggestDays,enroll,endOf,locked,programWeeks,effectiveSlots,type Program} from './program'
import {dateKey,shift} from './week'
import {cycleReport,splitFor} from './foundation'
import {days} from './questionnaire'

const statuses={other:'تمرین خارج از دوره',skipped:'ردشده',running:'در حال اجرا',complete:'کامل',partial:'ناقص',manual:'برنامهٔ دستی',missed:'بدون ثبت',pending:'در برنامه'}
const label=(key:string)=>new Date(key+'T12:00:00').toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long'})
type Props={catalog:Exercise[],work:Work,now:Date,selected:string,level?:number,returning?:boolean,schedule?:number[],busy:boolean,save:(next:Work)=>void}

export function ProgramPanel({catalog,work,now,selected,level,returning,schedule,busy,save}:Props){
  const [renew,setRenew]=useState(false)
  const [picked,setPicked]=useState<number[]>()
  const chosen=(picked??schedule??[]).filter(i=>schedule?.includes(i))
  const [notice,setNotice]=useState('')
  const p=work.program,today=dateKey(now),rows=p?effectiveSlots(work,p):[]
  const result=p?.id==='foundation'&&today>endOf(p)?cycleReport(work,rows,catalog):undefined
  const daysLimit=result&&p&&result.percent<60?Math.max(1,p.days.length-1):
    returning||level===0?2:level===1?3:4
  const suggested=suggestDays(work,now,schedule??[],daysLimit)
  const blockedCount=(!p||renew)?Array.from({length:28},(_,i)=>shift(now,i))
    .filter(d=>chosen.includes((d.getDay()+1)%7)&&locked(work,dateKey(d))).length:0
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
      {!p||renew&&result?<><h3>{p?'دورهٔ بعدی پایهٔ قدرت':'پایهٔ قدرت'}</h3>
        {p&&<button className="text-btn" onClick={()=>setRenew(false)}>بازگشت به نتیجهٔ دوره</button>}
        <p>سه هفته برای شناخت توان فعلی و افزایش تدریجی تکرارها و یک هفتهٔ سبک‌تر. سطح، مدت، تجهیزات و اولویت عضلات از پروفایل خوانده می‌شوند.</p>
        <small>این دوره برای بزرگسالان سالم طراحی شده است. برآورد ریکاوری جای ارزیابی آسیب یا مجوز پزشکی را نمی‌گیرد.</small>
        <p>حداکثر چهار روز تمرین قدرتی انتخاب کن. سایر روزها برای استراحت یا فعالیت سبک آزادند. برنامه‌های دستی حفظ می‌شوند.</p>
        {suggested.length>0&&<div className="cycle-suggestion">
          <strong>پیشنهاد هم‌ست · {suggested.map(i=>days[i]).join('، ')}</strong>
          <small>{result&&result.percent<60?'با توجه به تعداد جلسه‌های کامل دورهٔ قبل':'براساس سطح و روزهای پروفایل'}، با در نظر گرفتن فاصلهٔ جلسه‌ها و تاریخ‌های پر.</small>
          <button type="button" className="text-btn" onClick={()=>setPicked(suggested)}>انتخاب روزهای پیشنهادی</button>
        </div>}
        {schedule?.map(i=><label key={i} className="answer"><input type="checkbox" checked={chosen.includes(i)}
          onChange={e=>setPicked(e.target.checked?[...chosen,i]:chosen.filter(d=>d!==i))}/>{days[i]}</label>)}
        {!!blockedCount&&<p role="status">{fa(blockedCount)} تاریخ از قبل برنامه یا سابقه دارد. این روزها جایگزین نمی‌شوند.</p>}
        {chosen.length>4&&<p>تعداد روزهای تمرین را به چهار روز یا کمتر برسان.</p>}
        {chosen.length===1&&<p>جلسه‌های تمام‌بدن الف و ب هر هفته جابه‌جا می‌شوند. اگر امکانش را داری، دو روز تمرین در هفته انتخاب کن.</p>}
        {schedule?.length?<button disabled={!chosen.length||chosen.length>4} onClick={()=>{apply(()=>enroll(p?closeCycle(work,today):work,today,chosen,'foundation'));setRenew(false)}}>شروع دوره · {chosen.map(i=>days[i]).join('، ')}</button>:<p>ابتدا روزهای تمرین و محدودیت‌ها را در پروفایل بررسی کن.</p>}</>:
        <>{p.id==='foundation'&&<><h3>پایهٔ قدرت</h3>
          <p>{p.days.length===4?'بالاتنه و پایین‌تنه':'تمام‌بدن الف و ب'} · {p.days.map(i=>days[i]).join('، ')}</p>
          <small>هفتهٔ اول آشنایی، دوم تثبیت، سوم پیشرفت و چهارم کاهش فشار. روزهای انتخابی دوره ثابت می‌مانند.</small>
          </>}<p>{label(p.start)} تا {label(endOf(p))} · {today>endOf(p)?'پایان دوره':'برای تغییر جلسه، روز آن را در تقویم انتخاب کن.'}</p>
          {result&&<section aria-label="نتیجهٔ دورهٔ من">
            <h3>نتیجهٔ دورهٔ من</h3>
            <p>{result.complete.toLocaleString('fa-IR')} از {rows.length.toLocaleString('fa-IR')} جلسه کامل · {result.partial.toLocaleString('fa-IR')} ناقص · {result.percent.toLocaleString('fa-IR')}٪ تکمیل</p>
            <p>{result.sets.toLocaleString('fa-IR')} ست · {result.minutes.toLocaleString('fa-IR')} دقیقه · حجم وزنه {result.volume.toLocaleString('fa-IR')} کیلوگرم</p>
            <p>{result.better.toLocaleString('fa-IR')} حرکت با زمان ثبت‌شده یا تکرار بیشتر از {result.compared.toLocaleString('fa-IR')} حرکت قابل مقایسه با تعداد ست و شرایط یکسان</p>
            <strong>پیشنهاد دورهٔ بعد</strong><p>{result.advice}</p>
            <small>گزارش در بخش پیشرفت می‌ماند. فشار تمرین خودکار افزایش پیدا نمی‌کند.</small>
            <button type="button" onClick={()=>{setPicked(undefined);setRenew(true)}}>تنظیم دورهٔ بعدی</button>
          </section>}
          <details>
            <summary>گزارش چهار هفته</summary>
            <small>{p.id==='foundation'?'فقط تمرین‌های شروع‌شده از جلسهٔ همان روز دوره حساب می‌شوند.':'وضعیت بر اساس ثبت‌های هر تاریخ است.'} جلسهٔ جابه‌جاشده در هفتهٔ اصلی می‌ماند.</small>
            {programWeeks(work,today).map((week,i)=><details key={i}>
              <summary>هفتهٔ {(i+1).toLocaleString('fa-IR')} · {week.filter(r=>r.status==='complete').length.toLocaleString('fa-IR')} از {week.length.toLocaleString('fa-IR')} روز کامل</summary>
              <ul>{week.map(r=><li key={r.id}>{p.id==='foundation'?({A:'الف',B:'ب',upper:'بالاتنه',lower:'پایین‌تنه'}[splitFor(r,rows,p.days.length)]+' · '):''}{label(r.original)}{r.date&&r.date!==r.original?' به '+label(r.date):''} · {statuses[r.status]}</li>)}</ul>
            </details>)}
          </details>
          {row&&<p>{label(selected)} · هفتهٔ {row.week.toLocaleString('fa-IR')}</p>}
          {row&&(selected>=today||p.id==='foundation'&&targets.length>0)&&!locked(work,selected)&&<>
            {selected<today&&<p>جلسه ثبت نشده است. می‌توانی آن را به یک روز آزاد منتقل کنی.</p>}
            {targets.length>0&&<select key={row.id+selected} aria-label="انتقال جلسه به روز آزاد" defaultValue="" onChange={e=>{
              const to=e.target.value;e.target.value=''
              if(to&&confirm('انتقال جلسه به '+label(to)+'؟'))apply(()=>change(work,row.id,to,today))
            }}><option value="">انتقال به روز آزاد…</option>{targets.map(d=><option key={d} value={d}>{label(d)}</option>)}</select>}
            {selected>=today&&<button className="text-btn" onClick={()=>apply(()=>change(work,row.id,null,today))}>رد کردن جلسهٔ {label(selected)}</button>}
          </>}
          {skipped&&p.id==='foundation'&&targets.length>0&&(selected<today||blocked(selected))&&
            <select aria-label="بازگرداندن جلسه در روز آزاد" value="" onChange={event=>{
              const to=event.target.value
              if(to&&confirm('بازگرداندن جلسه برای '+label(to)+'؟'))apply(()=>change(work,skipped.id,to,today))
            }}><option value="">بازگرداندن جلسه در روز آزاد…</option>
              {targets.map(d=><option key={d} value={d}>{label(d)}</option>)}
            </select>}
          {skipped&&selected>=today&&!blocked(selected)&&<button onClick={()=>apply(()=>change(work,skipped.id,selected,today))}>بازگرداندن جلسهٔ ردشده</button>}
          <button className="text-btn" onClick={()=>{
            if(confirm('به برنامهٔ عادی برگردی؟ سوابق و برنامه‌های دستی می‌مانند.')){
              apply(()=>closeCycle(work,today))
            }
          }}>بازگشت به برنامهٔ عادی</button>
        </>}
    </fieldset>
    {work.run&&<p>پس از پایان تمرین می‌توانی دوره را تغییر بدهی.</p>}
    {notice&&<p role="alert">{notice}</p>}
  </details>
}

const fa=(n:number)=>n.toLocaleString('fa-IR',{maximumFractionDigits:1})
function CycleDetails({catalog,program,work,closed}:{catalog:Exercise[],program:Program,work:Work,closed?:string}){
  const rows=effectiveSlots(work,program),report=cycleReport(work,rows,catalog)
  const early=closed&&closed<endOf(program)
  const end=early?closed:endOf(program)
  const full=(key:string)=>new Date(key+'T12:00:00').toLocaleDateString('fa-IR',{year:'numeric',month:'long',day:'numeric'})
  return <details className="cycle-result" open={!closed}>
    <summary>{!closed?'دورهٔ جاری':early?'پایان زودهنگام':'دورهٔ گذشته'} · {full(program.start)}</summary>
    <p>{full(program.start)} تا {full(end)} · {fa(report.complete)} از {fa(rows.length)} جلسه کامل</p>
    <progress aria-label="جلسه‌های کامل دوره" value={report.complete} max={rows.length}/>
    <div className="cycle-table">
      <table>
        <caption>عملکرد هفتگی پایهٔ قدرت</caption>
        <thead><tr>{['هفته','کامل','ناقص','ردشده','ست','دقیقه'].map(k=><th key={k} scope="col">{k}</th>)}</tr></thead>
        <tbody>{report.weeks.map(r=><tr key={r.week}><th scope="row">{fa(r.week)}</th>
          <td>{fa(r.complete)}</td><td>{fa(r.partial)}</td><td>{fa(r.skipped)}</td><td>{fa(r.sets)}</td><td>{fa(r.minutes)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p>{fa(report.reps)} تکرار · حجم وزنه {fa(report.volume)} کیلوگرم · {fa(report.seconds)} ثانیه حرکت زمان‌دار</p>
    <small>هر جلسه در هفتهٔ اصلی دوره حساب می‌شود. در گزارش تقویمی تاریخ شروع واقعی ملاک است. مجموع ست‌ها شامل تمرین‌های ناقص هم هست.</small>
    {closed&&<p>{early?'دوره پیش از پایان چهار هفته بسته شده است.':report.advice}</p>}
  </details>
}
export function CycleHistory({work,catalog}:{work:Work,catalog:Exercise[]}){
  const past=Object.entries(work.pastCycles??{}).sort(([,a],[,b])=>b.closed.localeCompare(a.closed))
  const current=work.program?.id==='foundation'?work.program:undefined
  if(!current&&!past.length)return null
  return <section className="session-list cycle-history">
    <h2>دوره‌های من</h2>
    {current&&<CycleDetails catalog={catalog} program={current} work={work}/>}
    {past.map(([id,item])=><CycleDetails catalog={catalog} key={id} {...item} work={work}/>)}
  </section>
}
