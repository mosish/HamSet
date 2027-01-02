// Isolated development server and intercepted test-only Supabase endpoints.
const {chromium,webkit,devices}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const api='https://hamset-test.supabase.co'
async function check(browserType,device,url){
 const browser=await browserType.launch(browserType===chromium&&process.env.CHROME?{channel:'chrome'}:{})
 try{
  const context=await browser.newContext({...devices[device],deviceScaleFactor:1})
  const p=await context.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(10000)
  let current,failure
  await context.route(api+'/**',async route=>{
    const req=route.request(),endpoint=new URL(req.url()).pathname
    const reply=(json,status=200)=>route.fulfill({status,json,headers:{'Access-Control-Allow-Origin':'*'}})
    if(endpoint.endsWith('/hamset_profiles'))return reply([])
    if(endpoint.endsWith('/signup')||endpoint.endsWith('/token')){
      if(failure==='network')return route.abort('failed')
      if(failure)return reply({error_code:failure===400?'invalid_credentials':'unexpected',message:'fixture'},failure)
      const {email,password}=req.postDataJSON()
      if(password!=='fixture-pass')return reply({message:'Invalid credentials'},400)
      current={id:email.startsWith('a')?'user-a':'user-b',email,aud:'authenticated',role:'authenticated'}
      const header=Buffer.from(JSON.stringify({alg:'HS256'})).toString('base64url')
      const body=Buffer.from(JSON.stringify({sub:current.id,exp:Math.floor(Date.now()/1000)+3600,session_id:'fixture'})).toString('base64url')
      return reply({access_token:header+'.'+body+'.eA',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user:current})
    }
    if(endpoint.endsWith('/user'))return reply(current)
    if(endpoint.endsWith('/logout'))return reply({})
    return route.abort()
  })
  const click=name=>p.getByRole('button',{name,exact:true}).click()
  const shot=async label=>{
    await p.evaluate(async()=>{
      await document.fonts.ready
      const bg=document.querySelector('.portrait')
      if(bg){
        const src=getComputedStyle(bg).backgroundImage.match(/url\("([^"]+)"\)/)[1]
        const img=new Image()
        img.src=src
        await img.decode()
      }
    })
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(process.env.CAPTURE&&browserType===chromium)await p.screenshot({path:path.join(process.env.CAPTURE,label+'.png')})
  }
  await p.goto(url)
  await p.locator('.welcome').waitFor()
  await shot('welcome')
  for(const english of [true,false]){
    await click(english?'English':'فارسی')
    const login=english?'Sign in':'ورود'
    await click(english?login:'ورود به حساب')
    await p.fill('input[type=email]','fixture@example.test')
    await p.fill('input[type=password]','fixture-pass')
    for(const [kind,fa,en] of [
      ['network','ارتباط با سرویس ورود برقرار نشد','Could not connect'],
      [503,'سرویس ورود و ثبت‌نام موقتاً','Sign-in and registration are temporarily unavailable'],
      [400,'ایمیل یا رمز عبور درست نیست','Incorrect email or password'],
      [429,'تعداد تلاش‌ها زیاد است','Too many attempts'],
      [403,'ورود کامل نشد','Sign-in did not finish']
    ]){
      failure=kind
      await click(login)
      await p.locator('[role=alert]').filter({hasText:english?en:fa}).waitFor()
      assert(await p.getByRole('button',{name:login,exact:true}).isEnabled())
    }
    failure=undefined
    await p.locator('button.back').click()
  }
  await click('ورود به حساب')
  await shot('login')
  await click('حساب نداری؟ ثبت‌نام')
  await shot('signup')
  const send=async(email,create)=>{
    await p.fill('input[type=email]',email)
    await p.locator('input[type=password]').first().fill('fixture-pass')
    if(create)await p.locator('input[type=password]').last().fill('fixture-pass')
    await click(create?'ثبت‌نام و ادامه':'ورود')
  }
  await p.fill('input[type=email]','a@example.test')
  await p.locator('input[type=password]').first().fill('fixture-pass')
  await p.locator('input[type=password]').last().fill('wrong-confirm')
  await click('ثبت‌نام و ادامه')
  await p.locator('[role=alert]').waitFor()
  await send('a@example.test',true)
  await p.locator('.survey').waitFor()
  assert.equal(await p.locator('nav').count(),0)
  await shot('profile')
  await p.fill('[name=name]','کاربر الف')
  const next=()=>click('ادامه')
  const choice=(k,v)=>p.locator('input[name="'+k+'"][value="'+v+'"]').check()
  await next()
  await p.reload()
  await p.getByText('سابقه تمرین',{exact:true}).waitFor()
  await click('قبلی')
  assert.equal(await p.inputValue('[name=name]'),'کاربر الف')
  await next()
  await choice('level',1)
  await shot('level')
  await next()
  await shot('ability')
  await next()
  await choice('goal',1)
  await p.evaluate(()=>window.scrollTo(0,0))
  await shot('goal')
  await next()
  await choice('days',0)
  await shot('schedule')
  await choice('home',1)
  await p.selectOption('[name=min]','50')
  await next()
  await choice('hold',0)
  await shot('restrictions')
  for(const name of ['recovery','nutrition','preferences']){await next();await shot(name)}
  await next()
  await shot('review')
  await p.getByText('آشنایی با شما',{exact:true}).click()
  await click('ویرایش آشنایی با شما')
  assert.equal(await p.inputValue('[name=name]'),'کاربر الف')
  await click('بررسی تغییرات')
  await click('ذخیره و نمایش برنامه')
  await p.getByText('سلام، کاربر الف').waitFor()
  await click('خروج از حساب')
  await click('ساخت حساب')
  await send('b@example.test',true)
  await p.locator('.survey').waitFor()
  assert.equal(await p.inputValue('[name=name]'),'')
  await click('خروج از حساب')
  await click('ورود به حساب')
  await send('a@example.test',false)
  await p.getByText('سلام، کاربر الف').waitFor()
  await click('خروج از حساب')
  await click('ادامه به‌عنوان مهمان')
  await click('پروفایل')
  await p.getByText('شروع پرسش‌نامه').waitFor()
  assert.deepEqual(errors,[])
  console.log(device,'mock password auth, isolation, sign out, registration and returning login passed')
 }finally{await browser.close()}
}
async function run(){
 const {createServer}=await import('vite')
 const server=await createServer({root:__dirname+'/..',envFile:false,define:{
  'import.meta.env.VITE_SUPABASE_URL':JSON.stringify(api),
  'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY':JSON.stringify('sb_publishable_testonly')
 },server:{host:'127.0.0.1',port:0}})
 try{
  await server.listen()
  for(const [browser,device] of [[chromium,'Pixel 7'],[webkit,'iPhone 13']])await check(browser,device,server.resolvedUrls.local[0])
 }finally{await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
