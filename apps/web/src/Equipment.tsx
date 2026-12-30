import {gearPosters} from './ExtraClips'
import {Icon} from './ProfileFields'
import {useEffect,useRef,useState} from 'react'
import {gear,gearGroups,equipmentNames} from './questionnaire'
import type {Answers} from './profileStore'
import './equipment.css'

export const gymPreset=[0,2,3,5,6,7,8,10,11,12,13,14,15,16,17,22,28,29,32,33,37,39,46,47,49,50].map(String)
const locations=['باشگاه','خانه','هر دو']
const fa=(n:number)=>n.toLocaleString('fa-IR')
const normalize=(s:string)=>s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c-]/g,'').toLowerCase()
const cards=equipmentNames.map((name,i)=>({name,id:String(i),group:gear.findIndex(list=>list.includes(name))}))
export function Picture({id}:{id:string}){
  const poster=gearPosters[Number(id)-66]
  if(poster)return <span aria-hidden="true" className="gear-photo" style={{backgroundImage:'url('+import.meta.env.BASE_URL+'posters/'+poster+'.webp)',backgroundSize:'contain',backgroundRepeat:'no-repeat',backgroundPosition:'center'}}/>
  if(id==='65')return <span aria-hidden="true" className="gear-photo" style={{backgroundImage:'url('+import.meta.env.BASE_URL+'posters/9003.webp)',backgroundSize:'cover',backgroundPosition:'center'}}/>
  const n=Number(id),start=n<36?Math.floor(n/12)*12:n<51?36:51
  const cols=start<36?4:5,pos=n-start
  return <span aria-hidden="true" className={'gear-photo sheet-'+start} style={{
    backgroundSize:cols*100+'% 300%',backgroundPosition:(pos%cols)*100/(cols-1)+'% '+Math.floor(pos/cols)*50+'%'}}/>
}

type Props={initial:Answers,save?:(answers:Answers)=>Promise<void>,busy?:boolean}
export function Equipment({initial,save,busy}:Props){
  const [open,show]=useState(false)
  const [home,location]=useState(initial.home?.[0]??'')
  const [picked,choose]=useState(initial.gear??[])
  const [custom,edit]=useState(initial.gear!==undefined)
  const [filter,filterBy]=useState(-1)
  const [query,search]=useState('')
  const [error,warn]=useState('')
  const modal=useRef<HTMLDialogElement>(null)
  const values=save&&!open?initial.gear??[]:picked
  const visible=cards.filter(x=>(filter===-1||filter===-2&&picked.includes(x.id)||filter===x.group)&&
    normalize(x.name).includes(normalize(query)))
  useEffect(()=>{
    if(!open)return
    const node=modal.current!
    node.showModal()
    return ()=>node.close()
  },[open])
  const [before,remember]=useState<string[]>([])
  function start(){
    remember(values);choose(values);search('');filterBy(-1);warn('');show(true)
  }
  function cancel(){if(!busy){choose(before);show(false)}}
  async function accept(){
    try{
      if(save&&JSON.stringify(initial.gear??[])!==JSON.stringify(before))throw Error()
      if(save)await save({...initial,gear:picked})
      edit(true);show(false)
    }catch{warn('تغییرات ذخیره نشد. فضای دستگاه را بررسی کن و اگر در تب دیگری تغییری داده‌ای صفحه را تازه کن.')}
  }
  const place=save?initial.home?.[0]:home
  return <>
    {!save&&<>
      <fieldset className="profile-picks"><legend>محل تمرین *</legend>
        {locations.map((title,i)=><label className="pick-card" key={title}><Icon name={i===0?'gym':i===1?'home':'settings'}/><span>{title}</span><input type="radio" name="home" required value={i}
          checked={home===String(i)} onChange={()=>{
            location(String(i))
            if(!custom)choose(i===1?[]:gymPreset)
          }}/></label>)}
      </fieldset>
      {picked.map(id=><input type="hidden" name="gear" value={id} key={id}/>)}
    </>}
    <button className="gear-open" type="button" onClick={start} disabled={busy} aria-haspopup="dialog">
      <span className="gear-stack">{(values.length?values:['0','14','32']).slice(0,3).map(id=><Picture id={id} key={id}/>)}</span>
      <span>دستگاه‌ها و تجهیزات من<small>{values.length?fa(values.length)+' وسیله انتخاب شده':'انتخاب وسایل موجود'}</small></span>
      <span aria-hidden="true">‹</span>
    </button>
    {!save&&!custom&&home&&home!=='1'&&<small>وسایل رایج باشگاه را پیشنهاد داده‌ایم. مواردی را که نداری بردار.</small>}
    {open&&<dialog className="equipment" ref={modal} aria-labelledby="gear-title" onCancel={e=>{e.preventDefault();cancel()}}
      onKeyDown={e=>{if(e.key==='Enter'&&e.target instanceof HTMLInputElement)e.preventDefault()}}>
      <div className="bar"><h2 id="gear-title">تجهیزات در دسترس</h2><button type="button" onClick={cancel} disabled={busy}>انصراف</button></div>
      <small>{place==='1'?'در حالت خانه، برنامه‌ساز فقط از وزنه‌های آزاد و وسایل خانگی استفاده می‌کند.':'وسایل موجود را انتخاب کن. برنامه‌های پیشنهادی با این فهرست ساخته می‌شوند.'}</small>
      <div className="gear-tools">
        <button type="button" disabled={busy} onClick={()=>{choose(gymPreset);filterBy(-2);search('')}}>پیشنهاد باشگاه</button>
        <button type="button" disabled={busy} onClick={()=>{choose([]);filterBy(-1)}}>پاک کردن همه</button>
      </div>
      <input type="search" value={query} aria-label="جستجوی تجهیزات" placeholder="جستجو در تجهیزات" onChange={e=>search(e.target.value)}/>
      <div className="gear-filters">{['همه','انتخاب‌شده‌ها',...gearGroups].map((title,i)=>{
        const id=i===0?-1:i===1?-2:i-2
        return <button type="button" aria-pressed={filter===id} key={title} onClick={()=>filterBy(id)}>{title}</button>
      })}</div>
      <div className="gear-grid">
        {visible.map(x=><button type="button" key={x.id} aria-pressed={picked.includes(x.id)} disabled={busy}
          onClick={()=>choose(list=>list.includes(x.id)?list.filter(k=>k!==x.id):[...list,x.id])}>
          <Picture id={x.id}/><span className="gear-check" aria-hidden="true">{picked.includes(x.id)?'✓':'+'}</span>{x.name}
        </button>)}
      </div>
      {!visible.length&&<p role="status">{filter===-2&&!picked.length?'هنوز وسیله‌ای انتخاب نکرده‌ای.':'وسیله‌ای با این مشخصات پیدا نشد.'}</p>}
      <div className="gear-save">
        {error&&<small role="alert">{error}</small>}
        <button type="button" disabled={busy} onClick={()=>void accept()}>{save?'ذخیره تجهیزات':'تأیید انتخاب'} · {fa(picked.length)} وسیله</button>
      </div>
    </dialog>}
  </>
}
