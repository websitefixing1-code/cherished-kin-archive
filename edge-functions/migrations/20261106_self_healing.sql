-- Self-healing payment layer: incidents, payment method availability, security flags, 2-minute healer job.
create table if not exists public.payment_incidents (
  id uuid primary key default gen_random_uuid(),
  kind text not null,                 -- qr_stuck, qr_create_failed, ug_delivery, security, health
  ref text not null,                  -- order/payment id or check name
  method text,                        -- qr_pay, wallet_pay, ug
  product_category text,
  package_name text,
  reason text,
  error_class text,                   -- temporary / permanent / unknown
  error_message text,
  status text not null default 'open',-- open, healed, escalated, resolved
  attempts int not null default 0,
  next_retry_at timestamptz,
  actions jsonb not null default '[]'::jsonb,
  verified boolean,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  resolved_at timestamptz
);
create unique index if not exists payment_incidents_open_uniq on public.payment_incidents(kind, ref) where status in ('open','escalated');
create index if not exists payment_incidents_seen on public.payment_incidents(last_seen_at desc);

create table if not exists public.payment_method_status (
  method text primary key,
  enabled boolean not null default true,
  reason text,
  message text,
  changed_at timestamptz not null default now()
);
insert into public.payment_method_status(method) values ('qr_pay'), ('wallet_pay') on conflict do nothing;

create table if not exists public.security_flags (
  id uuid primary key default gen_random_uuid(),
  flag text not null,
  ref text not null,
  user_id uuid,
  details jsonb,
  held boolean not null default false,
  reviewed boolean not null default false,
  created_at timestamptz not null default now(),
  unique(flag, ref)
);

grant select, update on public.payment_incidents to authenticated;
grant all on public.payment_incidents to service_role;
grant select on public.payment_method_status to anon, authenticated;
grant update on public.payment_method_status to authenticated;
grant all on public.payment_method_status to service_role;
grant select, update on public.security_flags to authenticated;
grant all on public.security_flags to service_role;

alter table public.payment_incidents enable row level security;
alter table public.payment_method_status enable row level security;
alter table public.security_flags enable row level security;

drop policy if exists "admins read incidents" on public.payment_incidents;
create policy "admins read incidents" on public.payment_incidents for select to authenticated
  using (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
drop policy if exists "admins update incidents" on public.payment_incidents;
create policy "admins update incidents" on public.payment_incidents for update to authenticated
  using (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
drop policy if exists "anyone reads method status" on public.payment_method_status;
create policy "anyone reads method status" on public.payment_method_status for select to anon, authenticated using (true);
drop policy if exists "admins update method status" on public.payment_method_status;
create policy "admins update method status" on public.payment_method_status for update to authenticated
  using (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
drop policy if exists "admins read flags" on public.security_flags;
create policy "admins read flags" on public.security_flags for select to authenticated
  using (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
drop policy if exists "admins update flags" on public.security_flags;
create policy "admins update flags" on public.security_flags for update to authenticated
  using (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));

select cron.unschedule('payment-healer') where exists (select 1 from cron.job where jobname='payment-healer');
select cron.schedule('payment-healer', '1-59/2 * * * *', $$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/payment-healer',
    headers := jsonb_build_object('Content-Type','application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"action":"heal"}'::jsonb,
    timeout_milliseconds := 120000);
$$);
