// Run after npm run build with Playwright available on NODE_PATH.
const {chromium,webkit,devices}=require('playwright')
const assert=require('node:assert/strict')
async function check(engine,device,url){
  const browser=await engine.launch(engine===chromium && process.env.CHROME ? {channel:'chrome'} : {})
  try {
    const p=await browser.newPage(devices[device])
    p.setDefaultTimeout(12000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(url)
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
    await p.getByText('۷۱۵ حرکت').waitFor()
    await p.getByLabel('فقط انیمیشن HD').check()
    await p.getByText('۷۰۲ حرکت').waitFor()
    await p.getByLabel('فقط انیمیشن HD').uncheck()
    const input=p.getByRole('searchbox')
    await input.fill('Dumbbell Bench Press')
    await p.locator('.entry').filter({hasText:'پرس سینه دمبل'}).first().click()
    assert(await p.locator('dialog li').count())
    assert.equal(await p.locator('dialog canvas').count(),0)
    await p.waitForFunction(()=>document.querySelector('video')?.currentTime>0)
    assert.equal(await p.locator('dialog button').filter({hasText:'انیمیشن هم‌ست'}).count(),0)
    await p.tap('video')
    assert(await p.locator('video').evaluate(v=>v.paused))
    await p.tap('video')
    await p.waitForFunction(()=>!document.querySelector('video').paused)
    assert.match(await p.locator('video').getAttribute('src'),/hd\/2002\.mp4$/)
    await p.waitForFunction(()=>document.querySelector('video').currentTime>0)
    assert.equal(await p.locator('.option').count(),3)
    await p.getByText('گزینه‌های بیشتر').click()
    assert(await p.locator('.option').count()>3)
    await p.locator('.option').first().click()
    await p.getByText('بازگشت',{exact:true}).click()
    await p.getByText('بستن',{exact:true}).click()
    assert.equal(await input.inputValue(),'Dumbbell Bench Press')
    await input.fill('اسکوات')
    await p.locator('.entry').first().waitFor()
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await p.getByLabel('راهنماهای تکمیلی').check()
    await input.fill('')
    await p.getByText('۱٬۱۵۵ حرکت').waitFor()
    assert.deepEqual(await p.evaluate(async()=>{
      const resp=await fetch('./hd/2001.mp4',{headers:{Range:'bytes=0-31'}})
      return [resp.status,(await resp.arrayBuffer()).byteLength]
    }),[206,32])
    if(engine===chromium){
      await p.context().setOffline(true)
      await p.reload()
      await p.getByText('۷۱۵ حرکت').waitFor()
      await input.fill('Barbell Bench Press')
      await p.locator('.entry').first().click()
      await p.locator('dialog li').first().waitFor()
      assert.equal(await p.evaluate(async()=>(await fetch('./hd/2001.mp4')).status),200)
    }
    await p.reload()
    await p.getByText('برنامه من',{exact:true}).click()
    await p.getByText('شروع پرسش‌نامه').click()
    const next=()=>p.getByRole('button',{name:'ادامه',exact:true}).click()
    const choose=(key,value)=>p.locator('input[name="'+key+'"][value="'+value+'"]').check()
    await p.fill('[name=name]','آزمون')
    await next()
    await choose('level',0)
    await next()
    await next()
    await choose('goal',1)
    await next()
    await choose('home',1)
    await p.fill('[name=min]','30')
    await next()
    await p.locator('form [role=alert]').waitFor()
    await choose('days',0)
    await next()
    await choose('hold',0)
    for(let i=0;i<4;i++)await next()
    const save=()=>p.getByText('ذخیره و نمایش برنامه').click()
    await save()
    await p.locator('.intake .entry').first().waitFor()
    await p.reload()
    await p.getByText('برنامه من',{exact:true}).click()
    await p.getByText('برنامه هفتگی آزمون').waitFor()
    await p.getByText('ویرایش پروفایل').click()
    for(let i=0;i<5;i++)await next()
    await choose('hold',1)
    for(let i=0;i<4;i++)await next()
    await p.evaluate(()=>{
      const put=IDBObjectStore.prototype.put
      IDBObjectStore.prototype.put=function(...args){
        IDBObjectStore.prototype.put=put
        const request=put.apply(this,args)
        this.transaction.abort()
        return request
      }
    })
    await save()
    await p.locator('form [role=alert]').waitFor()
    assert.equal(await p.evaluate(async()=>{
      return new Promise((resolve,reject)=>{
        const req=indexedDB.open('hamset-preview-profile')
        req.onerror=()=>reject(req.error)
        req.onsuccess=()=>{
          const read=req.result.transaction('profiles').objectStore('profiles').get('local')
          read.onsuccess=()=>{req.result.close();resolve(read.result.answers.hold[0])}
        }
      })
    }),'0')
    await save()
    await p.getByText(/پیشنهاد خودکار تا بررسی/).waitFor()
    assert.equal(await p.locator('.intake .entry').count(),0)
    await p.getByText('حذف پروفایل محلی').click()
    await p.getByText('تأیید حذف پروفایل').click()
    await p.getByText('شروع پرسش‌نامه').waitFor()
    await p.getByText('انتقال از نسخه قبلی').click()
    const upload=raw=>p.locator('input[type=file]').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(raw)})
    await upload('{')
    await p.locator('.intake [role=alert]').waitFor()
    const date='2026-01-03',step={id:225,time:0,j:1,kg:5,reps:10}
    const raw=JSON.stringify({p:{name:'مهمان',days:[0],home:0,gear:[],focus:[],risk:[],goal:0,level:1,min:30,rest:60},
      plans:{[date]:{ids:[225],before:[],after:[],sets:2,reps:10,rest:60,gear:[],risk:[],targets:[]}},history:[],
      run:{date,i:0,q:[step,{...step,j:2}],log:[],since:1,elapsed:0,until:0,rest:60,resting:false}})
    await upload(raw)
    await p.getByText('انصراف از انتقال').click()
    await upload(raw)
    await p.getByText('تأیید انتقال').click()
    await p.getByText('برنامه هفتگی مهمان').waitFor()
    await p.reload()
    await p.getByText('برنامه من',{exact:true}).click()
    await p.getByText('دریافت فایل اصلی انتقال').waitFor()
    assert.equal(await p.locator('input[type=file]').count(),0)
    assert.deepEqual(errors,[])
    console.log(device,'browser emulation passed')
  }finally{await browser.close()}
}
async function run(){
  const {preview}=await import('vite')
  const server=await preview({root:__dirname+'/..',preview:{host:'127.0.0.1',port:0}})
  try{
    const url=server.resolvedUrls.local[0]
    await check(chromium,'Pixel 7',url)
    await check(webkit,'iPhone 13',url)
  }finally{await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
