import {neckPress,pressWarmup} from './coaching'
import {assistance} from './coaching.ts'
import {useEffect,useMemo,useRef,useState} from 'react'
import type {Exercise,ExerciseKey} from './catalog'
import type {Work,Run} from './migration'
import {perSide} from './foundation'
import {Downloads} from './Downloads'
import {Media} from './Media'
import {remaining,seconds,transition,playerClock,checkpointTime,type Action,type SetValues} from './session'

const fa=(n:number)=>n.toLocaleString('fa-IR')
const clock=(n:number)=>[Math.floor(n/60),n%60].map(x=>x.toLocaleString('fa-IR',{minimumIntegerDigits:2,useGrouping:false})).join(':')
export const lookup=(rows:Exercise[],id:ExerciseKey)=>rows.find(x=>x.id===id||x.legacyId===id)
export function Workout({work,run,rows,commit,close,busy,error}:{
  work:Work,run:Run,rows:Exercise[],commit:(w:Work,exit?:boolean)=>void,close:()=>void,busy:boolean,error:string
}){
  const clockSource=useMemo(()=>playerClock(run,Date.now(),performance.now()),[run.since,run.elapsed])
  const [,tick]=useState(0)
  const now=clockSource.time(performance.now())
  const lastTap=useRef(-Infinity)
  const [confirm,ask]=useState(false)
  const x=run.q[run.i]!,item=lookup(rows,x.id)!
  const previous=useMemo(()=>{
    if(!run.slot||!x.j)return
    const recent=work.history.filter(h=>h.date<run.date).sort((a,b)=>b.date.localeCompare(a.date))
    for(const h of recent){
      const step=h.log.find(s=>s.id===x.id&&s.j===x.j&&!!s.time===!!x.time)
      if(step)return {date:h.date,done:h.done,step}
    }
  },[run.slot,run.date,work.history,x])
  const left=remaining(run,now),paused=!run.since
  function act(action:Action,exit=false,values?:SetValues){
    if(busy||clockSource.review)return
    const tap=performance.now()
    if(action==='complete'||action==='skip'){
      if(tap-lastTap.current<350)return
      lastTap.current=tap
    }else lastTap.current=-Infinity
    const measured=clockSource.time(tap),wall=Date.now()
    const changed=transition(work,action,measured,values)
    commit(checkpointTime(changed,measured,wall),exit)
  }
  useEffect(()=>{
    if(!run.since||clockSource.review)return
    const update=()=>tick(n=>n+1)
    const id=setInterval(update,500)
    document.addEventListener('visibilitychange',update)
    return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',update)}
  },[clockSource])
  useEffect(()=>{
    if(!clockSource.review&&run.resting&&!paused&&!left&&!busy&&!error&&!confirm)act('endRest')
  },[run,left,busy,error,confirm])
  if(clockSource.review)return <section className="intake workout">
    <h2>بررسی زمان جلسه</h2>
    <p>ساعت دستگاه تغییر کرده یا بیش از ۶ ساعت از آخرین ثبت گذشته است. ست‌ها و مرحله تمرین محفوظ‌اند.</p>
    {error&&<p role="alert">{error}</p>}
    <button disabled={busy} onClick={()=>commit({...work,run:{...run,since:0}})}>مکث در زمان آخرین ثبت</button>
    {now>=run.since&&<button disabled={busy} onClick={()=>commit(checkpointTime(work,now,Date.now()))}>احتساب زمان گذشته و ادامه</button>}
    <button disabled={busy} onClick={close}>بازگشت بدون تغییر</button>
  </section>
  const mode=assistance(x.id)
  const inputs=!run.resting&&!x.time&&x.j!==undefined
  return <section className="intake workout">
    <header><span>{fa(run.i+1)} از {fa(run.q.length)}</span><time dir="ltr">{clock(seconds(run,now))}</time></header>
    <progress max={run.q.length} value={run.i}/>
    <h2>{run.resting?'بعدی · ':''}{item.title}</h2>
    <Media key={run.i} item={item}/>
    <Downloads day auto items={run.q.map(step=>lookup(rows,step.id)!)}/>
    {!run.resting&&!x.j&&pressWarmup.includes(x.id)&&run.q.slice(run.i+1).some(step=>step.id===neckPress)&&<small>اگر این گرم‌کردن را رد کنی یا زود تمام کنی، پرس پشت گردن از این جلسه کنار گذاشته می‌شود.</small>}
    {!run.resting&&!x.j&&x.time===30&&<small>اگر حرکت یک‌طرفه است، ۱۵ ثانیه برای هر سمت انجام بده.</small>}
    {error&&<p role="alert">{error}</p>}
    <fieldset disabled={busy}>
      {x.j&&!run.resting&&<strong>ست {fa(x.j)}</strong>}
      {(run.resting||!!x.time)&&<h2>{run.resting?'استراحت':'زمان حرکت'} · <bdi dir="ltr">{clock(left)}</bdi></h2>}
      {previous&&!run.resting&&<div className="last-set">
        <small>همین ست در {new Date(previous.date+'T12:00:00').toLocaleDateString('fa-IR')}{previous.done?'':' · جلسهٔ ناقص'}</small>
        <strong>{previous.step.time?previous.step.actual===undefined?'زمان ثبت نشده':fa(previous.step.actual)+' ثانیه':
          fa(previous.step.reps!)+' تکرار'+(previous.step.assistKg!==undefined?' · کمک دستگاه (کیلوگرم) '+fa(previous.step.assistKg):previous.step.kg?' با '+fa(previous.step.kg)+' کیلوگرم':'')}</strong>
        {previous.step.rir!==undefined&&<small>تکرار ذخیره · {fa(previous.step.rir)}</small>}
      </div>}
      <form key={run.i} onSubmit={e=>{
        e.preventDefault()
        if(paused||confirm||busy||run.resting)return
        const data=new FormData(e.currentTarget)
        act('complete',false,inputs?{reps:Number(data.get('reps')),kg:Number(data.get('kg')),...(mode==='machine'?{assistKg:Number(data.get('assistKg'))}:{}),...(data.get('rir')?{rir:Number(data.get('rir'))}:{})}:undefined)
      }}>
        {inputs&&<div className="controls">
          <label className="answer">{x.eachSide||run.slot&&perSide(x.id)?'تکرار هر سمت':'تکرار'}<input type="number" name="reps" min="1" max="9007199254740991" step="1" required defaultValue={x.reps}/></label>
          {mode==='machine'?<label className="answer">کمک دستگاه (کیلوگرم)<input type="number" name="assistKg" min="0" step="any" required defaultValue={x.assistKg}/></label>:
          mode==='band'?null:<label className="answer">وزنه (کیلوگرم)<input type="number" name="kg" min="0" step="any" required defaultValue={x.kg}/></label>}
        </div>}
        {inputs&&mode==='machine'&&<small>کمک بیشتر یعنی حرکت آسان‌تر. این عدد به حجم وزنه اضافه نمی‌شود.</small>}
        {inputs&&mode==='band'&&<small>کمک کش را به‌صورت وزنه ثبت نکن. فقط تکرارها را بشمار.</small>}
        {inputs&&(x.eachSide||run.slot&&perSide(x.id))&&<small>هر دو سمت را اجرا کن و تعداد هر سمت را یک بار ثبت کن. حجم گزارش بر مبنای همین عدد است.</small>}
        {inputs&&(run.slot||x.coached)&&run.q[run.i+1]?.id!==x.id&&<label className="answer">با فرم درست چند تکرار دیگر می‌توانستی انجام بدهی؟
          <select name="rir" defaultValue=""><option value="">اختیاری</option>
            {[0,1,2,3,4,5,6,7,8,9,10].map(n=><option key={n} value={n}>{fa(n)}</option>)}
          </select>
        </label>}
        {inputs&&!mode&&!!x.raiseFrom&&<details className="session-list">
          <summary>پیشنهاد افزایش وزنه از {fa(x.raiseFrom)} کیلوگرم</summary>
          <p>در دو نوبت به سقف تکرار رسیدی. اگر فرم حرکت مناسب بود و احساس آمادگی داری، کوچک‌ترین وزنهٔ بالاتر را انتخاب کن.</p>
          <label>وزنهٔ جدید (کیلوگرم)<input name="proposal" type="number" step="any"/></label>
          <button type="button" onClick={e=>{
            const form=e.currentTarget.form!
            const next=Number(new FormData(form).get('proposal'))
            if(!Number.isFinite(next)||next<=x.raiseFrom!){window.alert('وزنه‌ای بیشتر از مقدار قبلی وارد کن.');return}
            if(window.confirm('وزنهٔ این ست به '+fa(next)+' کیلوگرم تغییر کند؟'))
              (form.elements.namedItem('kg') as HTMLInputElement).value=String(next)
          }}>تأیید وزنهٔ پیشنهادی من</button>
        </details>}
        {!paused&&!run.resting&&!confirm&&<button>{inputs?'ثبت ست':'ثبت حرکت'}</button>}
      </form>
      {confirm?<><p>پایان جلسه؟ فقط موارد ثبت‌شده در سوابق می‌مانند.</p>
        <button onClick={()=>act('finish')}>تأیید پایان</button><button onClick={()=>ask(false)}>بازگشت</button></>:<>
        {!paused&&run.resting&&<div className="controls">
          <button onClick={()=>act('extend')}>۱۵ ثانیه بیشتر</button>
          <button onClick={()=>act('endRest')}>پایان استراحت</button>
        </div>}
        <div className="controls">
          <button onClick={()=>act(paused?'resume':'pause')}>{paused?'ادامه جلسه':'مکث جلسه'}</button>
          {!paused&&!run.resting&&<button onClick={()=>act('skip')}>رد کردن</button>}
        </div>
        <div className="controls">
          <button onClick={()=>paused?close():act('pause',true)}>ذخیره و خروج</button>
          <button onClick={()=>ask(true)}>پایان زودهنگام</button>
        </div>
      </>}
    </fieldset>
  </section>
}
export function History({work,rows,remove}:{work:Work,rows:Exercise[],remove?:(position:number)=>void}){
  return <details><summary>سوابق تمرین · {fa(work.history.length)}</summary>
    {work.history.map((h,i)=>({h,i})).sort((a,b)=>b.h.date.localeCompare(a.h.date)).map(({h,i})=><details key={i}><summary>{h.date} · {h.done?'کامل':'ناتمام'} · {fa(h.log.length)} از {fa(h.total)}</summary>
      <time dir="ltr">{clock(h.sec)}</time>
      {h.log.map((x,j)=><p key={j}>{lookup(rows,x.id)?.title??String(x.id)} · {x.time?fa(typeof x.actual==='number'?x.actual:x.time)+' ثانیه':fa(x.reps!)+' تکرار'+(x.assistKg!==undefined?' · کمک دستگاه (کیلوگرم) '+fa(x.assistKg):assistance(x.id)&&!x.kg?'':' · '+fa(x.kg!)+' کیلوگرم')}{x.rir!==undefined?' · '+fa(x.rir)+' تکرار ذخیره':''}</p>)}
      {remove&&<button type="button" className="text-btn" onClick={()=>remove(i)}>حذف این جلسه</button>}
    </details>)}
  </details>
}
