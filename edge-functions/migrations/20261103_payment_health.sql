-- Payment reliability + monitoring (additive only).

-- 1. Every new order gets a BG + 6 digit number from the database (the browser can't update orders).
create or replace function public.assign_bg_order_number()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare v text; i int := 0;
begin
  if new.order_number ~ '^BG[0-9]{6}$' then return new; end if;
  loop
    i := i + 1;
    v := 'BG' || lpad((100000 + floor(random() * 900000))::int::text, 6, '0');
    exit when not exists (select 1 from product_orders where order_number = v)
          and not exists (select 1 from payments where order_id = v);
    if i > 50 then return new; end if;
  end loop;
  new.order_number := v;
  return new;
end $$;
drop trigger if exists trg_assign_bg_order_number on public.product_orders;
create trigger trg_assign_bg_order_number before insert on public.product_orders
  for each row execute function public.assign_bg_order_number();

-- 2. Owner may snapshot the cost price once on their own new order (reporting only).
create or replace function public.snapshot_order_cost(p_order_id uuid, p_cost numeric, p_package text default null)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if p_cost is null or p_cost < 0 or p_cost > 1000000 then return; end if;
  update product_orders set metadata = coalesce(metadata, '{}'::jsonb) || jsonb_build_object(
      'cost_rate', p_cost, 'cost_price', p_cost, 'matched_package_name', p_package,
      'cost_rate_snapshotted_at', now())
   where id = p_order_id and user_id = auth.uid() and not (coalesce(metadata, '{}'::jsonb) ? 'cost_rate');
end $$;
revoke all on function public.snapshot_order_cost(uuid, numeric, text) from public, anon;
grant execute on function public.snapshot_order_cost(uuid, numeric, text) to authenticated;

-- 3. Health log.
create table if not exists public.payment_health_checks (
  id uuid primary key default gen_random_uuid(),
  run_id uuid,
  source text not null default 'manual',       -- manual | scheduled | live
  method text not null,                         -- qr_pay | wallet_pay | ug | gateway
  check_name text not null,
  product_category text,
  package_name text,
  ok boolean not null,
  error_message text,
  reason text,
  details jsonb,
  duration_ms int,
  checked_at timestamptz not null default now()
);
create index if not exists payment_health_checks_checked_at_idx on public.payment_health_checks (checked_at desc);
grant select on public.payment_health_checks to authenticated;
grant all on public.payment_health_checks to service_role;
alter table public.payment_health_checks enable row level security;
drop policy if exists "admins read payment health" on public.payment_health_checks;
create policy "admins read payment health" on public.payment_health_checks for select to authenticated using (public.is_admin());

-- 4. Wallet Pay dry run: runs the real place_order for a package, then rolls everything back.
create or replace function public.dry_run_wallet_order(p_game text, p_package_name text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_actor uuid := auth.uid();
  v_res jsonb;
  v_order product_orders;
  v_before numeric; v_after numeric; v_list numeric;
begin
  if not (coalesce(auth.role(), '') = 'service_role' or session_user in ('postgres','supabase_admin') or public.is_admin()) then
    raise exception 'Admins only';
  end if;
  if v_actor is null then
    select ur.user_id into v_actor from user_roles ur join profiles p on p.id = ur.user_id
     where ur.role in ('admin','super_admin') order by ur.created_at limit 1;
  end if;
  if v_actor is null then return jsonb_build_object('ok', false, 'error', 'No admin profile to test with'); end if;
  select price into v_list from game_product_prices where game = p_game and is_active
     and lower(btrim(package_name)) = lower(btrim(p_package_name)) order by display_order limit 1;
  begin
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_actor, 'role', 'authenticated')::text, true);
    perform set_config('request.jwt.claim.sub', v_actor::text, true);
    update profiles set balance = coalesce(balance, 0) + 1000000 where id = v_actor returning balance into v_before;
    v_order := public.place_order(p_game::product_category, 'Health check', p_package_name, 1, 0,
      jsonb_build_object('uid', '123456789', 'zone_id', '1234', 'purchase_quantity', 1, 'health_check', true), 'credit', null);
    select balance into v_after from profiles where id = v_actor;
    v_res := jsonb_build_object('ok', v_order.status = 'pending' and v_order.order_number ~ '^BG[0-9]{6}$'
                                        and v_list is not null and v_order.price = v_list and (v_before - v_after) = v_order.price,
      'order_number', v_order.order_number, 'status', v_order.status, 'price', v_order.price,
      'list_price', v_list, 'charged', v_before - v_after);
    raise exception using errcode = 'P0099', message = 'rollback';
  exception
    when sqlstate 'P0099' then null;
    when others then v_res := jsonb_build_object('ok', false, 'error', sqlerrm, 'list_price', v_list);
  end;
  perform set_config('request.jwt.claims', '', true);
  perform set_config('request.jwt.claim.sub', '', true);
  return v_res;
end $$;
revoke all on function public.dry_run_wallet_order(text, text) from public, anon;
grant execute on function public.dry_run_wallet_order(text, text) to authenticated, service_role;

-- 5. Hourly automatic health check.
select cron.unschedule(jobname) from cron.job where jobname = 'payment-health-hourly';
select cron.schedule('payment-health-hourly', '7 * * * *', $job$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/payment-health',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"action":"all","source":"scheduled"}'::jsonb,
    timeout_milliseconds := 300000);
$job$);
