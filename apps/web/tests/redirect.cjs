const {chromium,webkit}=require('playwright')
const http=require('node:http')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const root=process.env.HAMSET_DIST||'dist'
const mime={js:'application/javascript',html:'text/html',css:'text/css',json:'application/json',webp:'image/webp'}
async function check(engine){
  let redirects=0
  const server=http.createServer((req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname
    if(path==='/media/index.html'){
      redirects++
      res.writeHead(302,{Location:'/media/'})
      return res.end()
    }
    const file=path.slice('/media/'.length)||'index.html'
    if(!path.startsWith('/media/')||!/^[\w./-]+$/.test(file)||file.includes('..')||!fs.existsSync(root+'/'+file)){
      res.writeHead(404)
      return res.end()
    }
    res.setHeader('Content-Type',mime[file.split('.').pop()]||'application/octet-stream')
    res.end(fs.readFileSync(root+'/'+file))
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+server.address().port+'/media/'
  const browser=await engine.launch(engine===chromium&&process.env.CHROME?{channel:'chrome'}:{})
  try{
    const context=await browser.newContext({viewport:{width:430,height:932}})
    const p=await context.newPage()
    await p.goto(base+'reopen.html')
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
    assert(redirects>0)
    await p.evaluate(()=>localStorage.setItem('hamset-reopen-test','kept'))
    const redirected=await p.evaluate(async()=>{
      const key=(await caches.keys()).find(k=>k.startsWith('hamset-library-preview:'))
      return (await (await caches.open(key)).match(new URL('./index.html',location.href))).redirected
    })
    assert.equal(redirected,false)
    await p.close()
    server.close()
    server.closeAllConnections()
    const next=await p.context().newPage()
    for(const path of ['index.html','','reopen.html']){
      await next.goto(base+path,{waitUntil:'domcontentloaded'})
      await next.getByText('ادامه به‌عنوان مهمان').waitFor({timeout:8000})
      assert.equal(await next.evaluate(()=>localStorage.getItem('hamset-reopen-test')),'kept')
    }
    console.log(engine.name(),'redirected install and offline reopen passed')
  }finally{await browser.close();if(server.listening)server.close()}
}
check(chromium).then(()=>check(webkit)).catch(e=>{console.error(e);process.exitCode=1})
