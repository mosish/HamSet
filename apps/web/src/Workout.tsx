import {useEffect,useMemo,useRef,useState} from 'react'
import type {Exercise,ExerciseKey} from './catalog'
import type {Work,Run} from './migration'
import {Media} from './Media'
import {remaining,seconds,transition,playerClock,checkpointTime,type Action} from './session'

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
  const left=remaining(run,now),paused=!run.since
  function act(action:Action,exit=false,values?:{kg:number,reps:number}){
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
  const inputs=!run.resting&&!x.time&&x.j!==undefined
  return <section className="intake workout">
    <header><span>{fa(run.i+1)} از {fa(run.q.length)}</span><time dir="ltr">{clock(seconds(run,now))}</time></header>
    <progress max={run.q.length} value={run.i}/>
    <h2>{run.resting?'بعدی · ':''}{item.title}</h2>
    <Media key={run.i} item={item}/>
    {error&&<p role="alert">{error}</p>}
    <fieldset disabled={busy}>
      {x.j&&!run.resting&&<strong>ست {fa(x.j)}</strong>}
      {(run.resting||!!x.time)&&<h2>{run.resting?'استراحت':'زمان حرکت'} · <bdi dir="ltr">{clock(left)}</bdi></h2>}
      <form key={run.i} onSubmit={e=>{
        e.preventDefault()
        if(paused||confirm||busy||run.resting)return
        const data=new FormData(e.currentTarget)
        act('complete',false,inputs?{reps:Number(data.get('reps')),kg:Number(data.get('kg'))}:undefined)
      }}>
        {inputs&&<div className="controls">
          <label className="answer">تکرار<input type="number" name="reps" min="1" max="9007199254740991" step="1" required defaultValue={x.reps}/></label>
          <label className="answer">وزنه (کیلوگرم)<input type="number" name="kg" min="0" step="any" required defaultValue={x.kg}/></label>
        </div>}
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
    {work.history.map((h,i)=><details key={i}><summary>{h.date} · {h.done?'کامل':'ناتمام'} · {fa(h.log.length)} از {fa(h.total)}</summary>
      <time dir="ltr">{clock(h.sec)}</time>
      {h.log.map((x,j)=><p key={j}>{lookup(rows,x.id)?.title??String(x.id)} · {x.time?fa(typeof x.actual==='number'?x.actual:x.time)+' ثانیه':fa(x.reps!)+' تکرار · '+fa(x.kg!)+' کیلوگرم'}</p>)}
      {remove&&<button type="button" className="text-btn" onClick={()=>remove(i)}>حذف این جلسه</button>}
    </details>)}
  </details>
}
