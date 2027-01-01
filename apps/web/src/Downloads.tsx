import {withheldDemo} from './review'
import {useEffect,useRef,useState} from 'react'
import type {Exercise} from './catalog'

const scope=new URL('./',location.href).href
const bucket='hamset-downloads:'+scope
const limit=250*1024*1024
const fa=(n:number)=>n.toLocaleString('fa-IR',{maximumFractionDigits:2})
const size=(n:number)=>fa(n/1048576)+' مگابایت'
const file=(x:Exercise)=>new URL('hd/'+x.hd+'.mp4',scope).href
const key=(x:Exercise)=>file(x)+'?v='+x.stream!.hash+'&bytes='+x.stream!.bytes
const total=(rows:Exercise[])=>rows.reduce((n,x)=>n+x.stream!.bytes,0)
async function inventory(){
  const cache=await caches.open(bucket)
  const keys=await cache.keys()
  let used=0
  for(const k of keys)used+=Number(new URL(k.url).searchParams.get('bytes')??0)
  return {cache,used,urls:new Set(keys.map(k=>k.url))}
}
const changed='hamset-downloads-changed'
const preferences='hamset-video-settings'
const network=(navigator as Navigator & {connection?:EventTarget & {type?:string}}).connection
const wifiMessage='اتصال Wi-Fi تأیید نشد. برای دانلود، اتصال یا تنظیمات پروفایل را بررسی کن.'
function flags(){
  try{return localStorage.getItem(preferences)??''}catch{return 'wifi'}
}
export function blocked(){
  return flags().includes('wifi')&&network?.type!=='wifi'
}
export function useVideoSettings(){
  const [,update]=useState(0)
  useEffect(()=>{
    const change=()=>update(n=>n+1)
    window.addEventListener(preferences,change)
    window.addEventListener('storage',change)
    network?.addEventListener('change',change)
    return ()=>{
      window.removeEventListener(preferences,change)
      window.removeEventListener('storage',change)
      network?.removeEventListener('change',change)
    }
  },[])
  return {automatic:!flags().includes('manual'),wifi:flags().includes('wifi'),restricted:blocked()}
}
export function useSavedPreview(item:Exercise,active:boolean){
  const [src,set]=useState<{id:string,url:string}>()
  useEffect(()=>{
    if(!active||!item.stream||!item.hd||!window.caches)return
    const id=key(item)
    let url='',generation=0
    const check=async()=>{
      const n=++generation
      const response=await (await caches.open(bucket)).match(id)
      if(n!==generation||Boolean(response)===Boolean(url))return
      const blob=await response?.blob()
      if(n!==generation)return
      if(url)URL.revokeObjectURL(url)
      url=blob?URL.createObjectURL(blob):''
      set({id,url})
    }
    const refresh=()=>void check().catch(()=>{})
    refresh()
    window.addEventListener(changed,refresh)
    return ()=>{generation++;if(url)URL.revokeObjectURL(url);window.removeEventListener(changed,refresh);set(undefined)}
  },[item,active])
  return active&&item.stream&&src?.id===key(item)?src.url:undefined
}
const pending=new Map<string,Promise<void>>()
export function cacheVideo(x:Exercise,signal=new AbortController().signal):Promise<void>{
  if(withheldDemo(x.id)||!x.stream||x.stream.included)return Promise.resolve()
  const id=key(x)
  const existing=pending.get(id)
  if(existing)return existing.catch((error):Promise<void>=>{
    if(error?.name==='AbortError'&&!signal.aborted&&!blocked())return cacheVideo(x,signal)
    throw error
  })
  const task=download(x,signal).finally(()=>pending.delete(id))
  pending.set(id,task)
  return task
}
async function download(x:Exercise,signal:AbortSignal){
  const before=await inventory()
  if(before.urls.has(key(x)))return
  if(before.used+x.stream!.bytes>limit)throw Error()
  if(blocked())throw Error(wifiMessage)
  const job=new AbortController()
  const cancel=()=>job.abort()
  const check=()=>{if(blocked())cancel()}
  signal.throwIfAborted()
  signal.addEventListener('abort',cancel)
  network?.addEventListener('change',check)
  window.addEventListener(preferences,check)
  window.addEventListener('storage',check)
  let bytes:ArrayBuffer
  try{
    const response=await fetch(file(x),{cache:'no-store',signal:job.signal})
    if(response.status!==200)throw Error()
    bytes=await response.arrayBuffer()
  }finally{
    signal.removeEventListener('abort',cancel)
    network?.removeEventListener('change',check)
    window.removeEventListener(preferences,check)
    window.removeEventListener('storage',check)
  }
  if(bytes.byteLength!==x.stream!.bytes)throw Error()
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==x.stream!.hash)throw Error()
  const save=async()=>{
    const {cache,used,urls}=await inventory()
    if(urls.has(key(x)))return
    const estimate=await navigator.storage?.estimate?.()
    if(used+bytes.byteLength>limit||estimate?.quota&&estimate.quota-(estimate.usage??0)<bytes.byteLength+10485760)throw Error()
    signal.throwIfAborted()
    await cache.put(key(x),new Response(bytes,{headers:{
      'Content-Length':String(bytes.byteLength),'Content-Type':'video/mp4','Accept-Ranges':'bytes'
    }}))
  }
  if(navigator.locks)await navigator.locks.request(bucket,save)
  else await save()
  window.dispatchEvent(new Event(changed))
}

export function Downloads({items,manage=false,day=false,auto=false}:{items:Exercise[],manage?:boolean,day?:boolean,auto?:boolean}){
  const {automatic,wifi,restricted}=useVideoSettings()
  function configure(on:boolean,only:boolean){
    try{
      localStorage.setItem(preferences,(on?'':'manual')+(only?'wifi':''))
      window.dispatchEvent(new Event(preferences))
      tell('')
    }catch{tell('ذخیره تنظیمات ممکن نشد.')}
  }
  const [snapshot,set]=useState<Awaited<ReturnType<typeof inventory>>>()
  const [message,tell]=useState('')
  const [busy,wait]=useState(false)
  const controller=useRef<AbortController|null>(null)
  const videos=[...new Map(items.filter(x=>x.stream&&!withheldDemo(x.id)).map(x=>[x.hd,x])).values()]
  const selection=videos.map(x=>x.hd).join(',')
  useEffect(()=>{tell('');wait(false);return ()=>{
    controller.current?.abort()
    controller.current=null
  }},[selection])
  useEffect(()=>{
    const update=()=>{if(navigator.serviceWorker?.controller)void refresh()}
    update()
    window.addEventListener(changed,update)
    window.addEventListener('focus',update)
    navigator.serviceWorker?.addEventListener('controllerchange',update)
    return ()=>{
      window.removeEventListener(changed,update)
      window.removeEventListener('focus',update)
      navigator.serviceWorker?.removeEventListener('controllerchange',update)
    }
  },[selection])
  const missing=videos.filter(x=>!snapshot?.urls.has(key(x)))
  const saved=videos.filter(x=>snapshot?.urls.has(key(x)))
  const over=(snapshot?.used??0)+total(missing)>limit
  const canStart=auto&&automatic&&!restricted&&!!snapshot&&!over
  useEffect(()=>{
    if(!canStart)return
    const start=()=>{if(navigator.onLine&&missing.length&&!controller.current)void run()}
    start()
    window.addEventListener('online',start)
    return ()=>window.removeEventListener('online',start)
  },[canStart,selection])
  if(!manage&&!videos.length)return null
  async function refresh(){
    try{
      if(!navigator.serviceWorker?.controller)throw Error()
      set(await inventory())
    }catch{tell('برای دانلود، پس از بارگذاری کامل صفحه را تازه کن و دسترسی مرورگر به حافظه را بررسی کن.')}
  }
  async function run(remove?:Exercise[]){
    if(controller.current)return
    const job=controller.current=new AbortController()
    wait(true);tell('')
    try{
      if(remove){
        const cache=await caches.open(bucket)
        for(const x of remove)await cache.delete(key(x))
        window.dispatchEvent(new Event(changed))
      }else{
        for(const x of missing){
          job.signal.throwIfAborted()
          await cacheVideo(x,job.signal)
          await refresh()
        }
      }
      if(controller.current===job)tell(remove?'ویدیوهای انتخابی از حافظه دستگاه پاک شدند.':'دانلود کامل شد.')
    }catch{
      if(controller.current===job)tell(job.signal.aborted?'دانلود متوقف شد. فایل‌های کامل حفظ می‌شوند.':'دانلود یا حذف کامل نشد. اتصال و فضای آزاد را بررسی کن. فایل‌های کامل حفظ می‌شوند.')
    }finally{
      await refresh()
      if(controller.current===job){controller.current=null;wait(false)}
    }
  }
  if(!manage&&snapshot&&!missing.length)return day?<small role="status">ویدیوهای جلسه آمادهٔ اجرای آفلاین هستند.</small>:null
  if(!manage&&restricted)return <small role="status">{wifiMessage}</small>
  if(day){
    if(!snapshot)return message?<small role="status">{message}</small>:null
    return <section className="day-download" style={{marginTop:16}}>
      {busy?<><progress style={{width:"100%",accentColor:"var(--accent)"}} aria-label="پیشرفت دانلود" value={videos.length-missing.length} max={videos.length}/>
        <button type="button" onClick={()=>controller.current?.abort()}>توقف دانلود</button></>:
        <button type="button" disabled={over} onClick={()=>void run()}>دانلود کل تمرین برای اجرای آفلاین · {size(total(missing))}</button>}
      {(busy||message)&&<small>{fa(videos.length-missing.length)} از {fa(videos.length)} ویدیو آماده است.</small>}
      {over&&<small>از مدیریت دانلودهای آفلاین در بخش حرکات فضا آزاد کن.</small>}
      {message&&<small role="status">{message}</small>}
    </section>
  }
  return <details className="downloads" onToggle={e=>{if(e.currentTarget.open)void refresh()}}>
    <summary>{manage?'مدیریت دانلودهای آفلاین':'ویدیوهای آفلاین · '+size(total(videos))}</summary>
    {manage&&<>
      <label><input type="checkbox" checked={automatic} onChange={e=>configure(e.target.checked,wifi)}/> دانلود خودکار هنگام باز کردن تمرین</label>
      <label><input type="checkbox" checked={wifi} onChange={e=>configure(automatic,e.target.checked)}/> دانلود ویدیو فقط با Wi-Fi</label>
      {restricted&&<small role="status">{wifiMessage}</small>}
      {wifi&&!network?.type&&<small>این مرورگر نوع اتصال را اعلام نمی‌کند. برای دریافت ویدیوی جدید، گزینهٔ فقط Wi-Fi را خاموش کن.</small>}
    </>}
    {snapshot&&<>
      <small>دانلودهای این مرورگر · {size(snapshot.used)} از {size(limit)} · مشترک بین حساب‌ها</small>
      {manage&&!!missing.length&&!restricted&&!busy&&<button type="button" disabled={over} onClick={()=>void run()}>دانلود همهٔ ویدیوها · {size(total(missing))}</button>}
      {manage&&busy&&<button type="button" onClick={()=>controller.current?.abort()}>توقف دانلود</button>}
      {!manage&&<>
        <progress value={videos.length-missing.length} max={videos.length}/>
        <small>{fa(videos.length-missing.length)} از {fa(videos.length)} ویدیو آماده است.</small>
        {items.some(x=>!x.stream)&&<small>برای بعضی حرکت‌ها ویدیوی HD موجود نیست.</small>}
        {over&&<small>برای این برنامه ابتدا از بخش مدیریت دانلودها فضا آزاد کن.</small>}
        {busy?<button type="button" onClick={()=>controller.current?.abort()}>توقف دانلود</button>:
          !!missing.length&&<button type="button" disabled={over} onClick={()=>void run()}>دانلود آفلاین · {size(total(missing))}</button>}
      </>}
      {manage&&saved.map(x=><button type="button" disabled={busy} className="text-btn" key={x.hd}
        onClick={()=>void run([x])}>حذف {x.title} · {size(x.stream!.bytes)}</button>)}
      {!!saved.length&&<button type="button" className="text-btn" disabled={busy} onClick={()=>{
        if(confirm('فایل‌های ویدیویی انتخابی از این مرورگر حذف شوند؟ برنامه‌ها و سوابق حفظ می‌شوند.'))void run(saved)
      }}>{manage?'حذف همه دانلودها':'حذف دانلودهای این بخش'}</button>}
    </>}
    {message&&<small role="status">{message}</small>}
  </details>
}
