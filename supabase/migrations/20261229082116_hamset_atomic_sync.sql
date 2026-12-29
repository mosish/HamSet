-- Keep one atomic, versioned snapshot per account. The source import stays on device.
alter table public.hamset_profiles add column work jsonb
  check (jsonb_typeof(work)='object' and not (work ? 'source'));
