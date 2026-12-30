// Run only against an ephemeral in-memory PGlite database.
import {createRequire} from 'node:module'
const {PGlite}=createRequire(new URL('../../../db-tools/package.json',import.meta.url))('@electric-sql/pglite')
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {batchChanges,operation,wire,unpack} from '../src/reconcile.ts'
import {indexed} from '../src/backup.ts'
import {begin,transition} from '../src/session.ts'

const db=new PGlite()
const a=crypto.randomUUID(),b=crypto.randomUUID()
const sql=path=>readFileSync(new URL('../../../supabase/'+path,import.meta.url),'utf8')
try{
  await db.exec(`create role authenticated; create role anon; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
    $$select current_setting('request.jwt.claim.sub',true)::uuid$$;
    grant usage on schema auth to authenticated;`)
  for(const name of ['20261229080647_hamset_owners','20261229082116_hamset_atomic_sync','20261229122432_hamset_operation_batch','20261230041304_hamset_limit_event_trigger_execute']){
    await db.exec(sql('migrations/'+name+'.sql'))
  }
  await db.exec(sql('tests/owners.sql'))
  await db.query('insert into auth.users values ($1),($2)',[a,b])
  const base=crypto.randomUUID()
  const original=indexed({version:1,revision:base,answers:{},work:{history:[],plans:{},source:'never send'}})
  await db.query('insert into hamset_profiles(user_id,answers,revision,work) values ($1,$2,$3,$4)',[a,{},base,wire(original,[])])
  let v={...original,outbox:[],base}
  function edit(work){
    const next=indexed({...v,work,revision:crypto.randomUUID()},v)
    next.outbox=[...v.outbox,operation(next,v)]
    v=next
  }
  const plan={ids:[0],before:[],after:[],sets:9,reps:8,rest:0}
  for(let n=0;n<10;n++){
    edit(begin(v.work,plan,()=>false,10000))
    for(let i=0;i<9;i++)edit(transition(v.work,'complete',11000+i,{kg:10,reps:8}))
  }
  const changes=batchChanges(v,original)
  assert.equal(v.outbox.length,100)
  assert.equal(changes.sessions.length,10)
  assert(!JSON.stringify(changes).includes('never send'))
  const send=(ops=v.outbox,patch=changes,parent=base)=>db.query('select public.hamset_apply_batch($1,$2,$3,$4) as revision',
    [a,parent,JSON.stringify(ops),JSON.stringify(patch)])
  await db.exec('set role anon')
  await assert.rejects(send(),/permission denied/)
  await db.exec('reset role; set role authenticated')
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[b])
  await assert.rejects(send(),/Wrong owner/)
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[a])
  await assert.rejects(send(v.outbox.slice(1)),/Noncontiguous/)
  for(let i=0;i<2;i++)assert.equal((await send()).rows[0].revision,v.revision)
  const read=async()=>unpack((await db.query('select * from hamset_profiles')).rows[0])
  const restored=await read()
  assert.equal(restored.work.history.length,10)
  assert.equal(new Set(restored.index.history.flatMap(s=>s.logs.map(l=>l.id))).size,90)
  assert.deepEqual(restored.index,v.index)
  const old=v.revision
  v={...v,base:old,outbox:[],answers:{name:['test']}}
  edit(begin({...v.work,plans:{'2026-01-03':plan}},plan,()=>false,20000))
  edit(transition(v.work,'complete',21000,{kg:10,reps:5}))
  const next=batchChanges(v,restored)
  assert(!next.sessions)
  await assert.rejects(send(v.outbox,{...next,sessions:changes.sessions.slice(0,1),identities:changes.identities.slice(0,1)},old),/Duplicate session/)
  assert.equal((await read()).revision,old)
  await send(v.outbox,next,old)
  const after=await read()
  assert.equal(after.work.run.i,1)
  assert.deepEqual(after.answers,v.answers)
  assert.deepEqual(after.work.plans,v.work.plans)
  assert.deepEqual(after.index,v.index)
  console.log('Owner isolation, 100 operations twice, ordering, rollback and cursor passed')
}finally{await db.close()}
