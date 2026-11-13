create or replace function public.link_direct_order(
  p_payment_order_id text,
  p_product_category product_category,
  p_product_name text,
  p_package_name text,
  p_quantity numeric,
  p_product_details jsonb,
  p_coupon_code text default null
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  p public.payments;
begin
  if v_uid is null then raise exception 'Please sign in to continue.'; end if;
  select * into p from payments where order_id = p_payment_order_id for update;
  if not found or p.user_id is distinct from v_uid then raise exception 'Payment not found.'; end if;
  if p.purpose <> 'product' then raise exception 'This payment is not for a product.'; end if;
  if p.credited or p.payment_status not in ('PENDING','SCANNED') then
    raise exception 'This payment can no longer be changed.';
  end if;
  if coalesce(p_quantity, 0) <= 0 or p_quantity > 100 then raise exception 'Invalid quantity.'; end if;

  update payments set
    request_metadata = coalesce(request_metadata, '{}'::jsonb) || jsonb_build_object('order', jsonb_build_object(
      'product_category', p_product_category,
      'product_name', p_product_name,
      'package_name', p_package_name,
      'quantity', p_quantity,
      'product_details', coalesce(p_product_details, '{}'::jsonb),
      'coupon_code', p_coupon_code)),
    order_status = 'awaiting_payment',
    updated_at = now()
  where id = p.id;
  return jsonb_build_object('ok', true, 'order_number', p.order_id);
end $$;

revoke all on function public.link_direct_order(text, product_category, text, text, numeric, jsonb, text) from public, anon;
grant execute on function public.link_direct_order(text, product_category, text, text, numeric, jsonb, text) to authenticated, service_role;

create or replace function public.complete_ez_payment(p_order_id text, p_provider_reference text default null, p_response jsonb default null)
returns jsonb
language plpgsql security definer set search_path = public
as $function$
declare
  p public.payments;
  v_paid numeric;
  v_ml int := 0;
  v_credit boolean := false;
  v_order jsonb;
  v_prof record;
  v_new_id uuid;
begin
  select * into p from payments where order_id = p_order_id for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if p.credited then return jsonb_build_object('ok', true, 'already', true); end if;

  if p_response is not null and p_response ? 'amount' and (p_response->>'amount') ~ '^[0-9.]+$' then
    v_paid := (p_response->>'amount')::numeric;
    if abs(v_paid - p.amount) > 0.01 then
      update payments set payment_status = 'FAILED', failure_reason = 'amount_mismatch: paid ' || v_paid,
        payment_response = p_response, updated_at = now() where id = p.id;
      return jsonb_build_object('ok', false, 'error', 'amount_mismatch');
    end if;
  end if;

  v_order := p.request_metadata -> 'order';

  if p.purpose = 'mlbb' then
    update ug_mlbb_orders set status = 'pending', paid_at = now(), payment_reference = p_provider_reference,
      updated_at = now(),
      timeline = timeline || jsonb_build_array(jsonb_build_object('at', now(), 'status', 'paid', 'note', 'Payment ' || p.order_id || ' confirmed'))
    where payment_order_id = p.order_id and status = 'awaiting_payment' and paid_at is null;
    get diagnostics v_ml = row_count;
    if v_ml = 0 and not exists (select 1 from ug_mlbb_orders where payment_order_id = p.order_id and paid_at is not null) then
      v_credit := true;
    end if;
  elsif p.purpose = 'product' and v_order is not null and p.user_id is not null then
    if not exists (select 1 from product_orders where order_number = p.order_id) then
      select id, username, email into v_prof from profiles where id = p.user_id;
      insert into product_orders (
        user_id, user_email, user_name, order_number, product_category, product_name, package_name,
        quantity, price, product_details, status, payment_method, credits_deducted, transaction_id, metadata)
      values (
        p.user_id, v_prof.email, coalesce(v_prof.username, split_part(v_prof.email, '@', 1)), p.order_id,
        (v_order->>'product_category')::product_category, v_order->>'product_name', v_order->>'package_name',
        (v_order->>'quantity')::numeric, p.amount, coalesce(v_order->'product_details', '{}'::jsonb),
        'pending', 'direct', 0, coalesce(p_provider_reference, p.provider_reference),
        jsonb_build_object('payment_order_id', p.order_id, 'paid_directly', true,
          'coupon_code', v_order->>'coupon_code', 'provider_reference', coalesce(p_provider_reference, p.provider_reference)))
      returning id into v_new_id;
    end if;
  else
    v_credit := true;
  end if;

  if v_credit and p.user_id is not null then
    update profiles set balance = coalesce(balance, 0) + p.amount where id = p.user_id;
    begin
      perform create_user_notification(p.user_id, 'Payment Successful',
        format('Rs %s received. %s credits added to your wallet.', p.amount, p.amount), 'payment');
    exception when others then null;
    end;
  end if;

  update payments set payment_status = 'SUCCESS', provider_payment_status = 1,
    credited = (v_ml > 0) or (v_credit and p.user_id is not null) or (p.purpose = 'product' and v_order is not null and p.user_id is not null),
    order_status = case when p.purpose = 'product' and v_order is not null then 'placed' else order_status end,
    provider_reference = coalesce(p_provider_reference, provider_reference),
    payment_response = coalesce(p_response, payment_response), failure_reason = null,
    completed_at = now(), updated_at = now()
  where id = p.id;
  return jsonb_build_object('ok', true, 'credited', v_credit and p.user_id is not null,
    'mlbb', v_ml > 0, 'order_placed', v_new_id is not null);
end $function$;

revoke execute on function public.complete_ez_payment(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.complete_ez_payment(text, text, jsonb) to service_role;

create or replace function public.notify_order_placed()
returns trigger language plpgsql security definer set search_path = public
as $function$
begin
  perform create_user_notification(
    new.user_id, 'Order Placed',
    case when new.payment_method = 'direct'
      then 'Your order ' || new.order_number || ' for ' || new.product_name || ' is paid (Rs.' || new.price || ') and is being delivered.'
      else 'Your order ' || new.order_number || ' for ' || new.product_name || ' has been placed. Rs.' || new.credits_deducted || ' deducted from your wallet.'
    end, 'order');
  return new;
end $function$;
