const {chromium,webkit}=require('playwright')
const {buildSync}=require('esbuild')
const script=buildSync({stdin:{contents:"export * from './src/profileStore';export * from './src/backup'",resolveDir:process.cwd()},
  bundle:true,write:false,globalName:'api'}).outputFiles[0].text
async function exercise(engine){
  const browser=await engine.launch(engine===chromium&&process.env.CHROME?{channel:'chrome'}:{})
  try{
    const p=await browser.newPage()
    await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
    await p.goto('http://localhost:8111')
    await p.addScriptTag({content:script})
    await p.evaluate(async()=>{
      const {profileStore:store,encode,decode,combine,listArchives,same}=api
      const ok=(b,msg)=>{if(!b)throw Error(msg)}
      async function reject(fn){
        try{await fn()}catch{return}
        throw Error('Expected rejection')
      }
      const date='2026-01-03',step={id:0,j:1,kg:17.5,reps:9,time:0}
      const h={date,sec:50,total:2,done:false,log:[step]}
      const plan={ids:[0,1],before:[],after:[],sets:2,reps:9,rest:60}
      const run={date,q:[step,{...step,j:2}],i:1,log:[step],elapsed:5000,since:1000,until:65,rest:60,resting:true}
      const raw={version:1,answers:{name:['test']},revision:'v1',cloud:true,base:'v1',
        work:{source:'original',history:[h,h],plans:{[date]:plan},run}}
      const owner='alice',read=()=>store(owner,'read'),archives=()=>listArchives(owner)
      await read()
      await new Promise((resolve,reject)=>{
        const req=indexedDB.open('hamset-preview-profile')
        req.onsuccess=()=>{
          const tx=req.result.transaction('profiles','readwrite')
          tx.objectStore('profiles').put(raw,'user:alice')
          tx.oncomplete=()=>{req.result.close();resolve()}
          tx.onabort=reject
        }
      })
      async function quota(task){
        const put=IDBObjectStore.prototype.put
        IDBObjectStore.prototype.put=function(){throw new DOMException('full','QuotaExceededError')}
        try{await reject(task)}finally{IDBObjectStore.prototype.put=put}
      }
      await quota(()=>store(owner,'migrate',raw))
      ok(same(await read(),raw)&&!(await archives()).length,'Migration rollback')
      const a=await store(owner,'migrate',raw)
      ok(same(a.work,raw.work)&&same((await archives())[0].record,raw),'Original retained')
      ok(same(await store(owner,'migrate',a),a)&&(await archives()).length===1,'Migration retry')
      const ids=new Set([0,1]),parse=(text,key=owner)=>decode(text,key,ids,()=>{})
      const text=await encode(owner,a,4000)
      await reject(()=>parse(text,'bob'))
      await reject(()=>parse(text.replace('17.5','18.5')))
      await reject(()=>parse('{'))
      const bad=structuredClone(a)
      bad.work.run.i=999
      await reject(async()=>parse(await encode(owner,bad)))
      bad.index.history[1].id=bad.index.history[0].id
      await reject(()=>encode(owner,bad))
      const {record,created}=await parse(text)
      const fresh=combine(undefined,record,created)
      ok(fresh.work.run.since===0&&fresh.work.run.elapsed===8000&&fresh.work.run.resting,'Rest resume')
      const newer=structuredClone(a)
      newer.work.run=null
      newer.work.history.unshift(h)
      const b=await store(owner,'save',a,newer)
      ok(b.index.history[0].id===a.index.active.id,'Run identity')
      await reject(()=>combine(b,record,created))
      const snapshot=await parse(await encode(owner,b))
      const c=await store(owner,'save',b,{...b,work:{...b.work,history:[h,...b.work.history]}})
      const next=combine(c,snapshot.record,snapshot.created)
      ok(next.work.history.length===4&&same(next.index.history,c.index.history),'Distinct duplicate sessions')
      await reject(()=>store(owner,'recover',b,next))
      await quota(()=>store(owner,'recover',c,next))
      ok(same(await read(),c)&&(await archives()).length===1,'Restore rollback')
      const d=await store(owner,'recover',c,next)
      ok(!d.cloud&&!d.base&&d.work.source==='original'&&d.work.history.length===4,'Local recovery')
      ok((await archives()).some(x=>same(x.record,c))&&!(await listArchives('bob')).length,'Archive isolation')
      await store('bob','save',undefined,raw)
      await store(owner,'delete',d)
      ok(!await read()&&!(await archives()).length&&await store('bob','read'),'Scoped deletion')
    })
    console.log(engine.name(),'backup and migration passed')
  }finally{await browser.close()}
}
exercise(chromium).then(()=>exercise(webkit)).catch(e=>{console.error(e);process.exitCode=1})
