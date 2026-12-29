import {useRef,useState} from 'react'
import {BodyMap,level,status} from './BodyMap'
import type {readiness} from './readiness'
const fa=(n:number)=>n.toLocaleString('fa-IR')
const date=(key:string)=>new Date(key+'T12:00:00').toLocaleDateString('fa-IR',{day:'numeric',month:'long'})
export function Muscles({states}:{states:ReturnType<typeof readiness>}){
  const panel=useRef<HTMLDivElement>(null)
  function choose(i:number){select(i);requestAnimationFrame(()=>panel.current?.scrollIntoView({block:'nearest'}))}
  const [picked,select]=useState<number>()
  const selected=picked??Math.max(0,states.findIndex(m=>m.remaining>0))
  const count=states.filter(m=>m.remaining).length
  return <details className="muscle-status">
    <summary>وضعیت عضلات و روند قدرت · {count?fa(count)+' گروه در ریکاوری':'امروز'}</summary>
    <small>برای دیدن جزئیات، عضله را لمس کن.</small>
    <BodyMap states={states} selected={selected} choose={choose}/>
    <div className="muscle-choices">{states.map((m,i)=><button key={i} aria-pressed={selected===i} onClick={()=>choose(i)}>{m.label}</button>)}</div>
    <div ref={panel} className="muscle-grid" aria-live="polite">{states.slice(selected,selected+1).map(m=>{
      const lift=m.lift
      return <div key={m.label} className={m.remaining?'recovering':''}>
        <strong>{m.label}</strong>
        <span>{!m.date?'بدون سابقه':m.remaining?fa(m.remaining)+' روز تا حجم معمول':'حجم معمول'}</span>
        {!m.date&&<small>هنوز ستی برای این عضله ثبت نشده است.</small>}
        {m.date&&<>
          <small>{date(m.date)} · {fa(m.sets)} ست مستقیم{m.assists?' و '+fa(m.assists)+' کمکی':''}</small>
          <meter min={0} max={m.window||2} value={(m.window||2)-m.remaining} aria-label={'روزهای سپری‌شده برای '+m.label}/>
        </>}
        {lift&&<small>{lift.title} · {date(lift.date)}<br/>{fa(lift.kg)} کیلو × {fa(lift.reps)}
          {lift.previous!==undefined&&<b>{lift.kg===lift.previous?'بدون تغییر':fa(Math.abs(lift.kg-lift.previous))+' کیلو '+(lift.kg>lift.previous?'بیشتر':'کمتر')}</b>}</small>}
      </div>
    })}</div>
    <details><summary>روش برآورد ریکاوری</summary><small>این برآورد برای برنامه‌ریزی است و توان واقعی بدن را اندازه نمی‌گیرد. برای هر عضله ۲ روز تقویمی و برای ۸ ست یا بیشتر در یک روز ۳ روز در نظر می‌گیریم. ست کمکی نصف ست حساب می‌شود. در این بازه برنامهٔ خودکار در صورت امکان ست‌ها را کمتر می‌کند. افت وزنه در همان حرکت با تکرار برابر می‌تواند کاهش بیشتری ایجاد کند. درد و خستگی را خودت هم در نظر بگیر.</small></details>
  </details>
}
