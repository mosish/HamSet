import {ImportBackup,downloadBackup} from './ImportBackup'
import {validateWork} from './migration'
import type {RecordV1} from './profileStore'
import {useEffect,useMemo,useState} from 'react'
import type {Exercise} from './catalog'
import {questionnaire,days,type Field} from './questionnaire'
import {mandatory,valid,profileStore,preparePlan,type Answers} from './profileStore'
import {planDay,type Groups} from './planner'
import groups from './groups.generated.json'
import {imageUrl} from './Media'

const fa=(n:number)=>n.toLocaleString('fa-IR')
const failure='ذخیره انجام نشد. دسترسی مرورگر به حافظه را بررسی کنید و دوباره تلاش کنید.'
function Question({field,values}:{field:Field,values:string[]}){
  const [key,title,options,multi]=field
  const required=mandatory.includes(key)
  const label=title+(required?' *':'')
  if(typeof options==='object'){
    const list=Object.entries(options)
    const choices=list.map(([id,text])=><label key={id}>
      <input type={multi?'checkbox':'radio'} name={key} value={id} defaultChecked={values.includes(id)} required={!multi&&required}/>{text}
    </label>)
    return list.length>15?<details><summary>{label}</summary>{choices}</details>:<fieldset><legend>{label}</legend>{choices}</fieldset>
  }
  return <label className="answer">{label}<input name={key} required={required} defaultValue={values[0]} maxLength={300}
    type={options===undefined?'text':'number'} min={options} max={typeof multi==='number'?multi:undefined}
    step={['min','age','frequency','daily','quality','stress','energy'].includes(key)?1:'any'}/></label>
}
export function Profile({rows,select}:{rows:Exercise[],select:(x:Exercise)=>void}){
  const pages=useMemo(()=>questionnaire(Object.fromEntries(rows.filter(r=>typeof r.id==='number'&&r.group!==10).map(r=>[r.id,r.title]))),[rows])
  const [record,setRecord]=useState<RecordV1>()
  const saved=record?.answers
  const ids=useMemo(()=>new Set(rows.flatMap(r=>r.legacyId?[r.id,r.legacyId]:[r.id])),[rows])
  const [draft,setDraft]=useState<Answers>({})
  const [step,go]=useState(-1)
  const [busy,setBusy]=useState(true)
  const [error,warn]=useState('')
  const [blocked,block]=useState(false)
  const [remove,confirmRemove]=useState(false)
  useEffect(()=>{
    profileStore('read').then(value=>{
      if(value===undefined)return
      const record=value
      if(record?.version!==1||!record.answers||!valid(pages.flatMap(p=>p[1]),record.answers))throw Error()
      if(record.work!==undefined)validateWork(record.work,ids)
      setRecord(record)
    }).catch(()=>{block(true);warn('خواندن پروفایل ممکن نیست. برای حفظ اطلاعات، ذخیره غیرفعال شد.')}).finally(()=>setBusy(false))
  },[pages,ids])
  function move(n:number){warn('');go(n);window.scrollTo(0,0)}
  async function persist(clear=false,imported?:RecordV1){
    setBusy(true)
    try{
      const value=await profileStore(clear?'delete':'save',record,imported??{...record,version:1,answers:draft})
      setRecord(value);setDraft({});confirmRemove(false);move(-1)
    }catch{warn(clear?"حذف انجام نشد. دوباره تلاش کنید.":failure)}finally{setBusy(false)}
  }
  const alert=error&&<p role="alert" ref={el=>el?.scrollIntoView({block:"center"})}>{error}</p>
  if(blocked)return alert
  if(step>=0){
    const page=pages[step]
    const collect=(form:HTMLFormElement)=>{
      const data=new FormData(form),next={...draft}
      for(const [key] of page?.[1]??[])next[key]=data.getAll(key).map(v=>String(v).trim()).filter(Boolean)
      return next
    }
    return <form className="intake" autoComplete="off" key={step} onSubmit={e=>{
      e.preventDefault()
      if(!page){void persist();return}
      const next=collect(e.currentTarget)
      if(!valid(page[1],next)){warn('پاسخ‌های الزامی و روزهای تمرین را بررسی کنید.');return}
      setDraft(next);move(step+1)
    }}>
      <small>مرحله {fa(step+1)} از {fa(pages.length+1)}</small>
      <progress value={step+1} max={pages.length+1}/>
      <h2>{page?.[0]??'مرور و ذخیره'}</h2>
      {page?<><small>موارد ستاره‌دار الزامی‌اند. بقیه را می‌توانید خالی بگذارید.</small>
        {page[1].map(f=><Question key={f[0]} field={f} values={draft[f[0]]??[]}/>)}</>:
        <><p>پاسخ‌ها فقط در این مرورگر ذخیره می‌شوند. در دستگاه مشترک دیگران می‌توانند آن‌ها را ببینند.</p>
         {pages.map(([title,fields],i)=><details key={title}><summary>{title}</summary>
          {fields.map(([k,label,options])=>draft[k]?.length?<div key={k}>{label} · {draft[k].map(v=>typeof options==='object'?Object.entries(options).find(([id])=>id===v)?.[1]:v).join('، ')}</div>:null)}
          <button type="button" onClick={()=>move(i)}>ویرایش {title}</button></details>)}</>}
      {alert}
      <button disabled={busy}>{page?'ادامه':'ذخیره و نمایش برنامه'}</button>
      <div className="controls">
        {step>0&&<button type="button" disabled={busy} onClick={e=>{setDraft(collect(e.currentTarget.form!));move(step-1)}}>قبلی</button>}
        <button type="button" disabled={busy} onClick={()=>{setDraft({});move(-1)}}>انصراف</button>
      </div>
    </form>
  }
  if(busy)return <p>در حال بررسی پروفایل…</p>
  const plan=saved&&preparePlan(groups as unknown as Groups,saved)
  return <section className="intake">
    <h2>{saved?'برنامه هفتگی '+(saved.name?.[0]??'من'):'ساخت پروفایل تمرینی'}</h2>
    {!saved&&<p>با پاسخ به پرسش‌ها، پیش‌نویس برنامهٔ هفتگی خود را ببینید. اطلاعات فقط روی همین مرورگر می‌ماند.</p>}
    {alert}
    <button onClick={()=>{setDraft(saved??{});confirmRemove(false);move(0)}}>{saved?'ویرایش پروفایل':'شروع پرسش‌نامه'}</button>
    {!saved&&<ImportBackup fields={pages.flatMap(p=>p[1])} ids={ids} save={data=>persist(false,data)}/>}
    {record?.work?.source&&<button onClick={()=>downloadBackup(record.work!.source!)}>دریافت فایل اصلی انتقال</button>}
    {saved&&(plan?<><small>پیش‌نویس بر اساس روزها، زمان، سطح، هدف، تجهیزات و ترجیحات انتخابی است. متن آزاد و اطلاعات پزشکی تحلیل نمی‌شوند. استراحت فرضی ۶۰ ثانیه است.</small>
      {days.map((day,i)=>{
        const d=planDay(plan.choices,plan.prefs,i)
        if(d.off)return null
        return <section key={day}><h3>{day} · {fa(plan.prefs.min)} دقیقه</h3>
          {!d.ids.length&&<p>با این گزینه‌ها حرکتی پیدا نشد. تجهیزات و ترجیحات را بررسی کنید.</p>}
          {d.ids.map(id=>{
            const x=rows.find(r=>r.id===id)!
            return <button className="entry" key={id} onClick={()=>select(x)}>
              <img src={imageUrl(x)} alt="" loading="lazy"/><div>{x.title}<small>{fa(d.sets)} ست · {fa(d.reps)} تکرار</small></div>
            </button>
          })}</section>
      })}</>:<p>به دلیل محدودیت ثبت‌شده یا درخواست شما، پیشنهاد خودکار تا بررسی متوقف است.</p>)}
    {saved&&<div className="controls">{remove?<><small>برنامه‌ها، سوابق و نسخه اصلی انتقال هم از این مرورگر حذف می‌شوند.</small><button onClick={()=>persist(true)}>تأیید حذف پروفایل</button><button onClick={()=>confirmRemove(false)}>لغو</button></>:<button onClick={()=>confirmRemove(true)}>حذف پروفایل محلی</button>}</div>}
  </section>
}
