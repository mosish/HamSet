begin;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  sid uuid := gen_random_uuid();
  t text;
  n int;
begin
  insert into auth.users(id) values(a),(b);
  perform set_config('request.jwt.claim.sub',a::text,true);
  set local role authenticated;
  insert into public.hamset_profiles(user_id,answers) values(a,'{}');
  insert into public.hamset_plans(user_id,day,plan) values(a,current_date,'{}');
  insert into public.hamset_sessions(user_id,id,day,seconds,done,total) values(a,sid,current_date,30,true,1);
  insert into public.hamset_sets(user_id,session_id,position,exercise_key) values(a,sid,0,'test');
  foreach t in array array['hamset_profiles','hamset_plans','hamset_sessions','hamset_sets'] loop
    if has_table_privilege('anon','public.'||t,'select,insert,update,delete') then raise exception 'anonymous access'; end if;
    perform set_config('request.jwt.claim.sub',a::text,true);
    execute format('select count(*) from public.%I',t) into n;
    if n<>1 then raise exception 'owner read'; end if;
    begin
      execute format('update public.%I set user_id=$1',t) using b;
      raise exception 'owner reassignment';
    exception when insufficient_privilege then null; end;
    perform set_config('request.jwt.claim.sub',b::text,true);
    execute format('select count(*) from public.%I',t) into n;
    if n<>0 then raise exception 'read leak'; end if;
    execute format('delete from public.%I',t);
    get diagnostics n=row_count;
    if n<>0 then raise exception 'delete leak'; end if;
  end loop;
  begin
    insert into public.hamset_sets(user_id,session_id,position,exercise_key) values(b,sid,1,'test');
    raise exception 'foreign session';
  exception when foreign_key_violation then null; end;
  reset role;
end $$;
select 'owner isolation passed' as result;
rollback;
