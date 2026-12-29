import {useEffect,useRef,useState} from 'react'
import {filterCatalog,type Exercise} from './catalog'
import type {Plan} from './migration'
import {arrange,contains,type Phase} from './planEditor'
import {lookup} from './Workout'
import {imageUrl} from './Media'
import './builder.css'

const phases:[Phase,string][]=[['before','گرم کردن'],['ids','تمرین اصلی'],['after','سرد کردن']]
type Props={date:string,rows:Exercise[],initial?:Plan,add?:Exercise,custom:boolean,
  close:()=>void,busy:boolean,error:string,save:(plan?:Plan)=>void}
export function Builder({date,rows,initial,add,custom,close,busy,error,save}:Props){
  const [draft,set]=useState<Plan>(()=>{
    const plan=initial??{before:[],ids:[],after:[],sets:3,reps:10,rest:60}
    return add&&!contains(plan.ids,add)?{...plan,ids:[...plan.ids,add.id]}:plan
  })
  const [phase,pick]=useState<Phase>()
  const [query,search]=useState('')
  const [limit,more]=useState(12)
  const [reset,ask]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const d=dialog.current!
    d.showModal()
    return ()=>d.close()
  },[])
  const label=new Date(date+'T12:00:00').toLocaleDateString('fa-IR-u-ca-persian',{weekday:'long',month:'long',day:'numeric'})
  const matches=phase?filterCatalog(rows,query,{hd:false,extended:false,part:'',equipment:''}):[]
  const duplicate=add&&initial&&contains(initial.ids,add)
  function show(next?:Phase){search('');more(12);pick(next);dialog.current!.scrollTo(0,0)}
  return <dialog className="builder" ref={dialog} aria-labelledby="builder-title" onCancel={e=>{
    e.preventDefault()
    if(!busy)phase?show():close()
  }}>
    <div className="bar"><h2 id="builder-title">{phase?'انتخاب حرکت':'برنامه '+label}</h2>
      <button disabled={busy} onClick={()=>phase?show():close()}>{phase?'بازگشت':'انصراف'}</button></div>
    {phase?<section>
      <p>{phases.find(x=>x[0]===phase)?.[1]} · {label}</p>
      <input type="search" autoFocus aria-label="جستجوی حرکت برای افزودن" placeholder="نام فارسی یا انگلیسی" value={query} onChange={e=>{search(e.target.value);more(12)}}/>
      {!matches.length&&<p role="status">حرکتی پیدا نشد.</p>}
      {matches.slice(0,limit).map(x=>{
        const used=contains(draft[phase],x)
        return <button className="entry" key={x.id} disabled={used} onClick={()=>{
          set({...draft,[phase]:[...draft[phase],x.id]});show()
        }}><img src={imageUrl(x)} alt="" loading="lazy"/>{x.title}<small>{used?'در برنامه':'افزودن'}</small></button>
      })}
      {matches.length>limit&&<button onClick={()=>more(limit+12)}>نمایش بیشتر</button>}
    </section>:<form onSubmit={e=>{e.preventDefault();if(!busy&&draft.ids.length)save(draft)}}>
      <small>انتخاب دستی محدودیت‌ها و تجهیزات را بررسی نمی‌کند. فقط همین تاریخ تغییر می‌کند. تعداد ست، تکرار و زمان استراحت برای کل جلسه است.</small>
      {add&&<p role="status">{add.title} {duplicate?'از قبل در برنامه است.':'به پیش‌نویس اضافه شد.'}</p>}
      <fieldset disabled={busy}>
        <div className="prescription">{([['sets','ست',1,100],['reps','تکرار',1,999],['rest','استراحت (ثانیه)',0,3600]] as const).map(([key,title,min,max])=>
          <label key={key}>{title}<input type="number" inputMode="numeric" name={key} min={min} max={max} required
            value={Number.isNaN(draft[key])?'':draft[key]} onChange={e=>set({...draft,[key]:e.target.valueAsNumber})}/></label>)}</div>
        {phases.map(([key,title])=><section key={key}>
          <div className="section-title"><h3>{title} · {draft[key].length.toLocaleString('fa-IR')}</h3>
            <button type="button" className="text-btn" aria-label={'افزودن به '+title} onClick={()=>show(key)}>＋ افزودن</button></div>
          {draft[key].map((id,i)=>{
            const item=lookup(rows,id)!
            return <div key={i} className="builder-row"><img src={imageUrl(item)} alt=""/>
              <div>{item.title}{key!=='ids'&&<small>۳۰ ثانیه</small>}</div>
              <div className="move">{([-1,1,0] as const).map(a=>
                <button key={a} type="button" aria-label={(a===0?'حذف ':a===1?'پایین بردن ':'بالا بردن ')+item.title}
                  disabled={i+a<0||i+a>=draft[key].length} onClick={()=>set(arrange(draft,key,i,a))}>{a===0?'حذف':a===1?'↓':'↑'}</button>)}</div>
            </div>
          })}
        </section>)}
        {custom&&(reset?<><p>ویرایش‌های این تاریخ حذف و برنامه اصلی یا روز استراحت برگردانده شود؟</p>
          <div className="controls"><button type="button" onClick={()=>save()}>تأیید بازنشانی</button><button type="button" onClick={()=>ask(false)}>لغو</button></div></>:
          <button type="button" className="text-btn" onClick={()=>ask(true)}>بازنشانی برنامه این روز</button>)}
      </fieldset>
      <div className="builder-save">
        {error&&<p role="alert">{error}</p>}
        {!draft.ids.length&&<small>حداقل یک حرکت اصلی انتخاب کن.</small>}
        <button disabled={busy||!draft.ids.length||reset}>ذخیره برنامه روز</button>
      </div>
    </form>}
  </dialog>
}
