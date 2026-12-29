-- Apply a contiguous device batch under the caller's existing profile RLS.
create function public.hamset_apply_batch(
  p_owner uuid, p_base uuid, p_operations jsonb, p_changes jsonb
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  current_rev uuid;
  final_rev uuid;
  cursor_rev uuid := p_base;
  payload jsonb;
  responses jsonb;
  meta jsonb;
  idx jsonb;
  receipts jsonb;
  op jsonb;
  history_delta jsonb := coalesce(p_changes->'sessions','[]'::jsonb);
  id_delta jsonb := coalesce(p_changes->'identities','[]'::jsonb);
begin
  if auth.uid() is null or p_owner is distinct from auth.uid() then
    raise exception 'Wrong owner' using errcode='42501';
  end if;
  if p_base is null or jsonb_typeof(p_operations) is distinct from 'array'
    or jsonb_array_length(p_operations) not between 1 and 512
    or jsonb_typeof(p_changes) is distinct from 'object' then
    raise exception 'Invalid batch';
  end if;
  for op in select value from jsonb_array_elements(p_operations) loop
    if (op->>'parent')::uuid is distinct from cursor_rev or op->>'id' is null then
      raise exception 'Noncontiguous batch';
    end if;
    cursor_rev := (op->>'id')::uuid;
  end loop;
  final_rev := cursor_rev;
  if final_rev=p_base or (select count(distinct (value->>'id')::uuid) from jsonb_array_elements(p_operations))<>jsonb_array_length(p_operations) then
    raise exception 'Duplicate operation';
  end if;
  select revision, work, answers into current_rev,payload,responses
    from public.hamset_profiles where user_id=p_owner for update;
  if not found then raise exception 'Profile missing'; end if;
  if current_rev=final_rev then return final_rev; end if;
  if current_rev<>p_base then raise exception 'Revision changed'; end if;
  meta := payload->'syncMeta';
  idx := meta->'index';
  if meta->>'schema' is distinct from '1' or idx->>'schema' is distinct from '2'
    or jsonb_typeof(payload->'history') is distinct from 'array'
    or jsonb_typeof(idx->'history') is distinct from 'array'
    or jsonb_array_length(history_delta)<>jsonb_array_length(id_delta)
    or jsonb_array_length(history_delta)>jsonb_array_length(p_operations) then
    raise exception 'Invalid history';
  end if;
  if exists(select 1 from jsonb_array_elements((idx->'history')||id_delta) h
            group by h->>'id' having count(*)>1 or h->>'id' is null) then
    raise exception 'Duplicate session';
  end if;
  if p_changes ? 'answers' then responses := p_changes->'answers'; end if;
  if p_changes ? 'plans' then
    payload := jsonb_set(payload,'{plans}',p_changes->'plans');
    idx := jsonb_set(idx,'{templates}',p_changes->'planIds');
  end if;
  if p_changes ? 'templates' then payload := jsonb_set(payload,'{templates}',p_changes->'templates'); end if;
  if p_changes ? 'run' then
    payload := jsonb_set(payload,'{run}',p_changes->'run');
    idx := jsonb_set(idx,'{active}',p_changes->'active');
  end if;
  if jsonb_array_length(history_delta)>0 then
    payload := jsonb_set(payload,'{history}',history_delta||(payload->'history'));
    idx := jsonb_set(idx,'{history}',id_delta||(idx->'history'));
  end if;
  select jsonb_agg(value order by pos) into receipts from (
    select value,pos from jsonb_array_elements(coalesce(meta->'operations','[]'::jsonb)||p_operations)
      with ordinality as ops(value,pos) order by pos desc limit 512
  ) recent;
  if payload is null or idx is null or jsonb_array_length(payload->'history')<>jsonb_array_length(idx->'history') then
    raise exception 'Invalid projection';
  end if;
  meta := meta||jsonb_build_object('index',idx,'operations',receipts);
  update public.hamset_profiles set answers=responses,work=jsonb_set(payload,'{syncMeta}',meta),revision=final_rev
    where user_id=p_owner and revision=p_base;
  if not found then raise exception 'Write refused'; end if;
  return final_rev;
end $$;
revoke all on function public.hamset_apply_batch(uuid,uuid,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.hamset_apply_batch(uuid,uuid,jsonb,jsonb) to authenticated;
