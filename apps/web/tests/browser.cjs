// Run after npm run build with Playwright available on NODE_PATH.
const {chromium,webkit,devices}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
async function check(engine,device){
  const browser=await engine.launch(engine===chromium && process.env.CHROME ? {channel:'chrome'} : {})
  try {
    const p=await browser.newPage(devices[device])
    p.setDefaultTimeout(5000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('https://library.test/**',r=>{
      const file=new URL(r.request().url()).pathname
      if(file!=='/' && !/^\/assets\/[\w.-]+$/.test(file))return r.abort()
      return r.fulfill({path:path.join(__dirname,'../dist',file==='/'?'index.html':file)})
    })
    await p.goto('https://library.test/')
    await p.getByText('۶۷۹ حرکت').waitFor()
    const input=p.getByRole('searchbox')
    await input.fill('Dumbbell Bench Press')
    await p.locator('summary').filter({hasText:'پرس سینه دمبل'}).first().click()
    assert(await p.locator('details[open] li').count())
    await input.fill('اسکوات')
    await p.locator('summary').first().waitFor()
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.deepEqual(errors,[])
    console.log(device,'browser emulation passed')
  }finally{await browser.close()}
}
check(chromium,'Pixel 7').then(()=>check(webkit,'iPhone 13')).catch(e=>{console.error(e);process.exitCode=1})
