const {chromium}=require('playwright')
const {buildSync}=require('esbuild')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME?'chrome':undefined})
 try{
  const p=await browser.newPage()
  await p.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<body></body>'}))
  await p.goto('http://localhost:8111/')
  const script=buildSync({entryPoints:['src/recovery.ts'],bundle:true,write:false,globalName:'api'}).outputFiles[0].text
  await p.addScriptTag({content:script})
  const sync=buildSync({entryPoints:['src/sync.ts'],bundle:true,write:false,globalName:'cloud',
    define:{'import.meta.env':JSON.stringify({VITE_SUPABASE_URL:'https://test.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fake'})}}).outputFiles[0].text
  await p.addScriptTag({content:sync})
  await p.evaluate(async()=>{
   const ok=b=>{if(!b)throw Error('Recovery assertion failed')}
   const fails=async f=>{try{await f()}catch{return}throw Error('Expected rejection')}
   const plan={ids:[0,1],before:[],after:[],sets:4,reps:8,rest:0}
   const source={version:1,answers:{},work:{source:'original',plans:{'2026-01-01':plan},history:[]}}
   const fetch=window.fetch
   const methods=[]
   window.fetch=async(_,options)=>{
    methods.push(options.method)
    return new Response('denied',{status:403})
   }
   try{await fails(()=>cloud.sync('test',{...source,cloud:true,revision:'a'},()=>{}))}
   finally{window.fetch=fetch}
   ok(methods.join()==='GET')
   const raw=JSON.stringify(source)
   const ids=new Set([0,1])
   const stage=()=>api.stage('local',source,ids)
   const a=await stage()
   ok(JSON.stringify(a)===JSON.stringify(await stage()))
   ok(JSON.stringify(source)===raw)
   await fails(()=>api.stage('local',{...source,revision:'changed'},ids))
   await fails(()=>api.stage('bad',source,new Set([1])))
   const other=await api.stage('user:a',source,ids)
   ok(other.templates[0].id!==a.templates[0].id)
   const paused=await api.stage('paused',{...source,work:{...source.work,run:{
    date:'2026-01-01',q:[{id:0,time:30}],log:[],i:0,rest:30,resting:true,elapsed:5000,since:0,until:30
   }}},ids)
   const resumed=await api.apply('paused',paused.token,{kind:'resume',now:100000})
   ok(resumed.current.work.run.elapsed===5000&&resumed.current.work.run.until===30)
   const start={kind:'start',date:'2026-01-01',now:10000,timed:[]}
   const batch=[]
   let cursor=other.token
   for(let i=0;i<100;i++){
    const cmd=i%9===0?start:{kind:'complete',now:11000,values:{kg:1,reps:7}}
    batch.push([cursor,cmd])
    cursor=(await api.apply('user:a',cursor,cmd)).token
   }
   for(const [token,cmd] of batch)await fails(()=>api.apply('user:a',token,cmd))
   const replay=await api.inspect('user:a')
   ok(replay.token===cursor&&replay.outbox.length===100&&replay.history.length===11&&
      new Set(replay.history.flatMap(h=>h.logs.map(l=>l.id))).size===88)
   const x=await api.apply('local',a.token,start)
   const step={kind:'complete',now:9000,values:{kg:12.5,reps:7}}
   const save=()=>api.apply('local',x.token,step)
   const results=await Promise.allSettled([save(),save()])
   ok(results.filter(r=>r.status==='fulfilled').length===1)
   const y=await stage()
   ok(y.current.work.run.i===1&&y.current.work.run.log[0].kg===12.5)
   const put=IDBObjectStore.prototype.put
   IDBObjectStore.prototype.put=function(){throw new DOMException('full','QuotaExceededError')}
   try{await fails(()=>api.apply('local',y.token,step))}finally{IDBObjectStore.prototype.put=put}
   ok((await stage()).token===y.token)
   const z=await api.apply('local',y.token,step)
   await api.apply('local',z.token,step)
  })
  await p.reload()
  await p.addScriptTag({content:script})
  await p.evaluate(async()=>{
   const read=()=>api.inspect('local')
   const a=await read()
   if(a.current.work.run.i!==3||a.active.logs.length!==3||a.outbox.length!==4)throw Error('Resume')
   const [one,two]=a.outbox
   await api.ack('local',two.id)
   if((await read()).outbox.length!==4)throw Error('Order')
   await api.ack('local',one.id)
   await api.ack('local',one.id)
   if((await read()).outbox[0].id!==two.id)throw Error('Stale ack')
   const b=await api.apply('local',a.token,{kind:'skip',now:11000})
   const c=await api.apply('local',b.token,{kind:'finish',now:12000})
   if(c.history[0].id!==a.active.id||c.history[0].logs[2].id!==a.active.logs[2].id||
      c.original.work.history.length||c.current.work.history[0].log.length!==3)throw Error('History')
  })
  console.log('Recovery passed')
 }finally{await browser.close()}
})()
