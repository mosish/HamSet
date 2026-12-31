import {bmiGuide} from './bmi'
import type {Answers} from './profileStore'
import {useState} from 'react'
import {current} from './review'
import type {Field} from './questionnaire'
import {mandatory} from './profileStore'
import './profileFields.css'

const icons={
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  chart:'M4 20v-6h3v6zM11 20V9h3v11zM18 20V4h3v16z',
  gym:'M1 12h2m4 0h10m4 0h2M3 7h4v10H3zM17 7h4v10h-4z',
  goal:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4',
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 15l3 3 6-5',
  health:'M3 6l9-4 9 4v5q0 7-9 11Q3 18 3 11zM8 12h8m-4-4v8',
  sleep:'M21 15A10 10 0 0 1 9 3a10 10 0 1 0 12 12M16 3v6m-3-3h6',
  food:'M12 8C1 1 1 17 8 21l4-1 4 1C23 17 23 1 12 8M12 7q0-5 6-5-1 5-6 5',
  settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M7 4h4v4H7zM13 10h4v4h-4zM9 16h4v4H9z',
  ruler:'M8 2h8v20H8zM8 6h4m-4 4h2m-2 4h4m-4 4h2',
  scale:'M5 3h14q3 0 3 3v12q0 3-3 3H5q-3 0-3-3V6q0-3 3-3M7 8q5-4 10 0l-2 4H9zM12 12l2-4',
  flame:'M12 22C2 22 2 11 8 8l1 5Q15 8 12 2c10 6 12 19 0 20z',
  heart:'M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5zM6 12h3l2-3 2 6 2-3h3',
  run:'M17 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M4 12l3-4 5-1 4 5h5M12 8l-3 7 6 2-1 5M9 15l-3 5H2',
  home:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  male:'M15 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0M14 9l7-7m-6 0h6v6',
  female:'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 15v7m-4-3h8',
  star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
}
type SymbolName=keyof typeof icons
export const sections:SymbolName[]=['person','chart','gym','goal','calendar','health','sleep','food','settings']
export function Icon({name}:{name:SymbolName}){
  return <svg viewBox="0 0 24 24" className="profile-icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>
}
const fields:Record<string,SymbolName>={name:'person',age:'calendar',height:'ruler',weight:'scale',target:'goal',fat:'chart',sleep:'sleep',min:'clock',protein:'food',cardio:'run',timeframe:'calendar',quality:'star',stress:'heart',energy:'flame'}
const choices:Record<string,SymbolName[]>={level:['star','chart','flame'],status:['run','calendar','clock'],goal:['flame','gym','heart','run','chart'],style:['settings','gym','chart','person'],balance:['settings','flame','scale','food']}
const quick:Record<string,string[]>={sex:['زن','مرد','ترجیح می‌دهم نگویم'],composition:['کاهش چربی','افزایش عضله','حفظ وزن'],timeframe:['۴ هفته','۸ هفته','۱۲ هفته'],time:['صبح','ظهر','عصر','شب'],partner:['تنها','با همراه'],load:['وزنه سنگین','تکرار بیشتر','ترکیبی'],failure:['بله','خیر','گاهی']}
import {minutesOptions} from './durations'
export function Question({field,values,answers,update}:{field:Field,values:string[],answers:Answers,update:(value:string)=>void}){
  const [key,title,options,multi]=field
  const required=mandatory.includes(key)
  const label=title+(required?' *':'')
  const [custom,edit]=useState(!!values[0]&&!quick.sex!.includes(values[0]))
  const [value,write]=useState(values[0]??'')
  const set=(v:string)=>{write(v);if(['age','height','weight'].includes(key))update(v)}
  const guide=key==='target'?bmiGuide(Number(answers.age?.[0]),Number(answers.height?.[0]),Number(answers.weight?.[0])):undefined
  const fa=(v:number)=>v.toLocaleString('fa-IR',{maximumFractionDigits:2})
  if(key==='min')return <fieldset className="entry-field"><legend>{label}</legend>
    <select name="min" aria-label={title} required value={value} onChange={e=>set(e.target.value)}>
      {!minutesOptions.includes(Number(value))&&<option disabled={!value} value={value}>{value?fa(Number(value))+' · زمان قبلی':'انتخاب زمان'}</option>}
      {minutesOptions.map(n=><option key={n} value={n}>{fa(n)} دقیقه</option>)}
    </select></fieldset>
  if(typeof options==='object'){
    const list=Object.entries(options).filter(([id])=>!['avoid','like'].includes(key)||current(Number(id))||values.includes(id))
    const items=list.map(([id,text])=>{
      const icon=choices[key]?.[Number(id)]
      return <label className="pick-card" key={id}>
        {icon&&<Icon name={icon}/>}<span>{text}</span>
        <input type={multi?'checkbox':'radio'} name={key} value={id} defaultChecked={values.includes(id)} required={!multi&&required}/>
      </label>
    })
    return list.length>15?<details className="long-choices"><summary>{label}</summary>{items}</details>:
      <fieldset className={'profile-picks '+(multi?'toggles':'single')}><legend>{label}</legend>{items}</fieldset>
  }
  const shortcuts=quick[key]
  const numeric=typeof options==='number'
  const step=['min','age','frequency','daily','quality','stress','energy'].includes(key)?1:'any'
  const bump=(by:number)=>set(String(Math.min(Number(multi),Math.max(Number(options),Math.round((Number(value)+by)*100)/100))))
  return <div className={key==='target'?'entry-field target-field':'entry-field'}>
    <label className="answer" htmlFor={'answer-'+key}><Icon name={fields[key]??(key.startsWith('lift')?'gym':'settings')}/>{label}</label>
    {shortcuts&&<div className="quick-picks">{shortcuts.map((x,i)=><button type="button" key={x}
      aria-pressed={x===value&&(key!=='sex'||!custom)} onClick={()=>{edit(false);set(x===value?'':x)}}>
      {key==='sex'&&i<2&&<Icon name={i===0?'female':i===1?'male':'person'}/>}{x}</button>)}{key==='sex'&&<button type="button" aria-pressed={custom} onClick={()=>{if(!custom)set('');edit(true)}}>سایر</button>}</div>}
    {key==='sex'&&!custom?<input type="hidden" name="sex" value={value}/>:<div className="field-control">
      {numeric&&<button type="button" aria-label={'افزایش '+title} onClick={()=>bump(1)}>＋</button>}
      <input id={'answer-'+key} name={key} required={required} value={value} onChange={e=>set(e.target.value)}
        placeholder={shortcuts?'انتخاب یا وارد کردن پاسخ':numeric?'—':key==='name'?'نام شما':'پاسخ شما'}
        maxLength={300} type={numeric?'number':'text'} min={options} max={typeof multi==='number'?multi:undefined} step={step}/>
      {numeric&&<button type="button" disabled={!value} aria-label={'کاهش '+title} onClick={()=>bump(-1)}>−</button>}
    </div>}
    {key==='target'&&<div className="bmi-guide" aria-live="polite">{guide?<><strong>شاخص تودهٔ بدن (BMI) · {fa(guide.bmi)}</strong>
      <small>بازهٔ مرجع برای قد شما از {fa(guide.low)} تا {fa(guide.high)} کیلوگرم است.</small>
      <button type="button" onClick={()=>set(String(guide.target))}>{guide.target===Number(answers.weight?.[0])?'پیشنهاد حفظ وزن':'پیشنهاد بر اساس BMI'} · {fa(guide.target)} کیلوگرم</button>
      <small>برای انتخاب، روی پیشنهاد بزن یا وزن دلخواهت را بنویس. BMI بین عضله و چربی تفاوت نمی‌گذارد و به‌تنهایی هدف پزشکی تعیین نمی‌کند.</small>
      </>:<small>پیشنهاد BMI با ثبت سن، قد و وزن برای افراد ۲۰ سال به بالا نمایش داده می‌شود.</small>}</div>}
  </div>
}
