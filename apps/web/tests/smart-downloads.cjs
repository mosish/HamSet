const {chromium,webkit,devices}=require('playwright')
const assert=require('node:assert/strict')
async function test(engine){
  const requests=[]
  const server=await (await import('vite')).preview({root:__dirname+'/..',preview:{host:'127.0.0.1',port:0},
    plugins:[{name:'count-videos',configurePreviewServer(s){
      s.middlewares.use((req,res,next)=>{if(req.url.includes('.mp4'))requests.push(req.url);next()})
    }}]})
  const browser=await engine.launch(engine===chromium&&process.env.CHROME?{channel:'chrome'}:{})
  try{
    const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:430,height:932}})
    p.setDefaultTimeout(15000)
    await p.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:new EventTarget()}))
    await p.goto(server.resolvedUrls.local[0])
    await p.getByText('ادامه به‌عنوان مهمان').click()
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
    await p.getByRole('button',{name:'حرکات',exact:true}).click()
    await p.getByText('۴۰۱ حرکت').waitFor()
    const manage=p.locator('.downloads')
    await manage.locator('summary').click()
    const wifi=manage.getByLabel(/Wi-Fi/)
    await wifi.check()
    await manage.getByText(/نوع اتصال/).waitFor()
    const open=async()=>{
      await p.getByRole('searchbox').fill('Standing Cable Hip Abduction')
      await p.locator('.entry').first().click()
    }
    await open()
    await p.locator('dialog').getByText(/Wi-Fi/).waitFor()
    assert.deepEqual(requests,[])
    const network=type=>p.evaluate(t=>{
      navigator.connection.type=t
      navigator.connection.dispatchEvent(new Event('change'))
    },type)
    await network('cellular')
    await p.locator('dialog').getByText(/Wi-Fi/).waitFor()
    assert.deepEqual(requests,[])
    await network('wifi')
    await p.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>0)
    const nativeFallback=await p.locator('dialog video').evaluate(v=>!v.src.startsWith('blob:'))
    if(!nativeFallback)assert.equal(requests.length,1)
    else assert.equal(engine,webkit)
    assert.equal(new Set(requests).size,1)
    const movie=requests[0]
    await p.getByText('بستن',{exact:true}).click()
    await network('cellular')
    await server.close()
    await p.reload({waitUntil:'domcontentloaded'})
    await p.getByRole('button',{name:'حرکات',exact:true}).click()
    await manage.locator('summary').click()
    assert(await wifi.isChecked())
    const offline=await p.evaluate(async url=>{
      const response=await fetch(url,{headers:{Range:'bytes=0-31'}})
      return [response.status,(await response.arrayBuffer()).byteLength]
    },movie)
    assert.deepEqual(offline,[206,32])
    if(!nativeFallback){
      await open()
      await p.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>0)
    }
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    console.log(engine.name(),'No initial video requests, Wi-Fi gating, offline range and preference persistence passed',
      nativeFallback?'Native fallback used, offline playback unverified':'Single download and offline playback passed')
  }finally{
    await browser.close()
    if(server.httpServer.listening)await server.close()
  }
}
test(chromium).then(()=>test(webkit)).catch(e=>{console.error(e);process.exitCode=1})
