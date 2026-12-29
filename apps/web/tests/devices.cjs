// Isolated browser stores and an owner/revision-checked in-memory PostgREST endpoint.
const {chromium,webkit}=require('playwright')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
const script=buildSync({stdin:{contents:"export * from './src/profileStore';export * from './src/sync';export * from './src/session'",resolveDir:process.cwd()},
  bundle:true,write:false,globalName:'api',define:{'import.meta.env':JSON.stringify({
    VITE_SUPABASE_URL:'https://test.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fake'})}}).outputFiles[0].text
async function test(engine){
  const browser=await engine.launch(engine===chromium&&process.env.CHROME?{channel:'chrome'}:{})
  let row,fail=false,writes=0
  try{
    async function device(){
      const p=await browser.newPage()
      await p.route('**/*',async route=>{
        const request=route.request(),u=new URL(request.url())
        if(u.hostname==='localhost')return route.fulfill({contentType:'text/html',body:'<body></body>'})
        if(u.pathname.endsWith('/rpc/hamset_apply_batch')){
          const {p_owner,p_base,p_operations:ops,p_changes:patch}=request.postDataJSON()
          assert.equal(p_owner,'alice')
          if(row.revision!==p_base)return route.fulfill({status:409,json:{message:'stale'}})
          assert(!patch.history)
          const {work}=row,meta=work.syncMeta
          if(patch.answers)row.answers=patch.answers
          if('run' in patch){work.run=patch.run;meta.index.active=patch.active}
          if(patch.sessions){work.history.unshift(...patch.sessions);meta.index.history.unshift(...patch.identities)}
          meta.operations.push(...ops)
          row.revision=ops.at(-1).id
          writes++
          return route.fulfill({json:row.revision})
        }
        if(!u.pathname.endsWith('hamset_profiles'))return route.abort()
        if(request.method()==='GET')return route.fulfill({json:row?[row]:[]})
        if(request.method()==='PATCH'?u.searchParams.get('revision')!=='eq.'+row.revision:!!row)
          return route.fulfill({status:409,json:{message:'stale'}})
        row=request.postDataJSON();writes++
        if(fail){fail=false;return route.fulfill({status:400,json:{message:'lost reply'}})}
        return route.fulfill({json:{revision:row.revision}})
      })
      await p.goto('http://localhost:8111')
      await p.addScriptTag({content:script})
      await p.evaluate(()=>{
        window.read=()=>api.profileStore('alice','read')
        window.send=async(choice,seen)=>api.sync('alice',await read(),()=>{},choice,seen)
        window.save=async update=>{
          const prev=await read()
          return api.profileStore('alice','save',prev,update(prev))
        }
        window.log=async(kg,n=1)=>{
          const plan={ids:[0],before:[],after:[],sets:n,reps:8,rest:0}
          await save(v=>({...v,work:api.begin(v.work,plan,()=>false,10000)}))
          for(let i=0;i<n;i++)await save(v=>({...v,work:api.transition(v.work,'complete',11000+i,{kg,reps:7})}))
        }
      })
      return p
    }
    const a=await device(),b=await device()
    await a.evaluate(()=>save(()=>({version:1,answers:{name:['A']},cloud:true,work:{plans:{},history:[],source:'private'}})))
    await a.evaluate(()=>send())
    assert.equal(row.work.source,undefined)
    await b.evaluate(()=>send())
    await a.context().setOffline(true)
    await a.evaluate(()=>log(10,99))
    const pending=await a.evaluate(()=>read())
    assert.equal(pending.outbox.length,100)
    await a.context().setOffline(false)
    await b.evaluate(async()=>{await log(15);await send()})
    fail=true
    await assert.rejects(a.evaluate(()=>send()))
    assert.equal((await a.evaluate(()=>read())).outbox.length,100)
    await a.evaluate(()=>send())
    await b.evaluate(()=>send())
    const before=writes
    for(let i=0;i<2;i++)await a.evaluate(v=>api.sync('alice',v,()=>{}).catch(()=>{}),pending)
    assert.equal(writes,before)
    assert.equal(row.work.history.length,2)
    assert.equal(new Set(row.work.syncMeta.index.history.flatMap(x=>x.logs.map(l=>l.id))).size,100)
    assert.equal(new Set(row.work.syncMeta.operations.map(o=>o.id)).size,row.work.syncMeta.operations.length)
    for(const p of [a,b]){
      const v=await p.evaluate(()=>read())
      assert.equal(v.work.history.length,2)
      assert.equal(v.outbox.length,0)
    }
    await a.evaluate(()=>save(v=>({...v,answers:{name:['A1']}})))
    await b.evaluate(async()=>{await save(v=>({...v,answers:{name:['B1']}}));await send()})
    const conflict=await a.evaluate(()=>send())
    assert(conflict.conflict)
    await a.evaluate(rev=>send('device',rev),conflict.remote)
    assert.equal(row.answers.name[0],'A1')
    assert.equal(row.work.history.length,2)
    assert((await a.evaluate(()=>api.listArchives('alice'))).some(x=>x.record.answers.name[0]==='B1'))
    await b.evaluate(()=>send())
    assert.equal((await b.evaluate(()=>read())).answers.name[0],'A1')
    row=undefined
    assert((await a.evaluate(()=>send())).conflict)
    assert.equal((await a.evaluate(()=>read())).work.history.length,2)
    console.log(engine.name(),'two devices, offline queue, replay, conflict, archive and remote deletion passed')
  }finally{await browser.close()}
}
test(chromium).then(()=>test(webkit)).catch(e=>{console.error(e);process.exitCode=1})
