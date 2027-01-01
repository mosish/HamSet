import type {Policy,SwapGuard} from './compatibility'
import {ClipMuscles} from './ExtraClips'
import {equipmentNames} from './questionnaire'
import {levelFor,rule,prerequisites,neckPress} from './coaching'
import {ExerciseMap} from './BodyMap'
import {useEffect,useRef,useState} from 'react'
import {alternatives,type Exercise} from './catalog'
import online from './onlineGuides.json'
import {english} from './locale'
import {technique} from './technique'
import {englishGuide} from './englishGuide'
import {Media} from './Media'

export function Guide({item,rows,onClose,policy,allowed,session=false}:{policy?:Policy;allowed?:SwapGuard;session?:boolean;item:Exercise;rows:Exercise[];onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [history,navigate]=useState([item])
  const [expanded,expand]=useState(false)
  const current=history.at(-1)!
  const spec=rule(current.id)
  const level=levelFor(current.id)
  const choices=session?[]:alternatives(rows,current,policy).filter(x=>!allowed||allowed(current.id,x.id))
  useEffect(()=>{
    const node=dialog.current!
    node.showModal()
    return ()=>node.close()
  },[])
  useEffect(()=>{
    dialog.current!.scrollTop=0
    dialog.current!.querySelector('h2')?.focus({preventScroll:true})
  },[current])
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="exercise">
    <div className="bar">
      {history.length>1&&<button onClick={()=>{expand(false);navigate(history.slice(0,-1))}}>بازگشت</button>}
      <button onClick={onClose}>بستن</button>
    </div>
    <h2 id="exercise" tabIndex={-1}>{current.title}</h2>
    {!english&&<small dir="ltr">{current.name}</small>}
    <Media key={current.id} item={current}/>
    {Object.hasOwn(online,current.id)&&<a className="demo-source" target="_blank" rel="noopener noreferrer"
      href={'https://planfit.ai/en/exercise/'+String(current.id).slice(8)}>مشاهدهٔ ویدیوی اصلی در Planfit ↗</a>}
    {current.id===50&&<a className="demo-source" target="_blank" rel="noopener noreferrer"
      href="https://www.strongermobileapp.com/exercises/barbell-glute-bridge">مقایسه با اجرای Stronger ↗</a>}
    {current.homeOnly&&<p>{english?'Home workouts only':'فقط برای تمرین در خانه'}</p>}
    {!spec&&current.kit&&<section className="recovery-note">
      <strong>{level!==undefined&&['مبتدی','متوسط','پیشرفته'][level]+' · '}{current.kit.map(n=>equipmentNames[n]).join('، ')||'وزن بدن'}</strong>
      <ClipMuscles item={current}/>
    </section>}
    {spec&&<section className="recovery-note">
      <strong>{['مبتدی','متوسط','پیشرفته'][spec.level]} · {spec.gear.map(n=>equipmentNames[n]).join('، ')||'وزن بدن'}</strong>
      <ClipMuscles item={current}/>
      {spec.side&&<p>تکرارها برای هر سمت است.</p>}
      {spec.seconds&&<p>{spec.seconds.toLocaleString(english?'en':'fa-IR')} ثانیه</p>}
      {spec.manual&&<p>{spec.kind==='cardio'?'فقط با انتخاب دستی':'فقط با انتخاب دستی و نظارت مربی'}</p>}
      {prerequisites[current.id]&&<p>نیاز به بررسی آمادگی در بخش محدودیت‌های حرکتی</p>}
      {current.id===neckPress&&<p>گرم‌کردن سرشانه پیش از پرس پشت گردن خودکار اضافه می‌شود.</p>}
      {spec.optIn&&<p>پیشنهاد فقط برای سطح پیشرفته پس از افزودن به علاقه‌مندی‌ها و با تسلط قبلی</p>}
    </section>}
    <h3>راهنمای اجرا</h3>
    {english&&!current.englishSteps&&!technique[String(current.id).replace(/^planfit:/,'')]&&<small>Movement overview · see original for full instructions</small>}
    <ol>{(english?englishGuide(current):current.steps).map((step,i)=><li key={i}>{step}</li>)}</ol>
    {english&&<details><summary>Original instructions in Persian</summary>
      <ol dir="rtl" lang="fa">{current.steps.map((step,i)=><li key={i}>{step}</li>)}</ol></details>}
    {current.id==='planfit:barbell-hip-thrust'&&<div className="recovery-note"><strong>نکات فرم</strong><ul><li>در بالای حرکت ساق‌ها تقریباً عمودی باشند.</li><li>به کمر قوس اضافه نده و دو سمت لگن را هم‌سطح نگه دار.</li><li>کتف‌ها روی نیمکت نلغزند.</li></ul></div>}
    {current.id!=='planfit:barbell-hip-thrust'&&<div className="recovery-note"><strong>نکتهٔ اجرا</strong>
      <p>{/calf raise/i.test(current.name)?'پاشنه‌ها را با کنترل پایین بیاور و از جهش پرهیز کن.':
        /squat|lunge|leg press/i.test(current.name)?'زانوها هم‌جهت پنجه‌ها حرکت کنند. دامنه را تا جایی ادامه بده که کنترل داری.':
        /deadlift/i.test(current.name)?'لگن را عقب بده و وزنه را نزدیک پاها نگه دار.':
        /stretch/i.test(current.name)?'در محدودهٔ کشش ملایم بمان و حرکت ضربه‌ای انجام نده.':
        /back extension/i.test(current.name)?'هنگام بازگشت از قوس دادن بیش از حد کمر پرهیز کن.':
        'حرکت را با کنترل انجام بده. اگر درد داری توقف کن.'}</p></div>}
    <ExerciseMap key={current.id} item={current}/>
    {policy&&!choices.length&&<small>با توجه به الگوی حرکت، سطح، تجهیزات و ریکاوری جایگزینی پیدا نشد.</small>}
    {choices.length>0&&<section aria-label="جایگزین‌ها">
      <h3>جایگزین‌ها</h3>
      {(expanded?choices:choices.slice(0,3)).map(x=>
        <button className="option" key={x.id} onClick={()=>{expand(false);navigate([...history,x])}}>{x.title}</button>)}
      {choices.length>3&&<button aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?'نمایش کمتر':'گزینه‌های بیشتر'}</button>}
    </section>}
  </dialog>
}
