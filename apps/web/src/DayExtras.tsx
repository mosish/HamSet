import type {Policy} from './compatibility'
import type {Plan} from './migration'
import {first,isMill,millPosition,placeMill,warmups,cooldowns,addCooldown} from './extras'
const fa=(n:number)=>n.toLocaleString('fa-IR')
export function DayExtras({plan,policy,change,profile,busy,suggestionsOnly}:{
  plan:Plan,policy:Policy,change:(p:Plan)=>void,profile?:()=>void,busy:boolean,suggestionsOnly?:boolean
}){
  const {ids,areas}=warmups(plan,policy)
  const cool=cooldowns(plan,policy)

  return <fieldset className="day-extras" disabled={busy}>
    {ids.length>0&&<div>
      <strong>گرم‌کردن پیشنهادی · {fa(ids.length*30)} ثانیه</strong>
      <small>برای {areas}</small>
      <p>{ids.map(id=>policy.byId.get(id)?.title).join('، ')}</p>
      <button type="button" onClick={()=>change({...plan,before:[...plan.before,...ids]})}>افزودن نرمش‌ها</button>
    </div>}
    {cool.ids.length>0&&<div className="cool-suggest">
      <strong>سرد کردن پیشنهادی · {fa(cool.ids.length*30)} ثانیه</strong>
      <small>برای {cool.areas}</small>
      <p>{cool.ids.map(id=>policy.byId.get(id)?.title).join('، ')}</p>
      <button type="button" onClick={()=>change(addCooldown(plan,cool.ids))}>افزودن حرکات کششی</button>
    </div>}
    {!suggestionsOnly&&<Mill plan={plan} policy={policy} change={change} profile={profile}/>}
  </fieldset>
}
export function Mill({plan,policy,change,profile}:{plan:Plan,policy:Policy,change:(p:Plan)=>void,profile?:()=>void}){
  const where=millPosition(plan)
  return <>
    <strong>تردمیل اختیاری</strong>
    {policy.reason(first)&&where==='off'?<>
      <small>برای استفاده، تردمیل را در «دستگاه‌ها و تجهیزات من» انتخاب کن.</small>
      {profile&&<button type="button" onClick={profile}>انتخاب تجهیزات در پروفایل</button>}
    </>:plan.ids.some(isMill)?<small>تردمیل در تمرین اصلی قرار دارد.</small>:<>
      <div className="mill-position">{['off','first','last'].map((value,i)=>
        <button type="button" key={value} aria-pressed={where===value} disabled={value!=='off'&&!!policy.reason(first)}
          onClick={()=>change(placeMill(plan,value))}>{['بدون تردمیل','اول تمرین','آخر تمرین'][i]}</button>)}</div>
      {where!=='off'&&<label>مدت تردمیل <select value={plan.treadmillMinutes??5}
        onChange={e=>change({...plan,treadmillMinutes:Number(e.target.value)})}>
        {[3,5,10,15,20].map(n=><option key={n} value={n}>{fa(n)} دقیقه</option>)}</select></label>}
    </>}
  </>
}
