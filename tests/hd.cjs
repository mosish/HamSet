const assert=require('node:assert/strict')
module.exports=async p=>{
 const urls=[]
 p.on("request",req=>urls.push(req.url()))

 const report=await p.evaluate(()=>{
   const defaultRows=exerciseCatalog.filter(x=>typeof x.id==="number"||x.video)
   return {
     stills:defaultRows.every(x=>stillImage(x.id).includes("data:image/webp")),
     hd:defaultRows.filter(x=>hdId(x.id)).length,
     missing:defaultRows.filter(x=>!hdId(x.id)).map(x=>x.id),
     choices:defaultRows.map(x=>alternativeChoices(x.id).length),
     aliases:planfit.filter(x=>x.hd && hdId("planfit:"+x.slug)!==x.hd).map(x=>x.slug)
   }
 })
 console.log('HD coverage',report.hd,'unmatched',report.missing,'variant overrides',report.aliases)
 assert(report.stills)
 assert.equal(report.hd,702)
 await p.evaluate(()=>info(641))
 assert.equal(await p.locator('dialog video').getAttribute('src'),'media/hd/1009.mp4')
 assert.equal(await p.locator('dialog button').filter({hasText:'انیمیشن هم‌ست'}).count(),0)
 await p.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>0)
 const row=p.locator('dialog video')
 const tap=await p.evaluate(()=>navigator.maxTouchPoints)?'tap':'click'
 await row[tap]()
 assert(await row.evaluate(v=>v.paused))
 await row[tap]()
 await p.waitForFunction(()=>!document.querySelector('dialog video').paused)
 if(await p.evaluate(()=>navigator.userAgent.includes('Chrome'))){
   await p.context().setOffline(true)
   await p.evaluate(()=>{dismissPanel();info(641)})
   await p.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>0)
   await p.context().setOffline(false)
 }
 console.log('PASS seated row autoplay and tap')
 await p.evaluate(()=>{dismissPanel();info(225)})
 const panel=p.locator('dialog .hd-alternatives')
 assert.equal(await panel.locator('.exercise:visible').count(),3)
 await panel.locator('summary').click()
 assert(await panel.locator('.exercise:visible').count()>3)
 await panel.locator('summary').click()
 assert.equal(await panel.locator('.exercise:visible').count(),3)
 assert.equal(await p.locator('dialog canvas,dialog .motionTabs').count(),0)
 const playback=()=>p.waitForFunction(()=>{
   const v=document.querySelector('dialog .hd-player video')
   return !!v && v.videoWidth>0 && v.currentTime>0 && !v.paused
 })
 await playback()
 assert.equal(await p.locator('dialog video').getAttribute('src'),'media/hd/2002.mp4')
 await p.locator('dialog video')[await p.evaluate(()=>navigator.maxTouchPoints)?'tap':'click']()
 assert(await p.locator('dialog video').evaluate(v=>v.paused))
 await p.locator('dialog video')[await p.evaluate(()=>navigator.maxTouchPoints)?'tap':'click']()
 await playback()
 await panel.locator('.exercise button').first().click()
 assert(!await p.getByRole('heading',{name:'پرس سینه دمبل',exact:true}).isVisible())
 await p.evaluate(()=>{dismissPanel();info('planfit:ab-wheel')})
 assert.equal(await p.locator('dialog video').getAttribute('src'),'media/hd/5011.mp4')
 await playback()
 await p.locator('dialog video').evaluate(v=>{v.src='data:video/mp4;base64,AAAA'})
 await p.waitForFunction(()=>document.querySelector('dialog .hamset-still')?.naturalWidth>0)
 await p.evaluate(()=>{dismissPanel();info(0)})
 assert.equal(await p.locator('dialog video').count(),0)
 assert(await p.locator('dialog .hamset-still').isVisible())
 await p.evaluate(()=>{dismissPanel();go(0);plan={...plan,ids:[225,96],off:false};swap(0)})
 await panel.locator('.exercise button').first().click()
 const ids=await p.evaluate(()=>plan.ids)
 assert.notEqual(ids[0],225)
 assert.equal(ids[1],96)
 assert(!urls.some(u=>u.includes('planfit.ai')||u.includes('/media/planfit/')))
 const counts=await p.evaluate(()=>{
   const seen=new Set()
   for(const x of exerciseCatalog){
     const n=alternativeChoices(x.id).length
     if(n>4||seen.has(n))continue
     const root=document.createElement("section")
     root.innerHTML=alternativesPanel(x.id)
     if(root.querySelectorAll('.hd-alternatives > .exercise').length!==Math.min(n,3)||
       !!root.querySelector('summary')!==(n>3))throw Error('wrong alternatives count')
     seen.add(n)
   }
   return [...seen]
 })
 console.log('PASS HD loading, autoplay and tap to pause/resume, alternatives and replacement. Small group sizes:',counts)
}
