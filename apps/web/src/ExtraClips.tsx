import {useState} from 'react'
import clips from './extras.generated.json'
import {english} from './locale'

const base=import.meta.env.BASE_URL
const label=(slug:string)=>slug.replaceAll('-',' ').replace(/\b\w/g,s=>s.toUpperCase()).replace(/\b(Rdl|Ez|Jm|Kas)\b/g,s=>s.toUpperCase())
export function ExtraClips({query}:{query:string}){
  const [open,toggle]=useState(false)
  const [count,more]=useState(8)
  const needle=query.trim().toLowerCase().replaceAll('-',' ')
  const matches=clips.filter(c=>[c.file,...c.aliases,c.title].some(s=>s.replaceAll('-',' ').includes(needle)))
  if(!matches.length)return null
  return <section className="extra-clips">
    <button aria-expanded={open} onClick={()=>{more(8);toggle(!open)}}>
      {english?'Additional videos':'ویدیوهای تکمیلی'} · {matches.length.toLocaleString(english?'en':'fa-IR')} {open?'−':'+'}
    </button>
    {open&&<>
      <p>{english?'For viewing only. These variations are excluded from workout plans.':'فقط برای مشاهده؛ این اجراها وارد برنامهٔ تمرینی نمی‌شوند.'}</p>
      <div>{matches.slice(0,count).map(c=><figure key={c.id}>
        <video muted playsInline loop controls preload="none" poster={base+'posters/'+c.id+'.webp'}
          src={base+'hd/'+c.id+'.mp4'} aria-label={english?label(c.file):c.title}/>
        <figcaption>{english?label(c.file):c.title}{!english&&<small dir="ltr">{label(c.file)}</small>}</figcaption>
      </figure>)}</div>
      {count<matches.length&&<button onClick={()=>more(count+8)}>نمایش بیشتر</button>}
    </>}
  </section>
}
