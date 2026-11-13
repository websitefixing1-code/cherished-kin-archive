-- Serialize cron and manual recovery checks with a bounded, owner-scoped lease.
create table if not exists public.payment_recovery_leases (
  name text primary key,
  owner uuid not null,
  expires_at timestamptz not null
);
grant all on public.payment_recovery_leases to service_role;
alter table public.payment_recovery_leases enable row level security;

create or replace function public.claim_payment_recovery(p_name text, p_owner uuid)
returns boolean language sql security definer set search_path = public, pg_temp as $$
  with claimed as (
    insert into payment_recovery_leases(name, owner, expires_at)
    values (p_name, p_owner, now() + interval '10 minutes')
    on conflict (name) do update set owner = excluded.owner, expires_at = excluded.expires_at
      where payment_recovery_leases.expires_at < now()
    returning name
  ) select exists(select 1 from claimed);
$$;
create or replace function public.release_payment_recovery(p_name text, p_owner uuid)
returns void language sql security definer set search_path = public, pg_temp as $$
  delete from payment_recovery_leases where name = p_name and owner = p_owner;
$$;
revoke all on function public.claim_payment_recovery(text,uuid) from public, anon, authenticated;
revoke all on function public.release_payment_recovery(text,uuid) from public, anon, authenticated;
grant execute on function public.claim_payment_recovery(text,uuid) to service_role;
grant execute on function public.release_payment_recovery(text,uuid) to service_role;