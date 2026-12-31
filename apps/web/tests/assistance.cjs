const {chromium,devices}=require('playwright')
const assert=require('node:assert/strict')
async function check(){
  const {preview}=await import('vite')
  const server=await preview({root:__dirname+'/..',preview:{host:'127.0.0.1',port:0}})
  const browser=await chromium.launch(process.env.CHROME?{channel:'chrome'}:{})
  try{
    const page=await browser.newPage(devices['Pixel 7'])
    page.setDefaultTimeout(8000)
    const click=name=>page.getByRole('button',{name,exact:true}).click()
    await page.goto(server.resolvedUrls.local[0])
    await click('ادامه به‌عنوان مهمان')
    await page.getByRole('button',{name:/^(برنامه من|پروفایل)$/}).click()
    await page.getByText('انتقال از نسخه قبلی').click()
    const q=['assisted-pull-up','assisted-pull-up','band-assisted-chin-up'].map((slug,i)=>({
      id:'planfit:'+slug,time:0,j:i===1?2:1,kg:0,reps:8
    }))
    const sample={p:{name:'QA',days:[0],home:0,gear:[13,42,54],focus:[],risk:[],goal:0,level:1,min:30,rest:0},history:[],plans:{},
      run:{date:'2026-12-29',q,log:[],i:0,since:0,elapsed:0,resting:false,rest:0,until:0}}
    await page.getByLabel(/فایل پشتیبان تا/).setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))})
    await click('تأیید انتقال')
    await page.locator('.resume-card').click()
    await click('ادامه جلسه')
    const field=page.locator('input[name=assistKg]')
    await field.fill('22.5')
    assert.equal(await page.locator('input[name=kg]').count(),0)
    await click('ثبت ست')
    await page.getByText('ست ۲',{exact:true}).waitFor()
    assert.equal(await field.inputValue(),'22.5')
    await page.waitForTimeout(450)
    await click('ثبت ست')
    await page.getByText(/کمک کش را/).waitFor()
    assert.equal(await page.locator('input[name=kg],input[name=assistKg]').count(),0)
    await page.waitForTimeout(450)
    await click('ثبت ست')
    await page.locator('.workout').waitFor({state:'detached'})
    console.log('Machine assistance and band-only logging passed')
  }finally{await browser.close();await server.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
