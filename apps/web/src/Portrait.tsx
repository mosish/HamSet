import {useEffect,useRef,useState} from 'react'
import {portrait} from './profileStore'
export function Portrait({owner,name}:{owner:string,name:string}){
  const [photo,show]=useState<string|null>(null)
  const [busy,lock]=useState(true),[error,warn]=useState('')
  const input=useRef<HTMLInputElement>(null)
  useEffect(()=>{
    let live=true
    portrait(owner).then(p=>{if(live)show(p)}).catch(()=>warn('خواندن عکس ممکن نشد.')).finally(()=>{if(live)lock(false)})
    return ()=>{live=false}
  },[owner])
  async function change(file?:File){
    lock(true);warn('')
    try{
      let next=null
      if(file){
        if(!/^image\/(jpeg|png|webp)$/i.test(file.type)||file.size>15000000){
          warn('عکس JPG، PNG یا WebP تا ۱۵ مگابایت انتخاب کن.');return
        }
        const url=URL.createObjectURL(file)
        try{
          const img=new Image();img.src=url;await img.decode()
          const canvas=document.createElement('canvas')
          canvas.width=canvas.height=384
          const ctx=canvas.getContext('2d')!,w=img.naturalWidth,h=img.naturalHeight,s=Math.min(w,h)
          ctx.drawImage(img,(w-s)/2,(h-s)/2,s,s,0,0,384,384)
          next=canvas.toDataURL('image/jpeg',.87)
        }finally{URL.revokeObjectURL(url)}
      }
      show(await portrait(owner,next))
    }catch{warn('عکس ذخیره نشد. فایل و فضای دستگاه را بررسی کن.')}finally{lock(false)}
  }
  return <div className="profile-photo">
    <input ref={input} hidden type="file" aria-label="فایل عکس پروفایل" accept="image/jpeg,image/png,image/webp" onChange={e=>{
      const file=e.target.files?.[0];e.target.value='';if(file)void change(file)
    }}/>
    <button className="avatar" disabled={busy} aria-label="انتخاب عکس پروفایل" onClick={()=>input.current?.click()}>
      {photo?<img src={photo} alt="عکس پروفایل"/>:name.slice(0,1)}
      <span aria-hidden="true">＋</span>
    </button>
    <h2>{name}</h2>
    <button className="text-btn" disabled={busy} onClick={()=>input.current?.click()}>{photo?'تغییر عکس':'افزودن عکس'}</button>
    {photo&&<button className="text-btn" disabled={busy} onClick={()=>void change()}>حذف عکس</button>}
    <small>عکس فقط روی این دستگاه ذخیره می‌شود.</small>
    {error&&<p role="alert">{error}</p>}
  </div>
}
