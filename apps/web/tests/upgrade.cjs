// Serve an untouched previous build and a candidate at the same isolated loopback origin.
const {chromium,devices}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const assert=require('node:assert/strict')
const http=require('node:http')
const old=process.env.HAMSET_PREVIOUS_MEDIA
if(!old)throw Error('Set HAMSET_PREVIOUS_MEDIA to a local copy of the previous media directory')
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'hamset-test-'))
let root=old,context,page,count=0
const server=http.createServer((req,res)=>{
  if(++count%200===0)console.log('requests',count)
  if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
  const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  if(!/^[a-zA-Z0-9._/-]+$/.test(file)||file.includes('..')||!fs.existsSync(path.join(root,file))){
    console.log('missing',file);res.writeHead(404);res.end();return
  }
  if(file==='library-sw.js')console.log('Worker requested from',root)
  const mime={js:'application/javascript',css:'text/css',html:'text/html',json:'application/json',mp4:'video/mp4',webp:'image/webp'}
  const body=fs.readFileSync(path.join(root,file))
  res.writeHead(200,{'Content-Length':body.length,'Content-Type':mime[file.split('.').at(-1)]||'application/octet-stream','Cache-Control':'no-cache'})
  res.end(body)
})
const launch=async()=>{
  context=await chromium.launchPersistentContext(profile,{...devices['Pixel 7'],channel:process.env.CHROME?'chrome':undefined,headless:true})
  page=context.pages()[0]
  await page.bringToFront()
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,160))})
  page.setDefaultTimeout(20000)
  context.on('requestfailed',req=>console.log('failure',req.url(),req.failure()))
}
const click=name=>page.getByRole('button',{name,exact:true}).click()
const read=()=>page.evaluate(()=>new Promise(resolve=>{
  const req=indexedDB.open('hamset-preview-profile')
  req.onsuccess=()=>{
    const r=req.result.transaction('profiles').objectStore('profiles').get('local')
    r.onsuccess=()=>{req.result.close();resolve(r.result)}
  }
}))
;(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const url='http://127.0.0.1:'+server.address().port+'/'
  try{
    await launch()
    await page.goto(url)
    await click('ادامه به‌عنوان مهمان')
    const status=setInterval(async()=>console.log(count,await page.evaluate(async()=>{
      const reg=await navigator.serviceWorker.getRegistration()
      return [reg?.installing?.state,reg?.active?.state,document.visibilityState]
    }).catch(()=>[])),15000)
    try{await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:180000,polling:300})}finally{clearInterval(status)}
    await page.getByRole('button',{name:/^(برنامه من|پروفایل)$/}).click()
    await page.getByText('انتقال از نسخه قبلی').click()
    const sample={p:{name:'QA',days:[0],home:0,gear:[],focus:[],risk:[],goal:0,level:1,min:30,rest:0},history:[],plans:{},
      run:{date:'2026-12-29',q:Array.from({length:5},(_,i)=>({id:230,time:0,j:i+1,kg:5,reps:9})),
        log:[],i:0,since:0,elapsed:0,resting:false,rest:0,until:0}}
    await page.getByLabel(/فایل پشتیبان تا/).setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))})
    await click('تأیید انتقال')
    await page.locator('.resume-card').click()
    await click('ادامه جلسه')
    await click('ثبت ست')
    await page.getByText('ست ۲',{exact:true}).waitFor()
    const before=await read()
    root=path.resolve('dist')
    console.log('Requesting update')
    await page.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready
      const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}))
      await reg.update()
      return Promise.race([changed,new Promise((_,reject)=>setTimeout(()=>reject(Error('Update timeout')),180000))])
    })
    console.log('Update activated')
    await page.reload()
    await page.locator('.resume-card').click()
    assert.equal((await read()).index.active.id,before.index.active.id)
    await page.getByRole('button',{name:'ثبت ست'}).dblclick()
    await page.waitForTimeout(500)
    assert.equal((await read()).work.run.i,2)
    await click('ثبت ست')
    await page.getByText('ست ۴',{exact:true}).waitFor()
    const saved=await read()
    assert.equal(saved.work.run.log.length,3)
    console.log('Closing browser')
    await context.close()
    await new Promise(resolve=>server.close(resolve))
    await launch()
    console.log('Relaunching offline')
    await context.setOffline(true)
    await page.goto(url)
    await click('ادامه به‌عنوان مهمان')
    await page.locator('.resume-card').click()
    await page.getByText('ست ۴',{exact:true}).waitFor()
    assert.deepEqual((await read()).index.active,saved.index.active)
    await page.waitForFunction(()=>document.querySelector('.workout video')?.currentTime>0)
    await click('رد کردن')
    await page.waitForTimeout(450)
    await click('ثبت ست')
    await page.locator('.workout').waitFor({state:'detached'})
    const done=await read()
    assert.equal(done.work.history[0].done,false)
    assert.equal(done.work.history[0].log.length,4)
    assert.equal(done.index.history[0].id,saved.index.active.id)
    console.log('Upgrade, double tap, process restart offline at set 4 and skipped step passed')
  }finally{await context?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
