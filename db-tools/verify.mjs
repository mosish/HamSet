import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
const db=new PGlite()
try {
  await db.exec(`create role authenticated;
    create role anon;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$select current_setting('request.jwt.claim.sub',true)::uuid$$;
    grant usage on schema auth to authenticated;`)
  for(const path of ['migrations/20261229080647_hamset_owners.sql','migrations/20261229082116_hamset_atomic_sync.sql','migrations/20261229122432_hamset_operation_batch.sql','migrations/20261230041304_hamset_limit_event_trigger_execute.sql','tests/owners.sql']){
    await db.exec(readFileSync(new URL('../supabase/'+path,import.meta.url),'utf8'))
  }
  console.log('Owner isolation passed')
} catch(e){ console.error(e.message,e.where); process.exitCode=1 }
finally { await db.close() }
