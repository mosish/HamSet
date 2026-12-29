import {useState} from 'react'
import {combine,decode,encode} from './backup'
import {listArchives,profileStore,type RecordV1,type Archive} from './profileStore'
import type {ExerciseKey} from './catalog'

function download(text:string){
  const link=document.createElement('a')
  link.download='hamset-'+Date.now()+'.json'
  link.href=URL.createObjectURL(new Blob([text],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
const archived=(a:Archive)=>a.index?{...a.record,index:a.index}:a.record
const date=(n:number)=>new Date(n).toLocaleString('fa-IR')
const fa=(n:number)=>n.toLocaleString('fa-IR')
export function Backups({owner,record,ids,check,done,disabled}:{owner:string,record?:RecordV1,
  ids:Set<ExerciseKey>,check:(v:RecordV1)=>void,done:(v:RecordV1)=>void,disabled:boolean}){
  const [busy,wait]=useState(false)
  const [message,tell]=useState('')
  const [archives,list]=useState<Archive[]>([])
  const [preview,show]=useState<{before?:RecordV1,next:RecordV1,created:number}>()
  async function attempt(task:()=>Promise<void>){
    wait(true);tell('')
    try{await task()}catch{
      tell('عملیات انجام نشد. فایل، حساب، فضای دستگاه و تغییرات تب‌های دیگر را بررسی کن. اگر دو جلسه فعال متفاوت داری، ابتدا جلسه فعلی را تمام کن.')
    }finally{wait(false)}
  }
  async function prepare(text:string){
    const {record:incoming,created}=await decode(text,owner,ids,check)
    const next=combine(record,incoming,created)
    check(next)
    show({before:record,next,created})
  }
  async function exportFile(value:RecordV1,at?:number){
    const text=await encode(owner,value,at)
    await decode(text,owner,ids,check)
    download(text)
  }
  const work=preview?.next.work
  return <details onToggle={e=>{
    if(e.currentTarget.open)void attempt(async()=>list(await listArchives(owner)))
    else show(undefined)
  }}>
    <summary>پشتیبان‌گیری و بازیابی</summary>
    <p>فایل شامل پاسخ‌های شخصی، برنامه‌ها، سوابق، جلسه فعال و فایل اولیه انتقال است. رمزگذاری نشده و فقط برای همین {owner==='local'?'حالت مهمان':'حساب'} قابل بازیابی است. یک نسخه خارج از مرورگر نگه دار.</p>
    <fieldset disabled={busy||disabled}>
      {record&&<>
        <button type="button" onClick={()=>void attempt(async()=>{
          const latest=await profileStore(owner,'read')
          if(!latest)throw Error()
          await exportFile(latest)
        })}>دریافت پشتیبان کامل</button>
        <button type="button" onClick={()=>void attempt(async()=>{
          await profileStore(owner,'checkpoint',record)
          list(await listArchives(owner));tell('نسخه روی این مرورگر ذخیره شد.')
        })}>ذخیره نسخه روی دستگاه</button>
      </>}
      <label className="answer">انتخاب فایل پشتیبان هم‌ست
        <input type="file" accept=".json,application/json" onChange={e=>{
          const file=e.target.files?.[0]
          e.target.value='';show(undefined)
          if(file)void attempt(async()=>prepare(await file.text()))
        }}/>
      </label>
      {archives.map(a=><details key={a.id}>
        <summary>{date(a.at)} · {fa(a.record.work?.history.length??0)} جلسه</summary>
        <button type="button" onClick={()=>void attempt(()=>exportFile(archived(a),a.at))}>دریافت این نسخه</button>
        <button type="button" onClick={()=>{show(undefined);void attempt(async()=>prepare(await encode(owner,archived(a),a.at)))}}>بررسی برای بازیابی</button>
      </details>)}
      {preview&&work&&<div>
        <h3>پس از بازیابی</h3>
        <p>زمان نسخه · {date(preview.created)}</p>
        <p>{preview.next.answers.name?.[0]} · {fa(Object.keys(work.plans).length)} برنامه · {fa(work.history.length)} جلسه · {fa(work.history.reduce((n,h)=>n+h.log.length,work.run?.log.length??0))} ثبت تمرین</p>
        <p>{work.run?'جلسه نیمه‌تمام · مرحله '+fa(work.run.i+1):'بدون جلسه فعال'}</p>
        <p>پاسخ‌ها و برنامه‌های هم‌تاریخ از نسخه انتخابی می‌آیند. سوابق فعلی حفظ می‌شوند. نسخه قبلی روی دستگاه می‌ماند و همگام‌سازی خاموش می‌شود.</p>
        <button type="button" onClick={()=>void attempt(async()=>{
          const value=await profileStore(owner,'recover',preview.before,preview.next)
          if(!value)throw Error()
          show(undefined);done(value)
        })}>تأیید بازیابی</button>
        <button type="button" onClick={()=>show(undefined)}>انصراف از بازیابی</button>
      </div>}
    </fieldset>
    {message&&<p role="status">{message}</p>}
  </details>
}
