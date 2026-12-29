// Generate an audited support snippet for a still-open release 8 page.
// No auth data, network requests or writes to the original profile.
const {buildSync}=require('esbuild')
const {writeFileSync}=require('node:fs')
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const origin='https://hamset-device-test-9e003e9.affableheather3.chatgpt.site'
const bundle=contents=>buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,
  legalComments:'none',treeShaking:true}).outputFiles[0].text
const script=bundle(`
import {encode,indexed} from './src/backup.ts'
async function rescue(){
  if(location.origin!==${JSON.stringify(origin)})throw Error('Open the original offline page first')
  const owner=prompt('برای مهمان local و برای حساب فقط شناسه کاربری خودت را وارد کن. رمز عبور وارد نکن.','local')?.trim()
  if(!owner)return
  if(owner!=='local'&&!/^[0-9a-f-]{36}$/.test(owner))throw Error('Invalid identifier')
  const record=await new Promise((resolve,reject)=>{
    const open=indexedDB.open('hamset-preview-profile')
    open.onupgradeneeded=()=>open.transaction.abort()
    open.onerror=()=>reject(open.error)
    open.onsuccess=()=>{
      const db=open.result
      const req=db.transaction('profiles','readonly').objectStore('profiles').get(owner==='local'?owner:'user:'+owner)
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>resolve(req.result)
      db.close()
    }
  })
  if(!record||record.version!==1||!record.answers)throw Error('Profile unavailable')
  if(!confirm('خروجی خصوصی و بدون رمزگذاری برای '+(record.answers.name?.[0]||'پروفایل')+' با '+(record.work?.history?.length||0)+' جلسه ذخیره شود؟'))return
  const value=record.index?record:indexed(record)
  if(!record.index){
    // Stable IDs for repeated exports of the same unchanged legacy snapshot.
    const seed=JSON.stringify([owner,record.revision,record.work?.history,record.work?.run])
    const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('')
    const prefix=await digest(seed)
    let n=0
    async function visit(x){
      if(!x||typeof x!=='object')return
      if(x.id)x.id=(await digest(prefix+':'+n++)).slice(0,36)
      for(const child of Object.values(x))await visit(child)
    }
    await visit(value.index)
  }
  const json=await encode(owner,value)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}))
  a.download='hamset-recovery-'+Date.now()+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
rescue().catch(()=>alert('خروجی تهیه نشد. نشانی نسخه قدیمی و شناسه پروفایل را بررسی کن.'))
`)
;(async()=>{
  const browser=await chromium.launch(process.env.CHROME?{channel:'chrome'}:{})
  try{
    const p=await browser.newPage()
    await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
    await p.goto(origin+'/media/')
    p.on('dialog',d=>d.accept(d.type()==='prompt'?'local':undefined))
    await p.evaluate(()=>new Promise(resolve=>{
      const req=indexedDB.open('hamset-preview-profile',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('profiles').add({version:1,answers:{},work:{plans:{},history:[{date:'2026-12-01',sec:18,total:0,done:true,log:[]}]}},'local')
      req.onsuccess=()=>{req.result.close();resolve()}
    }))
    const {decode}=await import('../src/backup.ts')
    let id
    for(let i=0;i<2;i++){
      const download=p.waitForEvent('download',{timeout:5000})
      await p.addScriptTag({content:script})
      const json=require('node:fs').readFileSync(await (await download).path(),'utf8')
      const {record}=await decode(json,'local',new Set(),()=>{})
      assert.equal(record.work.history.length,1)
      if(i)assert.equal(record.index.history[0].id,id)
      id=record.index.history[0].id
    }
    if(process.argv[2])writeFileSync(process.argv[2],script)
    console.log('Legacy export verified twice')
  }finally{await browser.close()}
})()
