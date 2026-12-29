const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME?{channel:'chrome'}:{}),headless:true})
 try{
 const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})
 const p=await c.newPage()
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>console.error(e.message))
 let db={},user,offline=false
 const host='http://localhost:8111'
 await c.route('**/*',async r=>{
 const req=r.request(),u=new URL(req.url()),body=req.postDataJSON?.()
 if(u.origin===host)return r.fulfill({path:'dist'+u.pathname})
 if(offline)return r.abort()
 if(u.pathname.startsWith('/auth/v1/')){
 if(u.pathname.endsWith('logout'))return r.fulfill({status:204})
 user=body.email.split('@')[0]
 return r.fulfill({json:{access_token:'test-'+user,token_type:'bearer',expires_in:3600,refresh_token:'fake',user:{id:user,email:body.email}}})
 }
 if(u.pathname.includes('hamset_profiles')){
 const id=u.searchParams.get('user_id')?.slice(3)||body.user_id
 assert.equal(user,id)
 if(req.method()==='GET')return r.fulfill({json:db[id]?[db[id]]:[]})
 db[id]=body;return r.fulfill({json:body})
 }
 return r.abort()
 })
 const click=t=>p.getByText(t,{exact:true}).first().click()
 const enter=async (name,signup)=>{
 if(signup)await p.locator('.primary').click();else await click('ورود به حساب')
 await p.locator('[type=email]').fill(name+'@example.com')
 for(const el of await p.locator('[type=password]').all())await el.fill('test-only-1234')
 await p.locator('form .primary').click()
 }
 try{
 await p.goto(host+'/index.html')
 await enter('alice',true)
 await p.locator('[name=name]').fill('Alice')
 for(let i=0;i<9;i++){
 for(const k of ['level','goal','home','hold','days']){const item=p.locator('[name='+k+']').first();if(await item.count())await item.check()}
 if(await p.locator('[name=min]').count())await p.locator('[name=min]').fill('45')
 await click('ادامه')
 }
 await p.locator('form input[type=checkbox]').check()
 offline=true;await c.setOffline(true)
 await click('ذخیره و نمایش برنامه')
 await p.waitForTimeout(900);assert(!db.alice)
 offline=false;await c.setOffline(false)
 await p.waitForTimeout(1500);assert.equal(db.alice.answers.name[0],'Alice')
 await click('خروج از حساب')
 await enter('bob',false)
 await p.locator('[name=name]').waitFor()
 assert.equal(await p.locator('[name=name]').inputValue(),'')
 await click('خروج از حساب')
 db.alice.answers.name=['Restored'];db.alice.revision='other-device'
 await enter('alice',false)
 await click('برنامه من')
 await p.getByText(/برنامه هفتگی Restored/).waitFor()
 await click('خروج از حساب')
 await p.locator('.welcome').waitFor()
 await p.evaluate(()=>new Promise((ok,no)=>{let req=indexedDB.deleteDatabase('hamset-preview-profile');req.onsuccess=()=>ok();req.onerror=no}))
 db.alice.work={plans:{},history:[{date:'2026-10-10',sec:17,total:0,log:[],done:true}]}
 await enter('alice',false)
 await click('برنامه من')
 await p.getByText(/برنامه هفتگی Restored/).waitFor()
 console.log('fresh device restore OK')
 console.log('PASS signup, offline save, reconnect, switch, remote update')
 }catch(e){console.error((await p.innerText('body')).slice(-260));throw e}
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})