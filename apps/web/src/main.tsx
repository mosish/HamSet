import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {search, type Exercise} from './catalog'
import catalogUrl from './catalog.generated.json?url'
import './theme.css'

const fa=new Intl.NumberFormat("fa-IR")
function Guide({item}:{item:Exercise}){
  return <details>
    <summary>{item.title}<small dir="ltr">{item.name}</small></summary>
    <ol>{item.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>
  </details>
}
function Library({rows}:{rows:Exercise[]}){
  const [query,setQuery]=useState('')
  const [limit,setLimit]=useState(24)
  const results=search(rows,query)
  return <main>
    <header><b dir="ltr">Ham<span>Set</span></b><small>پیش‌نمایش کتابخانه</small></header>
    <h1>تمرین‌ها</h1>
    <input type="search" aria-label="جستجوی تمرین" placeholder="نام فارسی یا انگلیسی حرکت" value={query}
      onChange={event=>{setQuery(event.target.value); setLimit(24)}}/>
    <p role="status">{results.length?fa.format(results.length)+' حرکت':'حرکتی پیدا نشد. نام دیگری را امتحان کنید.'}</p>
    {results.slice(0,limit).map(item=><Guide key={item.id} item={item}/>)}
    {results.length>limit && <button onClick={()=>setLimit(limit+24)}>نمایش بیشتر</button>}
  </main>
}
const root=createRoot(document.getElementById('root')!)
async function loadLibrary(){
  root.render(<main role="status">در حال دریافت تمرین‌ها…</main>)
  try{
    const response=await fetch(catalogUrl)
    if(!response.ok) throw new Error('catalog unavailable')
    const rows:Exercise[]=await response.json()
    root.render(<Library rows={rows}/>)
  }catch{
    root.render(<main role="alert">دریافت تمرین‌ها ممکن نشد.<button onClick={loadLibrary}>تلاش دوباره</button></main>)
  }
}
void loadLibrary()
