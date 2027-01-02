import {Icon,sections,Question} from './ProfileFields'
import {Portrait} from './Portrait'
import {moderate,readiness,recoveryGuard} from './readiness'
import {equipmentPolicy} from './compatibility'
import {Equipment} from './Equipment'
import {Backups} from './Backups'
import {removeSession,verifyIndex} from './backup'
import {sync,removeSnapshot} from './sync'
import {Builder} from './Builder'
import {Downloads} from './Downloads'
import {updatePlan,saveTemplate} from './planEditor'
import {weekOf,dateKey} from './week'
import type {ReactNode} from 'react'
import {Dashboard} from './Dashboard'
import type {Tab} from './Navigation'
import {Workout,lookup} from './Workout'
import {begin} from './session'
import {empty,type Work,type Plan} from './migration'
import {ImportBackup,downloadBackup} from './ImportBackup'
import {validateWork} from './migration'
import type {RecordV1} from './profileStore'
import {useEffect,useMemo,useState,useRef} from 'react'
import type {Exercise} from './catalog'
import {holdSeconds} from './coaching.ts'
import {questionnaire,type Field} from './questionnaire'
import {mandatory,valid,profileStore,preparePlan,type Answers} from './profileStore'
import {type Groups} from './planner'
import groups from './groups.generated.json'
import {imageUrl} from './Media'

const fa=(n:number)=>n.toLocaleString('fa-IR')
const failure='ذخیره انجام نشد. دسترسی مرورگر به حافظه را بررسی کنید و دوباره تلاش کنید.'
export function Profile({rows,select,playing,setPlaying,owner,setSetup,tab,go:navigate,library}:{library:(add?: (x:Exercise)=>void,home?:boolean,policy?:ReturnType<typeof equipmentPolicy>,allowed?:ReturnType<typeof recoveryGuard>)=>ReactNode,tab:Tab,go:(tab:Tab)=>void,owner:string,setSetup:(v:boolean)=>void,playing:boolean,setPlaying:(b:boolean)=>void,rows:Exercise[],select:(x:Exercise)=>void}){
  const pages=useMemo(()=>questionnaire(Object.fromEntries(rows.filter(r=>typeof r.id==='number'&&r.group!==10).map(r=>[r.id,r.title]))),[rows])
  const [record,setRecord]=useState<RecordV1>()
  const [cloud,allow]=useState(false)
  const [state,report]=useState('')
  const [conflict,choose]=useState<{remote?:string,reasons?:string[]}>()
  const sending=useRef(false)
  const [retry,tick]=useState(0)
  const saved=record?.answers
  const ids=useMemo(()=>new Set(rows.flatMap(r=>r.legacyId?[r.id,r.legacyId]:[r.id])),[rows])
  const [draft,setDraft]=useState<Answers>({})
  const [step,go]=useState(-1)
  const [reviewing,review]=useState(false)
  const [busy,setBusy]=useState(true)
  const [error,warn]=useState('')
  const [rescue,keep]=useState<RecordV1>()
  const [blocked,block]=useState(false)
  const [remove,confirmRemove]=useState(false)
  useEffect(()=>{
    let active=true
    profileStore(owner,'read').then(async value=>{
      if(!value&&owner!=='local'&&navigator.onLine){
        try{
          const result=await sync(owner,undefined,check)
          value=result.value
        }catch{report('حساب بررسی نشد. برای بازیابی، اتصال را بررسی و صفحه را تازه کن.')}
      }
      if(!active)return
      if(value===undefined){
        try{
          const snapshot=JSON.parse(sessionStorage.getItem('hamset-intake')??'null')
          if(snapshot?.owner===owner&&snapshot.version===1&&Number.isInteger(snapshot.step)&&snapshot.step>0&&snapshot.step<=pages.length){
            const fields=pages.slice(0,snapshot.step).flatMap(p=>p[1])
            if(valid(fields,snapshot.answers)){
              setDraft(Object.fromEntries(fields.map(([key])=>[key,snapshot.answers[key]])))
              setSetup(true);go(snapshot.step);return
            }
          }
        }catch{/* Ignore unusable temporary answers. */}
        if(owner!=='local')go(0)
        return
      }
      const record=value
      keep(record)
      if(record?.version!==1||!record.answers||!valid(pages.flatMap(p=>p[1]),record.answers))throw Error()
      if(record.work!==undefined)validateWork(record.work,ids)
      if(record.index)verifyIndex(record)
      const ready=record.index?record:await profileStore(owner,'migrate',record)
      keep(undefined);allow(!!record.cloud&&record.syncConsent===2);setRecord(ready);setSetup(false)
    }).catch(()=>{block(true);warn('خواندن پروفایل ممکن نیست. برای حفظ اطلاعات، ذخیره غیرفعال شد.')}).finally(()=>setBusy(false))
  return ()=>{active=false}
  },[pages,ids,owner,setSetup])
  useEffect(()=>{
    if(busy||blocked)return
    try{
      if(!saved&&step>0)sessionStorage.setItem('hamset-intake',JSON.stringify({owner,step,answers:draft,version:1}))
      else sessionStorage.removeItem('hamset-intake')
    }catch{/* Storage is optional for unfinished registration. */}
  },[step,draft,owner,saved,busy,blocked])
  function move(n:number){setSetup(n>=0);if(n<0||n===pages.length)review(false);warn('');go(n);window.scrollTo(0,0)}
  async function persist(clear=false,imported?:RecordV1){
    setBusy(true)
    try{
      const value=await profileStore(owner,clear?'delete':'save',record,imported??{...record,version:1,answers:draft,syncConsent:cloud?2:undefined,cloud:owner!=='local'&&cloud})
      choose(undefined);report('');setRecord(value);setDraft({});confirmRemove(false)
      const required=owner!=='local'&&!value
      move(required?0:-1);if(value)navigate('home')
    }catch{warn(clear?"حذف انجام نشد. دوباره تلاش کنید.":failure)}finally{setBusy(false)}
  }
  useEffect(()=>{
    if(step>=0)document.querySelector<HTMLElement>('.survey h2')?.focus({preventScroll:true})
  },[step])
  const [editor,edit]=useState<{key:string,plan?:Plan,add?:Exercise,libraryId?:string}>()
  const [notice,notify]=useState('')
  useEffect(()=>{notify('')},[tab])
  const [writing,lock]=useState(false)
  const work=record?.work??empty()
  function check(v:RecordV1){
    if(v.version!==1||!v.answers||!valid(pages.flatMap(p=>p[1]),v.answers))throw Error()
    if(v.work!=null)validateWork(v.work,ids)
  }
  const enabled=owner!=='local'&&record?.cloud&&record.syncConsent===2
  async function transfer(choice?:'device'|'cloud'){
    if(!enabled||!record||writing||sending.current)return
    sending.current=true
    report('در حال همگام‌سازی…')
    try{
      const result=await sync(owner,record,check,choice,conflict?.remote,playing)
      if(result.conflict){choose(result);report('تغییرات هم‌زمان نیاز به بررسی دارند.');return}
      if(result.value)setRecord(old=>old?.revision===record.revision?result.value:old)
      choose(undefined);report(playing&&!result.value?'در انتظار بررسی پس از خروج از تمرین':'همگام شد')
    }catch{report('روی دستگاه ذخیره شد. با اتصال دوباره تلاش می‌کنیم.')}finally{sending.current=false}
  }
  useEffect(()=>{
    if(!enabled)return
    const again=()=>tick(n=>n+1)
    window.addEventListener('online',again)
    window.addEventListener('focus',again)
    const timer=setInterval(again,15000)
    return ()=>{clearInterval(timer);window.removeEventListener('online',again);window.removeEventListener('focus',again)}
  },[enabled])
  useEffect(()=>{
    if(!enabled||writing||busy||step>=0||editor||conflict||playing&&!record?.outbox?.length)return
    const id=setTimeout(()=>void transfer(),500)
    return ()=>clearTimeout(id)
  },[enabled,record?.revision,retry,writing,busy,step,editor,conflict,playing])
  function showPlayer(on:boolean){setPlaying(on);window.scrollTo(0,0)}
  async function commit(next:Work,exit=false,editing=false,keepPosition=false){
    if(!record||writing)return
    lock(true);warn('')
    try{
      validateWork(next,ids)
      const value=await profileStore(owner,'save',record,{...record,work:next})
      setRecord(value)
      if(editing){
        notify('برنامه این روز ذخیره شد.')
        edit(undefined)
      }else if(!keepPosition)showPlayer(Boolean(next.run)&&!exit)
      return true
    }catch{warn('ثبت نشد. فضای ذخیره‌سازی را بررسی کنید. اگر در تب دیگری تغییری داده‌اید، صفحه را تازه کنید.')}
    finally{lock(false)}
  }
  async function eraseSession(position:number){
    const id=record?.index?.history[position]?.id
    if(!record||!id||writing)return
    if(!confirm('این جلسه از سوابق حذف شود؟ پیش از حذف، نسخه پشتیبان روی دستگاه ذخیره می‌شود. در صورت فعال بودن همگام‌سازی، حذف به حساب هم منتقل می‌شود.'))return
    lock(true);warn('')
    try{
      const next=removeSession(record,id)
      const saved=await profileStore(owner,'removeSession',record,next)
      setRecord(saved);choose(undefined);report('')
    }catch{warn('حذف جلسه انجام نشد. فضای دستگاه و تغییرات تب‌های دیگر را بررسی کن.')}
    finally{lock(false)}
  }
  async function changeTemplates(make:()=>Work){
    if(writing||!record)return
    lock(true);warn('')
    try{
      const next=make()
      validateWork(next,ids)
      const value=await profileStore(owner,'save',record,{...record,work:next})
      setRecord(value);warn('فهرست برنامه‌ها ذخیره شد.')
      if(editor?.libraryId!==undefined)edit(undefined)
    }catch{warn('ذخیره نشد. نام تکراری، تعداد ست و تکرار یا فضای دستگاه را بررسی کن.')}
    finally{lock(false)}
  }
  function start(p:Plan){
    if(work.run||writing)return
    if(policy.blocked(p)){warn('تجهیزات این برنامه را بررسی کن و حرکت ناسازگار را جایگزین کن.');return}
    const timed=(id:Plan['ids'][number])=>!!holdSeconds(id)||id===551||['cardio','sports'].includes(lookup(rows,id)?.part??'')
    void commit(begin(work,p,timed,Date.now()))
  }
  const backups=<Backups owner={owner} ids={ids} record={record} disabled={writing||busy} check={check} done={value=>{
    allow(false);choose(undefined);report('');setRecord(value);setDraft({});confirmRemove(false)
    move(-1);navigate('home')
  }}/>
  if(playing&&work.run)return <><small role="status">{enabled&&record?.outbox?.length?'ذخیره روی دستگاه · در صف همگام‌سازی':enabled?'ذخیره روی دستگاه و حساب':'ذخیره روی دستگاه'}</small><Workout rows={rows} work={work} run={work.run} commit={commit} close={()=>showPlayer(false)} busy={writing} error={error}/></>
  const alert=error&&<p role="alert" ref={el=>el?.scrollIntoView({block:"center"})}>{error}</p>
  if(blocked)return <section className="intake">{alert}
    {rescue&&<button onClick={()=>downloadBackup(JSON.stringify(rescue))}>دریافت داده خام برای بررسی و بازیابی</button>}
  </section>
  if(step>=0&&!busy){
    const page=pages[step]
    const primary=[
      ['name','sex','age','height','weight','target'],['level','status'],['lift0','lift1','lift2','cardio'],['goal','timeframe'],
      ['days','min','home','gear'],["risk","hold","shoulderRange","neckPress","guardedPress","inversion","trunkControl"],['sleep','quality','stress'],['balance','protein'],['style','like','avoid']
    ][step]??[]
    const visible=page?.[1].filter(([key])=>primary.includes(key)).sort(([a],[b])=>primary.indexOf(a)-primary.indexOf(b))??[]
    const extra=page?.[1].filter(([key])=>!primary.includes(key))??[]
    const renderField=(f:Field)=>f[0]==='home'?<Equipment key="location" initial={draft}/>:f[0]==='gear'?null:
      <Question key={f[0]} field={f} values={draft[f[0]]??[]} answers={draft} update={v=>setDraft(d=>({...d,[f[0]]:[v]}))}/>

    const collect=(form:HTMLFormElement)=>{
      const data=new FormData(form),next={...draft}
      for(const [key] of page?.[1]??[])next[key]=data.getAll(key).map(v=>String(v).trim()).filter(Boolean)
      return next
    }
    return <form className="intake survey" autoComplete="off" key={step} onSubmit={e=>{
      e.preventDefault()
      if(!page){
        if(!valid(pages.flatMap(p=>p[1]),draft)){warn('پاسخ‌های الزامی را دوباره بررسی کنید.');return}
        void persist();return
      }
      const next=collect(e.currentTarget)
      if(!valid(page[1],next)){warn('پاسخ‌های الزامی و روزهای تمرین را بررسی کنید.');return}
      setDraft(next);move(reviewing?pages.length:step+1)
    }}>
      {step===0&&!saved&&owner!=='local'&&backups}
      <div className="eyebrow">{reviewing?'ویرایش پروفایل':'مرحله '+fa(step+1)+' از '+fa(pages.length+1)}</div>
      {!reviewing&&<progress aria-label="پیشرفت پرسش‌نامه" value={step+1} max={pages.length+1}/>}
      <h2 className="form-heading" tabIndex={-1}><Icon name={sections[step]??'settings'}/>{page?.[0]??'مرور و ذخیره'}</h2>
      {step===0&&state&&!saved&&<small>{state}</small>}
      <p className="subhead">{['دوست داری چی صدات کنیم؟','تمرین‌های قبلی‌ات را بهتر بشناسیم.','وزنه و تکرار تقریبی هم کافی است.','با چه هدفی تمرین می‌کنی؟','چه روزهایی و کجا تمرین می‌کنی؟','اگر مطمئن نیستی، توقف پیشنهادها را انتخاب کن.','معمولاً بعد از تمرین چطور استراحت می‌کنی؟','هر قدر راحتی درباره تغذیه‌ات بگو.','کدام حرکت‌ها را ترجیح می‌دهی؟','پیش از ساخت برنامه پاسخ‌هایت را بررسی کن.'][step]}</p>
      {page?<><small>{visible.some(([k])=>mandatory.includes(k))?'پاسخ به موارد ستاره‌دار ضروری است.':'پاسخ‌های این مرحله اختیاری‌اند.'}</small>
        <div className={step===0?'identity-grid':'fields'}>{visible.map(renderField)}</div>
        {!!extra.length&&<details className="optional"><summary>{['اطلاعات بیشتر درباره بدن','جزئیات سابقه تمرین','سایر حرکات و فعالیت‌ها','اولویت عضلات و اهداف دیگر','سایر ترجیحات زمانی','جزئیات آسیب و محدودیت‌ها','جزئیات بازیابی','جزئیات تغذیه','ترجیحات بیشتر'][step]} · اختیاری</summary>{extra.map(renderField)}</details>}
        </>:
        <><p>اطلاعات روی دستگاه ذخیره می‌شوند. از دستگاه مشترک استفاده نکن.</p>
        {owner!=='local'&&<label className="cloud-switch"><input type="checkbox" checked={cloud} onChange={e=>allow(e.target.checked)}/> ارسال تغییرات بین دستگاه‌ها و همگام‌سازی پاسخ‌ها از جمله اطلاعات سلامت، برنامه‌ها، جلسات و ست‌ها با حسابم را می‌خواهم. غیرفعال کردن، نسخه قبلی حساب را پاک نمی‌کند.</label>}
         {pages.map(([title,fields],i)=><details key={title}><summary>{title}</summary>
          {fields.map(([k,label,options])=>draft[k]?.length?<div key={k}>{label} · {draft[k].map(v=>typeof options==='object'?Object.entries(options).find(([id])=>id===v)?.[1]:v).join('، ')}</div>:null)}
          <button type="button" onClick={()=>{review(true);move(i)}}>ویرایش {title}</button></details>)}</>}
      <div className="actions">
      {alert}
      <button disabled={busy}>{page?reviewing?'بررسی تغییرات':'ادامه':'ذخیره و نمایش برنامه'}</button>
      <div className="controls">
        {step>0&&!reviewing&&<button type="button" disabled={busy} onClick={e=>{setDraft(collect(e.currentTarget.form!));move(step-1)}}>قبلی</button>}
        {(owner==='local'||saved)&&<button type="button" disabled={busy} onClick={()=>{setDraft({});move(-1)}}>انصراف</button>}
      </div>
      </div>
    </form>
  }
  if(busy)return <p>در حال بررسی پروفایل…</p>
  const policy=equipmentPolicy(rows,groups as unknown as Groups,saved??{})
  const plan=saved&&preparePlan(policy.expanded,saved)
  if(plan)plan.prefs.rest=work.rest??60
  function openEditor(key:string,initial?:Plan,add?:Exercise){
    warn('');notify('');edit({key,plan:initial,add})
  }
  function quickAdd(item:Exercise){
    const today=new Date()
    const slot=weekOf(today,work,plan).find(x=>x.key===dateKey(today))!
    const base=slot.plan&&!slot.custom?moderate(slot.plan,readiness(work,policy,slot.key),policy).plan:slot.plan
    openEditor(slot.key,base,item)
  }
  const builder=editor&&<Builder policy={policy} allowed={recoveryGuard(policy,readiness(work,policy,editor.key))} libraryId={editor.libraryId} templates={work.templates??[]}
    change={(name,plan,id)=>void changeTemplates(()=>saveTemplate(work,name,plan,id))}
    remove={id=>void changeTemplates(()=>({...work,templates:work.templates?.filter(t=>t.id!==id)}))} date={editor.key} initial={editor.plan} add={editor.add} rows={rows}
    busy={writing} error={error} custom={!!work.plans[editor.key]} close={()=>{warn('');edit(undefined)}}
    save={p=>{
      try{void commit(updatePlan(work,editor.key,p),false,true)}
      catch{warn('ذخیره ممکن نیست. مقادیر یا جلسه فعال را بررسی کن.')}
    }}/>
  if(tab==='library')return <>
    {!saved?<button onClick={()=>navigate('profile')}>برای افزودن حرکت، پروفایل بساز</button>:
      work.run?<small>برای ویرایش برنامه ابتدا جلسه فعال را به پایان برسان.</small>:null}
    {notice&&<p role="status">{notice}</p>}
    {library(saved&&!work.run?quickAdd:undefined,policy.home,saved?policy:undefined,saved?recoveryGuard(policy,readiness(work,policy,dateKey(new Date()))):undefined)}{builder}
    <Downloads items={rows} manage/>
  </>
  if(tab!=='profile')return <>{!editor&&alert}{(conflict||record?.cloud&&!enabled)&&<button onClick={()=>navigate('profile')}>بررسی همگام‌سازی در پروفایل</button>}{builder}<Dashboard savePast={async next=>!!await commit(next,false,false,true)} error={error} saveStudio={async(key,p)=>!!await commit(updatePlan(work,key,p),false,true)} saveProgram={next=>void commit(next,true,false,true)} remove={eraseSession} saveDay={(key,p)=>void commit(updatePlan(work,key,p),false,true)} policy={policy} edit={openEditor} rows={rows} tab={tab} go={navigate} work={work} config={plan} saved={saved}
    busy={writing} start={start} select={select} resume={()=>showPlayer(true)} signup={()=>{setDraft({});move(0)}}/></>
  return <section className="intake">
    {builder}
    {saved?<><Portrait owner={owner} name={saved.name?.[0]||'ورزشکار'}/>
      <details className="profile-sections"><summary>ویرایش اطلاعات فردی و تمرینی</summary>
        <div className="section-menu">{pages.map(([title],i)=><button disabled={writing} key={title} onClick={()=>{
          setDraft(saved);confirmRemove(false);review(true);move(i)
        }}><Icon name={sections[i]!}/><span>{title}</span><b aria-hidden="true">‹</b></button>)}</div>
      </details></>:<h2>ساخت پروفایل تمرینی</h2>}
    {!saved&&<p>با پاسخ به پرسش‌ها، پیش‌نویس برنامهٔ هفتگی خود را ببینید. اطلاعات فقط روی همین مرورگر می‌ماند.</p>}
    {!editor&&alert}
    {saved&&<Equipment initial={saved} busy={writing} save={async answers=>{
       if(!record||writing)throw Error()
       lock(true);warn('')
       try{
         const next={...record,answers}
         check(next)
         const value=await profileStore(owner,'save',record,next)
         setRecord(value);choose(undefined);report('')
       }finally{lock(false)}
    }}/>}
    {work.run&&<button disabled={writing} onClick={()=>showPlayer(true)}>باز کردن جلسه نیمه‌تمام</button>}
    {saved&&<details><summary>برنامه‌های من · {fa(work.templates?.length??0)}</summary>
      {!work.run&&<button disabled={writing} onClick={()=>{warn('');edit({key:dateKey(new Date()),libraryId:''})}}>ساخت برنامه جدید</button>}
      {work.templates?.map(t=><details key={t.id}><summary>{t.name}</summary>
        {t.plan.ids.map((id,i)=><p key={i}>{lookup(rows,id)?.title} · {fa(t.plan.targetsById?.[id]?.sets??t.plan.sets)} ست</p>)}
        <Downloads items={[...t.plan.before,...t.plan.ids,...t.plan.after].map(id=>lookup(rows,id)!)}/>
        {!work.run&&<button disabled={writing} onClick={()=>{warn('');edit({key:dateKey(new Date()),libraryId:t.id,plan:t.plan})}}>ویرایش {t.name}</button>}
        {!work.run&&policy.blocked(t.plan)?<small>برای جایگزینی حرکت ناسازگار، برنامه را ویرایش کن.</small>:!work.run&&<button disabled={writing} onClick={()=>start(t.plan)}>اجرای {t.name}</button>}
      </details>)}
    </details>}
    {!saved&&<small>انتقال فایل فقط پیش از ساخت پروفایل در دسترس است.</small>}
    <button disabled={writing} onClick={()=>{setDraft(saved??{});confirmRemove(false);move(0)}}>{saved?'ویرایش کامل پروفایل':'شروع پرسش‌نامه'}</button>
    {saved&&owner!=='local'&&<div>
      {record?.cloud&&!enabled&&<div>
        <p>برای ادامه همگام‌سازی بین دستگاه‌ها، ارسال پاسخ‌های سلامت، برنامه‌ها، جلسات و ست‌ها را تأیید کن. تا آن زمان تغییرات فقط روی دستگاه ذخیره می‌شوند.</p>
        <button disabled={writing} onClick={async()=>{
          lock(true)
          try{
            const value=await profileStore(owner,'save',record,{...record,syncConsent:2})
            allow(true);setRecord(value);warn('')
          }catch{warn(failure)}finally{lock(false)}
        }}>تأیید و ادامه همگام‌سازی</button>
      </div>}
      <p role="status">{enabled?record?.outbox?.length&&!conflict?'تغییرات در انتظار ارسال':state||'در انتظار همگام‌سازی':record?.cloud?'همگام‌سازی منتظر تأیید توست.':'ذخیره فقط روی دستگاه · برای فعال‌سازی، پروفایل را ویرایش کن.'}</p>
      {record?.base&&<button disabled={writing} onClick={async()=>{
        if(!confirm('پاسخ‌ها و همه سوابق تمرینی از حساب حذف و همگام‌سازی متوقف شود؟ اطلاعات دستگاه حفظ می‌شود.'))return
        lock(true)
        try{
          await removeSnapshot(owner,record.base!)
          const value=await profileStore(owner,'save',record,{...record,cloud:false})
          allow(false);choose(undefined);setRecord(value);report('')
        }catch{warn('حذف تأیید نشد. اتصال و نسخه حساب را بررسی کن.')}finally{lock(false)}
      }}>حذف اطلاعات ابری</button>}
      {enabled&&!!record?.outbox?.length&&<small>{fa(record.outbox.length)} تغییر روی دستگاه ذخیره شده و در صف ارسال است.</small>}
      {enabled&&conflict&&<p>{conflict.reasons?.join('، ')} · سوابق مستقل هر دو دستگاه حفظ می‌شوند. برای موارد ناسازگار یک نسخه را انتخاب کن. نسخه‌های پیش از ادغام در پشتیبان‌های دستگاه می‌مانند.</p>}
      {enabled&&(conflict?<>{(['device','cloud'] as const).map(c=>c==='cloud'&&!conflict.remote?null:<button key={c} disabled={writing} onClick={()=>{if(confirm('انتخابت برای تغییرات ناسازگار اعمال شود؟'))void transfer(c)}}>{c==='cloud'?'اولویت با حساب':'اولویت با دستگاه'}</button>)}</>:<button onClick={()=>tick(n=>n+1)}>همگام‌سازی اکنون</button>)}
    </div>}
    {!saved&&<ImportBackup fields={pages.flatMap(p=>p[1])} ids={ids} save={data=>persist(false,data)}/>}
    <Downloads items={rows} manage/>
    {backups}
    {record?.work?.source&&<button onClick={()=>downloadBackup(record.work!.source!)}>دریافت فایل اصلی انتقال</button>}
    {saved&&(plan?<><p>{fa(plan.prefs.days.length)} روز در هفته · هر جلسه {fa(plan.prefs.min)} دقیقه</p>
      <small>پیش‌نویس بر اساس زمان، سطح، هدف، تجهیزات و ترجیحات انتخابی است. متن آزاد و اطلاعات پزشکی تحلیل نمی‌شوند.</small></>:<p>پیشنهاد خودکار تا بررسی پروفایل متوقف است.</p>)}
    {saved&&!writing&&<div className="controls">{remove?<><small>پروفایل، سوابق و همه نسخه‌های پشتیبان این پروفایل در مرورگر حذف می‌شوند. ابتدا فایل پشتیبان بگیر. اگر نسخه ابری داری، پس از ورود دوباره بازیابی می‌شود.</small><button onClick={()=>persist(true)}>تأیید حذف پروفایل</button><button onClick={()=>confirmRemove(false)}>لغو</button></>:<button onClick={()=>confirmRemove(true)}>حذف پروفایل محلی</button>}</div>}
  </section>
}
