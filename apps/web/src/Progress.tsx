import {useMemo,useState} from 'react'
import {workload} from './readiness'
import type {Policy} from './compatibility'
import {report,exerciseSeries,csv,matchedPerformance,type Period} from './analytics'
import {dateKey} from './week'
import type {Exercise} from './catalog'
import type {Work} from './migration'
import {History,lookup as lookupItem} from './Workout'
import './progress.css'

const fa=(n:number)=>n.toLocaleString('fa-IR',{maximumFractionDigits:2})
const date=(d:Date)=>d.toLocaleDateString('fa-IR',{day:'numeric',month:'short'})
const local=(s:string)=>new Date(s+'T12:00:00')
const short=['ش','ی','د','س','چ','پ','ج']
const measures={sets:'ست',volume:'حجم وزنه',duration:'زمان جلسه',sessions:'جلسه',reps:'تکرار'}
type Metric=keyof typeof measures
const unit=(k:Metric)=>k==='duration'?'دقیقه':k==='volume'?'کیلوگرم':measures[k]
const format=(n:number,k:Metric)=>fa(k==='duration'?n/60:n)
const trend=(n:number,old:number)=>old===0?'بدون مبنای مقایسه':n===old?'بدون تغییر':
  fa(Math.abs(n-old)*100/old)+'٪ '+(n>old?'بیشتر':'کمتر')
type Move=ReturnType<typeof exerciseSeries>[number]
const series={peak:'بیشترین وزنه (کیلوگرم)',bestReps:'بیشترین تکرار در یک ست',volume:'حجم وزنه (کیلوگرم)',sets:'تعداد ست',seconds:'زمان حرکت (ثانیه)'}
type Series=keyof typeof series
function Movement({move,previous,open}:{move:Move,previous?:Move,open:(d:Date)=>void}){
  const [mode,set]=useState<Series>(move.total.peak?'peak':move.total.timed?'seconds':'bestReps')
  const days=move.days.filter(d=>mode==='seconds'?d.timed>d.missing:mode==='sets'?d.sets:d.reps)
  const points=days.slice(-12)
  const high=days.reduce((best,d)=>Math.max(best,d[mode]),0)
  const old=previous?.days.reduce((best,d)=>Math.max(best,d[mode]),0)
  const first=days[0],last=days.at(-1)
  const x=(i:number)=>points.length===1?150:285-i*270/(points.length-1)
  const y=(v:number)=>100-85*v/(high||1)
  const line=points.map((d,i)=>x(i)+','+y(d[mode])).join(' ')
  return <>
    <select aria-label="شاخص حرکت" value={mode} onChange={e=>set(e.target.value as Series)}>
      {(Object.keys(series) as Series[]).filter(k=>k==='seconds'?move.total.timed:k==='sets'?move.total.sets:
        k==='bestReps'?move.total.reps:move.total.peak).map(k=><option key={k} value={k}>{series[k]}</option>)}
    </select>
    {first&&last?<><div className="report-pair"><div><small>آخرین روز</small><strong>{fa(last[mode])}</strong></div>
      <div><small>بهترین روز بازه</small><strong>{fa(high)}</strong></div>
      <div><small>از اولین روز</small><strong>{days.length>1?<bdi dir="ltr">{last[mode]>first[mode]?'+':''}{fa(last[mode]-first[mode])}</bdi>:'—'}</strong></div></div>
      {old!==undefined&&old>0&&<small>بهترین روز بازه قبل · {fa(old)} · {trend(high,old)}</small>}
      <svg viewBox="0 0 300 115" aria-hidden="true">
        {[15,57,100].map(v=><path key={v} d={'M10 '+v+'H290'} stroke="#ffffff23" strokeDasharray="3 4"/>)}
        <polygon points={x(0)+',100 '+line+' '+x(points.length-1)+',100'} fill="#ff924c18"/>
        <polyline fill="none" stroke="#ff995c" strokeWidth="3" strokeLinejoin="round" points={line}/>
        {points.map((d,i)=><circle key={d.date} cx={x(i)} cy={y(d[mode])} r="4" stroke="#202023" strokeWidth="2" fill="#ffc299"/>)}
      </svg>
      <small>{points.length===1?'برای مشاهده روند، این حرکت را در روز دیگری هم ثبت کن.':
        fa(points.length)+' روز آخر ثبت حرکت · '+date(local(points[0]!.date))+' تا '+date(local(last.date))+' · از راست به چپ'}</small>
      <details><summary>جدول روزانه حرکت</summary><table>
        <thead><tr><th scope="col">روز</th><th scope="col">{series[mode]}</th></tr></thead>
        <tbody>{[...days].reverse().map(d=><tr key={d.date}><th scope="row"><button className="text-btn" onClick={()=>open(local(d.date))}>{date(local(d.date))}</button></th><td>{fa(d[mode])}</td></tr>)}</tbody>
      </table></details>
    </>:<small>برای این شاخص داده‌ای ثبت نشده است.</small>}
    {!!move.total.missing&&<small>زمان واقعی {fa(move.total.missing)} حرکت ثبت نشده و در جمع زمان نیامده است.</small>}
  </>
}

export function Progress({work,rows,now,open,goal,policy}:{policy:Policy,work:Work,rows:Exercise[],now:Date,open:(d:Date)=>void,goal:number}){
  const [length,period]=useState<Period>(7),[offset,back]=useState(0)
  const [metric,measure]=useState<Metric>('sets'),[selected,select]=useState('')
  const today=dateKey(now)
  const data=useMemo(()=>report(work.history,local(today),length,offset),[work.history,today,length,offset])
  const {current:c,previous:p,buckets,entries,first,end}=data
  const moves=useMemo(()=>exerciseSeries(entries,rows),[entries,rows])
  const previousMoves=useMemo(()=>exerciseSeries(data.priorEntries,rows),[data,rows])
  const move=moves.find(x=>String(x.id)===selected)??moves[0]
  const loads=useMemo(()=>workload(entries,policy),[entries,policy])
  const priorLoads=useMemo(()=>workload(data.priorEntries,policy),[data,policy])
  const item=move&&lookupItem(rows,move.id)
  const comparison=item&&matchedPerformance(entries,item)
  const latest=comparison?.latest,prior=comparison?.prior
  const peak=Math.max(1,...buckets.flatMap(b=>[b.current[metric],b.previous[metric]]))
  function exportReport(){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([csv(entries,rows)],{type:'text/csv;charset=utf-8'}))
    a.download='HamSet-'+dateKey(first)+'-'+dateKey(end)+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  return <div className="reports">
    <div className="report-period">{([7,28,84] as const).map(n=><button key={n} aria-pressed={n===length}
      onClick={()=>{period(n);back(0)}}>{n===7?'هفته':fa(n/7)+' هفته'}</button>)}</div>
    <div className="week-controls">
      <button aria-label="بازه قبل" onClick={()=>back(offset+1)}>›</button>
      <strong>{date(first)} تا {date(end)}</strong>
      <button aria-label="بازه بعد" disabled={!offset} onClick={()=>back(offset-1)}>‹</button>
    </div>
    {offset>0&&<button className="text-btn" onClick={()=>back(0)}>بازگشت به بازه جاری</button>}
    <div className="metrics">
      <div><strong>{fa(c.fullDays)}{length===7&&!offset&&goal?' از '+fa(goal):''}</strong><small>روز کامل</small></div>
      <div><strong>{fa(c.sets)}</strong><small>ست ثبت‌شده</small></div>
      <div><strong>{fa(Math.floor(c.duration/60))}</strong><small>دقیقه تمرین</small></div>
    </div>
    <section className="report-card">
      <div className="section-title"><h2>روند تمرین</h2>
        <select aria-label="شاخص نمودار" value={metric} onChange={e=>measure(e.target.value as Metric)}>
          {(Object.keys(measures) as Metric[]).map(k=><option key={k} value={k}>{measures[k]}</option>)}
        </select>
      </div>
      <div className="report-total" aria-live="polite"><strong>{format(c[metric],metric)}</strong> {unit(metric)}
        <small>{trend(c[metric],p[metric])} · بازه قبل {format(p[metric],metric)} {unit(metric)}</small></div>
      <div className="weekly-chart compare-chart"><div>{buckets.map((b,i)=>
        <button key={i} disabled={b.future} aria-label={date(b.first)+'، '+format(b.current[metric],metric)+' '+unit(metric)}
          onClick={()=>open(b.first)}>
          <span><i style={{height:100*b.current[metric]/peak+'%'}}/><i style={{height:100*b.previous[metric]/peak+'%'}}/></span>
          <small>{length===7?short[i]:fa(i+1)}</small>
        </button>)}</div></div>
      <small className="report-key"><i/> {length===7?'روزهای هفته':'هفته‌های بازه'} <i/> دوره قبل</small>
      <small>مقایسه با {date(data.prior)} تا {date(data.priorEnd)} · با لمس ستون، تقویم باز می‌شود.</small>
      {!entries.length&&<p>در این بازه جلسه‌ای ثبت نشده است.</p>}
      <details><summary>جدول مقایسه · {unit(metric)}</summary>
        <table><thead><tr><th scope="col">{length===7?'روز':'شروع هفته'}</th><th scope="col">بازه انتخابی</th><th scope="col">قبلی</th></tr></thead>
          <tbody>{buckets.filter(b=>!b.future).map(b=><tr key={dateKey(b.first)}><th scope="row">{date(b.first)}</th>
            <td>{format(b.current[metric],metric)}</td><td>{format(b.previous[metric],metric)}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
    <section className="report-card"><h2>عملکرد در این بازه</h2>
      <div className="report-pair"><div><strong>{fa(c.complete)}</strong><small>جلسه کامل</small></div>
        <div><strong>{fa(c.sessions-c.complete)}</strong><small>جلسه ناتمام</small></div>
        <div><strong>{fa(c.days)}</strong><small>روز فعال</small></div></div>
      <small>حجم وزنه · {fa(c.volume)} کیلوگرم</small>
      <small>مجموع تکرارها · {fa(c.reps)}</small>
      <small>زمان ثبت‌شده حرکات زمان‌دار · {fa(c.seconds)} ثانیه</small>
      <details><summary>روش محاسبه</summary>
        <small>هر جلسه به تاریخ شروع آن تعلق دارد. ثبت‌های جلسات ناتمام هم حساب می‌شوند. زمان جلسه شامل استراحت است. حجم وزنه از مجموع وزن ثبت‌شده ضرب در تکرار هر ست به دست می‌آید. حرکات زمان‌دار در حجم و تکرار حساب نمی‌شوند. گرم و سرد کردن ست نیستند.</small>
      </details>
    </section>
    {entries.length>0&&<details className="report-card">
      <summary>حجم تمرین هر عضله</summary>
      <small>تعداد ست مستقیم در بازهٔ انتخابی و بازهٔ قبل. ست‌های کمکی جدا هستند. ستون ناقص بخشی از ست‌های مستقیم است.</small>
      <table><thead><tr>{['عضله','مستقیم','قبل','کمکی','ناقص'].map(x=><th key={x} scope="col">{x}</th>)}</tr></thead>
        <tbody>{loads.map((m,i)=><tr key={m.label}><th scope="row">{m.label}</th>
          <td>{fa(m.direct)}</td><td>{fa(priorLoads[i]!.direct)}</td><td>{fa(m.assists)}</td><td>{fa(m.partial)}</td></tr>)}</tbody>
      </table>
      <small>یک حرکت می‌تواند چند عضله را درگیر کند. فقط حرکات دارای نگاشت ریکاوری لحاظ شده‌اند.</small>
    </details>}
    {work.run&&<small>تمرین در حال اجرا پس از پایان جلسه به گزارش اضافه می‌شود.</small>}
    {move&&<section className="report-card exercise-report"><h2>پیشرفت هر حرکت</h2>
      <select aria-label="انتخاب حرکت گزارش" value={String(move.id)} onChange={e=>select(e.target.value)}>
        {moves.map(x=><option key={x.id} value={String(x.id)}>{x.title}</option>)}
      </select>
      {latest&&prior?<p className="matched-lift">
        {latest.seconds?fa(latest.seconds)+' ثانیه هدف هر ست':latest.kg?fa(latest.kg)+' کیلوگرم':'وزن بدن'} · {fa(latest.sets)} ست در هر دو جلسه
        <br/>{date(local(prior.date))} · {fa(prior.value)} {latest.seconds?'ثانیه':'تکرار'} تا {date(local(latest.date))} · {fa(latest.value)} {latest.seconds?'ثانیه':'تکرار'}
        <br/>{trend(latest.value,prior.value)} در {latest.seconds?'زمان واقعی ثبت‌شده':'تکرارهای ثبت‌شده'}
        {latest.rir!==undefined&&<small>تکرار ذخیره در ست آخر · {fa(latest.rir)}</small>}
      </p>:!!comparison?.samples.length&&<small>برای مقایسه، دو جلسهٔ کامل در روزهای متفاوت با تعداد ست و وزنه یا زمان هدف برابر لازم است.</small>}
      <Movement key={String(move.id)+'-'+length+'-'+offset} move={move} previous={previousMoves.find(x=>x.id===move.id)} open={open}/>
    </section>}
    {!!entries.length&&<>
      <button className="edit-plan" onClick={exportReport}>دانلود گزارش این بازه (CSV)</button>
      <small>فایل خصوصی است. زمان هر جلسه فقط در ردیف اول آن درج می‌شود.</small>
      {entries.length!==work.history.length&&<History work={{...work,history:entries}} rows={rows}/>}
    </>}
  </div>
}
