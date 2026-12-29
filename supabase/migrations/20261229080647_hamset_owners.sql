create table public.hamset_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers)='object'),
  revision uuid not null default gen_random_uuid(),
  version integer not null default 1 check (version=1)
);
create table public.hamset_plans (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  plan jsonb not null check (jsonb_typeof(plan)='object'),
  revision uuid not null default gen_random_uuid(),
  primary key(user_id,day)
);
create table public.hamset_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  day date not null,
  seconds integer not null check(seconds>=0),
  done boolean not null,
  total integer not null check(total>=0),
  primary key(user_id,id)
);
create index hamset_history on public.hamset_sessions(user_id,day desc);
create table public.hamset_sets (
  user_id uuid not null,
  session_id uuid not null,
  position integer not null check(position>=0),
  exercise_key text not null check(length(exercise_key) between 1 and 128),
  reps integer check(reps>=0),
  kg numeric check(kg between 0 and 10000),
  seconds integer check(seconds>=0),
  primary key(user_id,session_id,position),
  foreign key(user_id,session_id) references public.hamset_sessions(user_id,id) on delete cascade
);

alter table public.hamset_profiles enable row level security;
revoke all on public.hamset_profiles from public, anon, authenticated;
grant select, insert, update, delete on public.hamset_profiles to authenticated;
create policy owner_only on public.hamset_profiles for all to authenticated
  using (user_id=(select auth.uid()))
  with check (user_id=(select auth.uid()));

alter table public.hamset_plans enable row level security;
revoke all on public.hamset_plans from public, anon, authenticated;
grant select, insert, update, delete on public.hamset_plans to authenticated;
create policy owner_only on public.hamset_plans for all to authenticated
  using (user_id=(select auth.uid()))
  with check (user_id=(select auth.uid()));

alter table public.hamset_sessions enable row level security;
revoke all on public.hamset_sessions from public, anon, authenticated;
grant select, insert, update, delete on public.hamset_sessions to authenticated;
create policy owner_only on public.hamset_sessions for all to authenticated
  using (user_id=(select auth.uid()))
  with check (user_id=(select auth.uid()));

alter table public.hamset_sets enable row level security;
revoke all on public.hamset_sets from public, anon, authenticated;
grant select, insert, update, delete on public.hamset_sets to authenticated;
create policy owner_only on public.hamset_sets for all to authenticated
  using (user_id=(select auth.uid()))
  with check (user_id=(select auth.uid()));
