-- Mobile Legends automatic UG fulfillment (additive: one function, extensions, scheduled jobs, one data fix).

create or replace function public.ug_refund_product_order(p_order uuid, p_reason text, p_meta jsonb default '{}'::jsonb)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.product_orders%rowtype;
  v_before numeric;
begin
  select * into o from public.product_orders where id = p_order for update;
  if not found
     or o.status in ('completed', 'canceled')
     or coalesce((o.metadata->>'refunded')::boolean, false)
     or o.payment_method <> 'credit'
     or coalesce(o.credits_deducted, 0) <= 0 then
    return false;
  end if;

  select balance into v_before from public.profiles where id = o.user_id for update;
  update public.profiles set balance = balance + o.credits_deducted where id = o.user_id;

  update public.product_orders
     set status = 'canceled',
         canceled_at = now(),
         failed_at = now(),
         cancellation_reason = p_reason,
         failure_reason = p_reason,
         admin_remarks = 'Refunded to wallet automatically: UG rejected the order',
         metadata = coalesce(metadata, '{}'::jsonb) || coalesce(p_meta, '{}'::jsonb)
                    || jsonb_build_object('refunded', true, 'refunded_at', now(), 'refund_amount', o.credits_deducted)
   where id = p_order;

  insert into public.wallet_activity_logs (order_id, order_number, action, balance_before, balance_after, coins_used, api_status, error_message)
  values (o.id, o.order_number, 'ug_refund', v_before, coalesce(v_before, 0) + o.credits_deducted, -o.credits_deducted, 'refunded', p_reason);

  perform public.create_user_notification(
    o.user_id, 'Order Refunded',
    format('Rs %s was returned to your wallet for order %s. %s', o.credits_deducted, o.order_number, p_reason),
    'order');
  return true;
end;
$$;

revoke all on function public.ug_refund_product_order(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.ug_refund_product_order(uuid, text, jsonb) to service_role;

update public.game_product_prices set quantity = 165, updated_at = now()
 where package_id = 'ml_d3' and package_name = '165 Diamonds';

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Requires vault secret 'ug_internal_key' (the project's secret service key), created out of band.
select cron.unschedule(jobname) from cron.job where jobname in ('ug-mlbb-refresh-pending', 'ug-mlbb-sync-products');

select cron.schedule('ug-mlbb-refresh-pending', '*/2 * * * *', $job$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/ug-mlbb',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"action":"refresh-pending"}'::jsonb,
    timeout_milliseconds := 120000);
$job$);

select cron.schedule('ug-mlbb-sync-products', '17 * * * *', $job$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/ug-mlbb',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"action":"sync-products"}'::jsonb,
    timeout_milliseconds := 60000);
$job$);
