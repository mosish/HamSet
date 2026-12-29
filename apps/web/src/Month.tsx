import type {Work} from './migration'
import {dateKey,shift,monthDays,numberInMonth,type upcoming} from './week'
const title=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{month:'long',year:'numeric'})
const full=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'long'})
const states=['بدون ثبت','برنامه تمرین','ناتمام','تکمیل شده']
export function Month({selected,pick,limit,work}:{selected:Date,pick:(d:Date)=>void,limit:ReturnType<typeof upcoming>&{current:boolean},work:Work}){
  const dates=monthDays(selected)
  const status=new Map<string,number>()
  for(const h of work.history)status.set(h.date,Math.max(status.get(h.date)??0,h.done?3:2))
  if(work.run)status.set(work.run.date,2)
  return <section className="month" aria-label="تقویم ماهانه">
    <div className="week-controls">
      <button aria-label="ماه قبل" onClick={()=>pick(shift(dates[0]!,-1))}>›</button>
      <strong aria-live="polite">{title.format(selected)}</strong>
      <button aria-label="ماه بعد" onClick={()=>pick(shift(dates.at(-1)!,1))}>‹</button>
    </div>
    <div className="month-grid">
      {['ش','ی','د','س','چ','پ','ج'].map(x=><small key={x}>{x}</small>)}
      {dates.map((d,i)=>{
        const k=dateKey(d)
        const scheduled=k===limit.today?limit.current:limit.plans.has(k)
        const s=status.get(k)??(scheduled?1:0)
        return <button key={k} data-day={k} data-state={s} style={i?undefined:{gridColumnStart:(d.getDay()+1)%7+1}}
          aria-pressed={k===dateKey(selected)} aria-current={k===limit.today?'date':undefined}
          aria-label={full.format(d)+'، '+states[s]} onClick={()=>pick(d)}>
          {numberInMonth(d).toLocaleString('fa-IR')}<i aria-hidden="true"/>
        </button>
      })}
    </div>
    <div className="month-key">{states.slice(1).map((s,i)=><small key={s} data-state={i+1}><i/>{s}</small>)}</div>
    <small>تا ۴ جلسهٔ آینده با توجه به ریکاوری نمایش داده می‌شود.</small>
  </section>
}
