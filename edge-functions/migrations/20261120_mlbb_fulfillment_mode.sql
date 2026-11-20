create table if not exists public.mlbb_fulfillment_mode (
  id int primary key default 1 check (id = 1),
  auto_enabled boolean not null default true,
  updated_by uuid,
  updated_at timestamptz not null default now()
);
grant select, update on public.mlbb_fulfillment_mode to authenticated;
grant all on public.mlbb_fulfillment_mode to service_role;
alter table public.mlbb_fulfillment_mode enable row level security;
drop policy if exists "admins read mlbb mode" on public.mlbb_fulfillment_mode;
create policy "admins read mlbb mode" on public.mlbb_fulfillment_mode for select to authenticated
  using (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
drop policy if exists "admins update mlbb mode" on public.mlbb_fulfillment_mode;
create policy "admins update mlbb mode" on public.mlbb_fulfillment_mode for update to authenticated
  using (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'))
  with check (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
insert into public.mlbb_fulfillment_mode (id, auto_enabled) values (1, true) on conflict (id) do nothing;
