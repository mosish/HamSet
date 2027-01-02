import {useState} from 'react'
import {search,type Exercise} from './catalog'
import {assistance} from './coaching'
import {perSide} from './foundation'
import {logPast,timedEntry,type LogRow} from './logPast'
import type {Work} from './migration'

type Props={work:Work,date:string,today:string,rows:Exercise[],busy:boolean,save:(next:Work)=>Promise<boolean>}
export function PastSession({work,date,today,rows,busy,save}:Props){
  const [query,searchFor]=useState('')
  const [minutes,duration]=useState('')
  const [entries,set]=useState<LogRow[]>([])
  const [error,warn]=useState('')
  const matches=search(rows.filter(x=>!x.archived),query)
  async function submit(){
    if(busy)return
    warn('')
    let next:Work
    try{next=logPast(work,date,today,minutes,entries)}
    catch{warn('تعداد ست، تکرار، وزنه و مدت تمرین را بررسی کن. مجموع زمان حرکت‌ها نباید بیشتر از زمان جلسه باشد.');return}
    if(!await save(next))warn('جلسه ذخیره نشد. دوباره تلاش کن.')
  }
  return <details className="past-log">
    <summary>ثبت تمرین گذشته</summary>
    <form onSubmit={e=>{e.preventDefault();void submit()}}>
      <small>فقط حرکت‌هایی را که انجام دادی وارد کن. برای وزنه یا تکرار متفاوت، همان حرکت را دوباره اضافه کن.</small>
      <label>مدت جلسه به دقیقه<input inputMode="numeric" required value={minutes} onChange={e=>duration(e.target.value)}/></label>
      {entries.map(({item,...values},i)=>{
        const timed=timedEntry(item),mode=assistance(item.id)
        const field=(key:keyof typeof values,label:string)=><label>{label}<input required={key!=='reserve'}
          inputMode={key==='weight'?'decimal':'numeric'} value={values[key]}
          onChange={e=>set(entries.map((v,j)=>j===i?{...v,[key]:e.target.value}:v))}/></label>
        return <fieldset key={i}>
          <legend>{item.title}</legend>
          <div className="past-fields">
            {field('sets','تعداد ست')}
            {field('amount',timed?'ثانیه در هر ست':perSide(item.id)?'تکرار هر سمت':'تکرار در هر ست')}
            {!timed&&mode!=='band'&&field('weight',mode==='machine'?'کمک دستگاه (کیلوگرم)':'وزنه به کیلوگرم')}
            {!timed&&field('reserve','تکرار ذخیرهٔ ست آخر (اختیاری)')}
          </div>
          <button type="button" className="text-btn" onClick={()=>set(entries.filter((_,j)=>i!==j))}>حذف حرکت</button>
        </fieldset>
      })}
      <label>جست‌وجوی حرکت برای ثبت<input type="search" value={query} onChange={e=>searchFor(e.target.value)}/></label>
      {query.trim()&&<div className="past-results">
        {matches.length?matches.map(item=><button key={item.id} type="button" onClick={()=>{
          set([...entries,{item,sets:'1',amount:'',weight:'0',reserve:''}]);searchFor('');warn('')
        }}>{item.title}</button>):<small>حرکتی پیدا نشد.</small>}
      </div>}
      {error&&<small role="alert">{error}</small>}
      <button className="past-save" disabled={busy||!entries.length||!!query.trim()}>ذخیره در سوابق تمرین</button>
    </form>
  </details>
}
