import {useState} from 'react'
import {migrate} from './migration'
import {valid,type RecordV1} from './profileStore'
import type {ExerciseKey} from './catalog'
import type {Field} from './questionnaire'

export function ImportBackup({fields,ids,save}:{fields:Field[],ids:Set<ExerciseKey>,save:(data:RecordV1)=>void}){
  const [preview,set]=useState<RecordV1>()
  const [error,warn]=useState(false)
  const [reading,wait]=useState(false)
  async function load(file?:File){
    set(undefined);warn(false);wait(true)
    try{
      if(!file||file.size>10*1024*1024)throw Error()
      const data=migrate(await file.text(),fields,ids)
      if(!valid(fields,data.answers))throw Error()
      set({version:1,...data})
    }catch{warn(true)}finally{wait(false)}
  }
  return <details><summary>انتقال از نسخه قبلی</summary>
    <p>در «پشتیبان و بازیابی» نسخه قبلی، «دریافت فایل فعلی» را بزنید. فایل خصوصی است و فقط در همین مرورگر بررسی می‌شود.</p>
    <label className="answer">فایل پشتیبان تا ۱۰ مگابایت
      <input type="file" accept=".json,application/json" disabled={reading} onChange={e=>{void load(e.target.files?.[0]);e.target.value=''}}/>
    </label>
    {error&&<p role="alert">فایل نامعتبر، ناسازگار یا بزرگ است. چیزی ذخیره نشد.</p>}
    {preview?.work&&<>
      <h3>{preview.answers.name?.[0]}</h3>
      <p>{Object.keys(preview.work.plans).length} برنامه · {preview.work.history.length} گزارش · {preview.work.run?'جلسه نیمه‌تمام':'بدون جلسه فعال'}</p>
      <small>نسخه اصلی فایل هم در پروفایل محلی نگهداری می‌شود. جلسه قبلی از آخرین نقطه ذخیره‌شده در حالت مکث باز می‌شود. اگر قبلاً درباره توقف پیشنهادها پاسخی نداده‌اید، پروفایل را مرور کنید.</small>
      <button onClick={()=>save(preview)}>تأیید انتقال</button>
      <button onClick={()=>set(undefined)}>انصراف از انتقال</button>
    </>}
  </details>
}
export function downloadBackup(source:string){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([source],{type:'application/json'}))
  link.download='hamset-original.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
