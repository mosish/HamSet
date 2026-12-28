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
