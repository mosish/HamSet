import {Workout,History,lookup} from './Workout'
import {begin} from './session'
import {empty,type Work,type Plan} from './migration'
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
export function Profile({rows,select,playing,setPlaying,owner,setSetup}:{owner:string,setSetup:(v:boolean)=>void,playing:boolean,setPlaying:(b:boolean)=>void,rows:Exercise[],select:(x:Exercise)=>void}){
  const pages=useMemo(()=>questionnaire(Object.fromEntries(rows.filter(r=>typeof r.id==='number'&&r.group!==10).map(r=>[r.id,r.title]))),[rows])
  const [record,setRecord]=useState<RecordV1>()
  const saved=record?.answers
  const ids=useMemo(()=>new Set(rows.flatMap(r=>r.legacyId?[r.id,r.legacyId]:[r.id])),[rows])
  const [draft,setDraft]=useState<Answers>({})
  const [step,go]=useState(-1)
  const [reviewing,review]=useState(false)
  const [busy,setBusy]=useState(true)
  const [error,warn]=useState('')
  const [blocked,block]=useState(false)
  const [remove,confirmRemove]=useState(false)
  useEffect(()=>{
    profileStore(owner,'read').then(value=>{
      if(value===undefined){
        if(owner!=='local')go(0)
        return
      }
      const record=value
      if(record?.version!==1||!record.answers||!valid(pages.flatMap(p=>p[1]),record.answers))throw Error()
      if(record.work!==undefined)validateWork(record.work,ids)
      setRecord(record);setSetup(false)
    }).catch(()=>{block(true);warn('خواندن پروفایل ممکن نیست. برای حفظ اطلاعات، ذخیره غیرفعال شد.')}).finally(()=>setBusy(false))
  },[pages,ids,owner,setSetup])
  function move(n:number){if(n<0||n===pages.length)review(false);warn('');go(n);window.scrollTo(0,0)}
  async function persist(clear=false,imported?:RecordV1){
    setBusy(true)
    try{
      const value=await profileStore(owner,clear?'delete':'save',record,imported??{...record,version:1,answers:draft})
      setRecord(value);setDraft({});confirmRemove(false)
      const required=owner!=='local'&&!value
      setSetup(required);move(required?0:-1)
    }catch{warn(clear?"حذف انجام نشد. دوباره تلاش کنید.":failure)}finally{setBusy(false)}
  }
  useEffect(()=>{
    if(step>=0)document.querySelector<HTMLElement>('.survey h2')?.focus({preventScroll:true})
  },[step])
  const [writing,lock]=useState(false)
  const work=record?.work??empty()
  function showPlayer(on:boolean){setPlaying(on);window.scrollTo(0,0)}
  async function commit(next:Work,exit=false){
    if(!record||writing)return
    lock(true);warn('')
    try{
      validateWork(next,ids)
      const value=await profileStore(owner,'save',record,{...record,work:next})
      setRecord(value)
      showPlayer(Boolean(next.run)&&!exit)
    }catch{warn('ثبت نشد. فضای ذخیره‌سازی را بررسی کنید. اگر در تب دیگری تغییری داده‌اید، صفحه را تازه کنید.')}
    finally{lock(false)}
  }
  function start(p:Plan){
    if(work.run||writing)return
    const timed=(id:Plan['ids'][number])=>id===551||['cardio','sports'].includes(lookup(rows,id)?.part??'')
    void commit(begin(work,p,timed,Date.now()))
  }
  if(playing&&work.run)return <Workout rows={rows} work={work} run={work.run} commit={commit} close={()=>showPlayer(false)} busy={writing} error={error}/>
  const alert=error&&<p role="alert" ref={el=>el?.scrollIntoView({block:"center"})}>{error}</p>
  if(blocked)return alert
  if(step>=0&&!busy){
    const page=pages[step]
    const primary=[
      ['name','age','height','weight'],['level','status'],['lift0','lift1','lift2','cardio'],['goal','timeframe'],
      ['days','min','home','gear'],['risk','hold'],['sleep','quality','stress'],['balance','protein'],['style','like','avoid']
    ][step]??[]
    const visible=page?.[1].filter(([key])=>primary.includes(key))??[]
    const extra=page?.[1].filter(([key])=>!primary.includes(key))??[]
    const renderField=(f:Field)=><Question key={f[0]} field={f} values={draft[f[0]]??[]}/>

    const collect=(form:HTMLFormElement)=>{
      const data=new FormData(form),next={...draft}
      for(const [key] of page?.[1]??[])next[key]=data.getAll(key).map(v=>String(v).trim()).filter(Boolean)
      return next
    }
    return <form className="intake survey" autoComplete="off" key={step} onSubmit={e=>{
      e.preventDefault()
      if(!page){void persist();return}
      const next=collect(e.currentTarget)
      if(!valid(page[1],next)){warn('پاسخ‌های الزامی و روزهای تمرین را بررسی کنید.');return}
      setDraft(next);move(reviewing?pages.length:step+1)
    }}>
      <div className="eyebrow">مرحله {fa(step+1)} از {fa(pages.length+1)}</div>
      <progress aria-label="پیشرفت پرسش‌نامه" value={step+1} max={pages.length+1}/>
      <h2 tabIndex={-1}>{page?.[0]??'مرور و ذخیره'}</h2>
      <p className="subhead">{['دوست داری چی صدات کنیم؟','تمرین‌های قبلی‌ات را بهتر بشناسیم.','وزنه و تکرار تقریبی هم کافی است.','با چه هدفی تمرین می‌کنی؟','چه روزهایی و کجا تمرین می‌کنی؟','اگر مطمئن نیستی، توقف پیشنهادها را انتخاب کن.','معمولاً بعد از تمرین چطور استراحت می‌کنی؟','هر قدر راحتی درباره تغذیه‌ات بگو.','کدام حرکت‌ها را ترجیح می‌دهی؟','پیش از ساخت برنامه پاسخ‌هایت را بررسی کن.'][step]}</p>
      {page?<><small>{visible.some(([k])=>mandatory.includes(k))?'پاسخ به موارد ستاره‌دار ضروری است.':'پاسخ‌های این مرحله اختیاری‌اند.'}</small>
        <div className={step===0?'identity-grid':'fields'}>{visible.map(renderField)}</div>
        {!!extra.length&&<details className="optional"><summary>{['اطلاعات بیشتر درباره بدن','جزئیات سابقه تمرین','سایر حرکات و فعالیت‌ها','اولویت عضلات و اهداف دیگر','سایر ترجیحات زمانی','جزئیات آسیب و محدودیت‌ها','جزئیات بازیابی','جزئیات تغذیه','ترجیحات بیشتر'][step]} · اختیاری</summary>{extra.map(renderField)}</details>}
        </>:
        <><p>پاسخ‌ها فقط در این مرورگر ذخیره می‌شوند. در دستگاه مشترک دیگران می‌توانند آن‌ها را ببینند.</p>
         {pages.map(([title,fields],i)=><details key={title}><summary>{title}</summary>
          {fields.map(([k,label,options])=>draft[k]?.length?<div key={k}>{label} · {draft[k].map(v=>typeof options==='object'?Object.entries(options).find(([id])=>id===v)?.[1]:v).join('، ')}</div>:null)}
          <button type="button" onClick={()=>{review(true);move(i)}}>ویرایش {title}</button></details>)}</>}
      <div className="actions">
      {alert}
      <button disabled={busy}>{page?reviewing?'بازگشت به مرور':'ادامه':'ذخیره و نمایش برنامه'}</button>
      <div className="controls">
        {step>0&&!reviewing&&<button type="button" disabled={busy} onClick={e=>{setDraft(collect(e.currentTarget.form!));move(step-1)}}>قبلی</button>}
        {(owner==='local'||saved)&&<button type="button" disabled={busy} onClick={()=>{setDraft({});move(-1)}}>انصراف</button>}
      </div>
      </div>
    </form>
  }
  if(busy)return <p>در حال بررسی پروفایل…</p>
  const plan=saved&&preparePlan(groups as unknown as Groups,saved)
  if(plan)plan.prefs.rest=work.rest??60
  return <section className="intake">
    <h2>{saved?'برنامه هفتگی '+(saved.name?.[0]??'من'):'ساخت پروفایل تمرینی'}</h2>
    {!saved&&<p>با پاسخ به پرسش‌ها، پیش‌نویس برنامهٔ هفتگی خود را ببینید. اطلاعات فقط روی همین مرورگر می‌ماند.</p>}
    {alert}
    {work.run&&<button disabled={writing} onClick={()=>showPlayer(true)}>باز کردن جلسه نیمه‌تمام</button>}
    {work.history.length>0&&<History work={work} rows={rows}/>}
    {Object.entries(work.plans).map(([date,p])=><details key={date}><summary>برنامه ذخیره‌شده · {date}</summary>
      {[...p.before,...p.ids,...p.after].map((id,i)=><div key={i}>{lookup(rows,id)?.title}</div>)}
      {!work.run&&p.ids.length>0&&<button disabled={writing} onClick={()=>start(p)}>اجرای برنامه ذخیره‌شده برای امروز</button>}
    </details>)}
    {!saved&&<small>انتقال فایل فقط پیش از ساخت پروفایل در دسترس است.</small>}
    <button disabled={writing} onClick={()=>{setDraft(saved??{});confirmRemove(false);move(0)}}>{saved?'ویرایش پروفایل':'شروع پرسش‌نامه'}</button>
    {!saved&&<ImportBackup fields={pages.flatMap(p=>p[1])} ids={ids} save={data=>persist(false,data)}/>}
    {record?.work?.source&&<button onClick={()=>downloadBackup(record.work!.source!)}>دریافت فایل اصلی انتقال</button>}
    {saved&&(plan?<><small>پیش‌نویس بر اساس روزها، زمان، سطح، هدف، تجهیزات و ترجیحات انتخابی است. متن آزاد و اطلاعات پزشکی تحلیل نمی‌شوند. استراحت {fa(plan.prefs.rest)} ثانیه است.</small>
      {days.map((day,i)=>{
        const d=planDay(plan.choices,plan.prefs,i)
        if(d.off)return null
        return <section key={day}><h3>{day} · {fa(plan.prefs.min)} دقیقه</h3>
          {!!d.ids.length&&!work.run&&<button disabled={writing} onClick={()=>start({...d,rest:plan.prefs.rest})}>اجرای برنامه {day} برای امروز</button>}
          {!d.ids.length&&<p>با این گزینه‌ها حرکتی پیدا نشد. تجهیزات و ترجیحات را بررسی کنید.</p>}
          {d.ids.map(id=>{
            const x=rows.find(r=>r.id===id)!
            return <button className="entry" key={id} onClick={()=>select(x)}>
              <img src={imageUrl(x)} alt="" loading="lazy"/><div>{x.title}<small>{fa(d.sets)} ست · {fa(d.reps)} تکرار</small></div>
            </button>
          })}</section>
      })}</>:<p>به دلیل محدودیت ثبت‌شده یا درخواست شما، پیشنهاد خودکار تا بررسی متوقف است.</p>)}
    {saved&&!writing&&<div className="controls">{remove?<><small>برنامه‌ها، سوابق و نسخه اصلی انتقال هم از این مرورگر حذف می‌شوند.</small><button onClick={()=>persist(true)}>تأیید حذف پروفایل</button><button onClick={()=>confirmRemove(false)}>لغو</button></>:<button onClick={()=>confirmRemove(true)}>حذف پروفایل محلی</button>}</div>}
  </section>
}
