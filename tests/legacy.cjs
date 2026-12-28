// Run from the repository root with Playwright available. Uses a fresh, disposable browser.
const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const dir = path.join(__dirname, '..', 'mobile');
const types = {html:'text/html; charset=utf-8', js:'text/javascript', webmanifest:'application/manifest+json', png:'image/png',mp4:'video/mp4',webp:'image/webp'};
const server = http.createServer((req,res)=>{
  const name = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html';
  if (!/^(index\.html|sw\.js|manifest\.webmanifest|icon(180|192|512)\.png|media\/hamset-hd\/\d+\.webp|media\/hd\/\d+\.mp4)$/.test(name) || !fs.existsSync(path.join(dir,name))) {
    res.writeHead(404).end(); return;
  }
  res.setHeader('Content-Type',types[name.split('.').pop()]);
  res.setHeader('Cache-Control','no-store');
  if(name.endsWith('.mp4')){
    res.setHeader('Accept-Ranges','bytes');
    res.setHeader('Content-Length',fs.statSync(path.join(dir,name)).size);
  }
  if(name.endsWith('.mp4') && req.headers.range){
    const file=path.join(dir,name),size=fs.statSync(file).size;
    const [,lo,hi]=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    const start=Number(lo),end=Math.min(size-1,hi?Number(hi):size-1);
    res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes','Content-Length':end-start+1});
    fs.createReadStream(file,{start,end}).pipe(res);
    return;
  }
  fs.createReadStream(path.join(dir,name)).pipe(res);
});
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const ios=process.env.MOBILE==='ios';
  const engine=ios?webkit:chromium;
  const browser=await engine.launch(!ios && process.env.CHROME ? {channel:'chrome'} : {});
  try {
    const profile=ios?'iPhone 13':'Pixel 7';
    const options=process.env.MOBILE?devices[profile]:{viewport:{width:390,height:844}};
    if(process.env.MOBILE)console.log('Emulation only:',profile,browser.version());
    const context=await browser.newContext({...options,timezoneId:'Asia/Tehran'});
    const p=await context.newPage();
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(8000);
    await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    assert.deepEqual(await p.evaluate(()=>[
      document.documentElement.dir,Object.keys(db).length,planfit.length,
      planfit.filter(e=>e.video).length,
      exerciseCatalog.filter(e=>typeof e.id==='number'||e.video).length
    ]),['rtl',73,1124,684,715]);
    await require('./hd.cjs')(p);
    await p.evaluate(()=>go(6));
    for (const term of ['Dumbbell Bench Press','پرس سینه دمبل']){
      await p.fill('#planfit-search',term);
      assert.match(await p.innerText('#planfit-results'),/پرس سینه دمبل/);
    }
    console.log('PASS RTL, catalog and bilingual search');
    await p.evaluate(()=>{
      go(0);
      s.p.name='Fixture';
      s.plans[key(0)]={...plan,off:false,ids:[225],before:[],after:[],sets:2,reps:8,rest:120};
      save(); render(); beginNow();
    });
    await p.waitForFunction(()=>document.querySelector('main video')?.currentTime>0);
    assert.equal(await p.locator('main canvas').count(),0);
    await p.fill('#reps','9');
    await p.fill('#kg','17.5');
    await p.evaluate(()=>advance(true));
    await p.waitForFunction(()=>document.querySelector('main video')?.currentTime>0);
    assert.equal(await p.locator('main canvas').count(),0);
    const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('hamset1')));
    const first=await state();
    assert.equal(first.run.i,1);
    assert.equal(first.run.resting,true);
    assert.equal(first.run.log[0].kg,17.5);
    assert.equal(first.run.log[0].reps,9);
    // Stop the only test origin so reloads must come from the service worker.
    // Windows WebKit's setOffline can abort navigation before worker dispatch.
    if(ios){
      server.close();
      server.closeAllConnections();
    }else await context.setOffline(true);
    await p.reload();
    await p.waitForSelector('main h1');
    assert.equal(await p.evaluate(()=>s.p.name),'Fixture');
    assert.deepEqual((await state()).run.log,first.run.log);
    await p.evaluate(()=>{resume();advance(true);advance(true)});
    const end=await state();
    assert.equal(end.history.length,1);
    assert.equal(end.history[0].done,true);
    assert.deepEqual(end.history[0].log.map(x=>x.id),[225,225]);
    assert(!end.run);
    await p.reload();
    assert.deepEqual((await state()).history,end.history);
    console.log('PASS offline reload, rest recovery, exact set values and completed history');
    await p.evaluate(()=>{beginNow();advance(true);finish()});
    const partial=await state();
    assert.deepEqual(partial.history.map(x=>x.done),[false,true]);
    assert.deepEqual(partial.plans,first.plans);
    assert.deepEqual(errors,[]);
    console.log('PASS partial session, saved plan and no uncaught page errors');
    const snapshot=await p.evaluate(()=>{
      s.plans[key(1)]={...plan,custom:true,ids:[0,'planfit:ab-wheel',225,225]};
      save();
      return localStorage.getItem('hamset1');
    });
    await p.reload();
    assert.deepEqual(await p.evaluate(()=>s.plans[key(1)].ids),[0,'planfit:ab-wheel',225,225]);
    console.log('PASS zero ID, slug, ordering and repeated exercise');
    await p.evaluate(()=>{beginNow();advance(true);pause();go(2)});
    const beforeEdit=await state();
    assert.equal(beforeEdit.run.log.length,1);
    await p.evaluate(()=>{edit(0,'preferences');draft.level=(draft.level+1)%3;applyEdit()});
    await p.reload();
    const afterEdit=await state();
    assert.equal(afterEdit.p.level,(beforeEdit.p.level+1)%3);
    assert.deepEqual(afterEdit.plans,beforeEdit.plans,'settings must preserve dated plans');
    assert.deepEqual(afterEdit.run,beforeEdit.run);
    assert.deepEqual(afterEdit.history,partial.history);
    console.log('PASS preference change preserved both dated plans, active session and history');
    await p.evaluate(raw=>localStorage.setItem('hamset1',raw),snapshot);
    await p.reload();
    assert.deepEqual(await state(),JSON.parse(snapshot));
    assert.deepEqual(errors,[]);
    console.log('PASS synthetic snapshot restore');
    await require('./recovery.cjs')(p);
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
