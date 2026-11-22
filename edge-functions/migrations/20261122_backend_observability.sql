-- Additive only: new observability tables, view and read-only admin reports.
create table if not exists public.backend_metrics (
  id bigserial primary key,
  run_id uuid not null,
  target text not null,
  ok boolean not null,
  status int,
  duration_ms int not null,
  error text,
  created_at timestamptz not null default now()
);
create index if not exists backend_metrics_created_idx on public.backend_metrics (created_at desc);
grant select on public.backend_metrics to authenticated;
grant all on public.backend_metrics to service_role;
grant usage, select on sequence public.backend_metrics_id_seq to service_role;
alter table public.backend_metrics enable row level security;
drop policy if exists "admins read backend_metrics" on public.backend_metrics;
create policy "admins read backend_metrics" on public.backend_metrics for select to authenticated
  using (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'super_admin'));

create table if not exists public.backend_errors (
  id bigserial primary key,
  source text not null,
  reason text not null,
  message text,
  details jsonb,
  created_at timestamptz not null default now()
);
create index if not exists backend_errors_created_idx on public.backend_errors (created_at desc);
grant select on public.backend_errors to authenticated;
grant all on public.backend_errors to service_role;
grant usage, select on sequence public.backend_errors_id_seq to service_role;
alter table public.backend_errors enable row level security;
drop policy if exists "admins read backend_errors" on public.backend_errors;
create policy "admins read backend_errors" on public.backend_errors for select to authenticated
  using (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'super_admin'));

-- Grouped problems from existing data (read only) for the last 7 days.
create or replace function public.backend_error_summary()
returns table (source text, reason text, occurrences bigint, last_seen timestamptz)
language sql stable security definer set search_path = public as $$
  select * from (
    select 'payment_event'::text, coalesce(error_code, event_type), count(*), max(created_at)
      from payment_events where created_at > now() - interval '7 days' and (error_code is not null or error_message is not null) group by 2
    union all
    select 'payment', coalesce(failure_reason, error_code, 'unknown'), count(*), max(updated_at)
      from payments where updated_at > now() - interval '7 days' and payment_status = 'FAILED' group by 2
    union all
    select 'order:' || product_category, coalesce(failure_reason, status::text), count(*), max(updated_at)
      from product_orders where updated_at > now() - interval '7 days' and status::text in ('failed','canceled','cancelled') group by 1, 2
    union all
    select 'backend:' || be.source, be.reason, count(*), max(be.created_at)
      from backend_errors be where be.created_at > now() - interval '7 days' group by 1, 2
  ) t(source, reason, occurrences, last_seen)
  where public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'super_admin')
  order by occurrences desc limit 50;
$$;
revoke all on function public.backend_error_summary() from public, anon;
grant execute on function public.backend_error_summary() to authenticated;

-- Read-only database performance report.
create or replace function public.backend_insights()
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare r jsonb := '{}'::jsonb;
begin
  if not (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'super_admin')) then
    raise exception 'Admins only';
  end if;
  r := r || jsonb_build_object('tables', (select coalesce(jsonb_agg(t), '[]') from (
    select relname as name, n_live_tup as rows, n_dead_tup as dead_rows, seq_scan, coalesce(idx_scan,0) as idx_scan,
      pg_total_relation_size(relid) as bytes,
      (seq_scan > 1000 and n_live_tup > 5000 and seq_scan > coalesce(idx_scan,0) * 2) as index_candidate
    from pg_stat_user_tables where schemaname = 'public' order by pg_total_relation_size(relid) desc limit 25) t));
  r := r || jsonb_build_object('unused_indexes', (select coalesce(jsonb_agg(t), '[]') from (
    select indexrelname as name, relname as "table", pg_relation_size(indexrelid) as bytes
    from pg_stat_user_indexes where schemaname = 'public' and idx_scan = 0 and pg_relation_size(indexrelid) > 65536
    order by pg_relation_size(indexrelid) desc limit 15) t));
  begin
    r := r || jsonb_build_object('slow_queries', (select coalesce(jsonb_agg(t), '[]') from (
      select left(regexp_replace(query, '\s+', ' ', 'g'), 200) as query, calls, round(mean_exec_time::numeric, 1) as mean_ms,
        round(total_exec_time::numeric) as total_ms
      from pg_stat_statements where query not ilike '%pg_stat_statements%' order by total_exec_time desc limit 15) t));
  exception when others then r := r || jsonb_build_object('slow_queries', '[]'::jsonb);
  end;
  r := r || jsonb_build_object('backlog', jsonb_build_object(
    'payments_pending_over_30m', (select count(*) from payments where payment_status = 'PENDING' and created_at < now() - interval '30 minutes'),
    'orders_pending_over_1h', (select count(*) from product_orders where status::text = 'pending' and created_at < now() - interval '1 hour'),
    'orders_processing_over_1h', (select count(*) from product_orders where status::text = 'processing' and coalesce(processing_started_at, updated_at) < now() - interval '1 hour'),
    'database_bytes', pg_database_size(current_database())));
  return r;
end $$;
revoke all on function public.backend_insights() from public, anon;
grant execute on function public.backend_insights() to authenticated;

-- Keep metrics small: 14 days.
create or replace function public.prune_backend_metrics() returns void language sql security definer set search_path = public as $$
  delete from backend_metrics where created_at < now() - interval '14 days';
  delete from backend_errors where created_at < now() - interval '30 days';
$$;
revoke all on function public.prune_backend_metrics() from public, anon, authenticated;

select cron.unschedule('backend-monitor') where exists (select 1 from cron.job where jobname = 'backend-monitor');
select cron.schedule('backend-monitor', '*/10 * * * *', $$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/backend-monitor',
    headers := jsonb_build_object('Content-Type','application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"source":"scheduled"}'::jsonb);
  select public.prune_backend_metrics();
$$);
