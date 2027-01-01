import {emphasisLabels} from './coaching'
import {Language} from './Language'
import {english} from './locale'
import {Profile} from './Profile'
import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {filterCatalog, matchesPart, type Exercise} from './catalog'
import {Guide} from './Guide'
import catalogUrl from './catalog.generated.json?url'
import './theme.css'
import {Navigation,type Tab} from './Navigation'
import {Brand,Gate} from './Access'

const fa=new Intl.NumberFormat("fa-IR")
const parts={core:'میان‌تنه',mobility:'کشش و آماده‌سازی',chest:'سینه',leg:'پا','muscle:adductors':'داخل ران','muscle:abductors':'بیرون ران',shoulder:'سرشانه',back:'پشت','muscle:lats':'پشتی بزرگ','muscle:middle back':'پشت میانی','muscle:traps':'کول',triceps:'پشت بازو',biceps:'جلو بازو',forearm:'ساعد',cardio:'هوازی',sports:'ورزشی',neck:'گردن',lower_back:'پایین کمر'}
const gear={body:'وزن بدن',barbell:'هالتر',dumbbell:'دمبل',machine:'دستگاه',cable:'سیم‌کش',kettlebell:'کتل‌بل',other:'سایر',plate:'صفحه وزنه',medicine_ball:'مدیسن بال',pull_up_bar:'بارفیکس',band:'کش',dips_bar:'پارالل',unspecified:'نامشخص',foamroller:'فوم رولر',normal:'عمومی',massageball:'توپ ماساژ'}
const options=(labels:Record<string,string>,rows:Exercise[],key:"part"|"equipment")=>Object.entries(labels).filter(([v])=>rows.some(x=>!x.archived&&(key==='part'?matchesPart(x,v):x[key]===v))).map(([v,t])=><option key={v} value={v}>{t}</option>)
const initial={part:'',equipment:''}
import {MotionTile} from './Media'

function Library({rows,owner,exit}:{rows:Exercise[],owner:string,exit:()=>void}){
  const [setup,setSetup]=useState(owner!=='local')
  const [playing,setPlaying]=useState(false)
  const [tab,setTab]=useState<Tab>('home')
  function go(next:Tab){setTab(next);window.scrollTo(0,0)}
  const [query,setQuery]=useState('')
  const [filters,setFilters]=useState(initial)
  const [item,select]=useState<Exercise>()
  const [limit,setLimit]=useState(24)
  const results=filterCatalog(rows,query,filters)
  return <main className={playing||setup?undefined:"with-dock"}>
    <header><Brand/>{!setup&&!playing&&<Language/>}{!playing&&<button className="account" onClick={exit}>{owner==='local'?'ورود یا ثبت‌نام':'خروج از حساب'}</button>}</header>
    {!playing&&!setup&&<Navigation tab={tab} go={go}/>}
    <Profile tab={tab} go={go} owner={owner} setSetup={setSetup} playing={playing} setPlaying={setPlaying} rows={rows} select={select} library={(add,home,policy,allowed)=><div>
    <h1>تمرین‌ها</h1>
    <section onChange={()=>setLimit(24)}>
      <input type="search" aria-label="جستجوی تمرین" placeholder="نام فارسی یا انگلیسی حرکت" value={query} onChange={event=>setQuery(event.target.value)}/>
      <div className="controls">
        <select aria-label="دسته" value={filters.part} onChange={e=>setFilters({...filters,part:e.target.value})}><option value="">همه دسته‌ها</option>{options(parts,rows,"part")}
          {Object.entries(emphasisLabels).map(([id,label])=><option key={id} value={'focus:'+id}>{label}</option>)}</select>
        <select aria-label="تجهیزات" value={filters.equipment} onChange={e=>setFilters({...filters,equipment:e.target.value})}><option value="">همه تجهیزات</option>{options(gear,rows,"equipment")}</select>
      </div>
    </section>
    <p role="status">{results.length?fa.format(results.length)+' حرکت':'حرکتی پیدا نشد.'}</p>
    {!results.length&&<button onClick={()=>{setFilters(initial);setQuery('')}}>پاک کردن فیلترها</button>}
    {results.slice(0,limit).map(x=><div key={x.id} className="library-row"><button className="entry" onClick={()=>select(x)}>
      <MotionTile item={x} play={!item}/>
      <div>{x.title}{!english&&<small dir="ltr">{x.name}</small>}</div>
    </button>{add&&(!x.homeOnly||home)&&<button className="quick-add" onClick={()=>add(x)} aria-label={'افزودن به امروز · '+x.title}>＋ افزودن به امروز</button>}</div>)}
    {results.length>limit && <button onClick={()=>setLimit(limit+24)}>نمایش بیشتر</button>}
    {item&&<Guide item={item} policy={policy} allowed={allowed} rows={rows} onClose={()=>select(undefined)}/>}
    </div>
    }/>
    {tab!=='library'&&item&&<Guide session item={item} rows={rows} onClose={()=>select(undefined)}/>}
  </main>
}
const root=createRoot(document.getElementById('root')!)
async function loadLibrary(){
  root.render(<main role="status">در حال دریافت تمرین‌ها…</main>)
  try{
    const response=await fetch(catalogUrl)
    if(!response.ok) throw new Error('catalog unavailable')
    const rows:Exercise[]=await response.json()
    if(english)for(const row of rows){
      row.alias=row.title+' '+(row.alias??'')
      row.title=row.name
    }
    root.render(<Gate>{(owner,exit)=><Library owner={owner} exit={exit} rows={rows}/>}</Gate>)
  }catch{
    root.render(<main role="alert">دریافت تمرین‌ها ممکن نشد.<button onClick={loadLibrary}>تلاش دوباره</button></main>)
  }
}
void loadLibrary()
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  navigator.serviceWorker.register('./library-sw.js').catch(()=>console.warn('Offline library unavailable'))
}
