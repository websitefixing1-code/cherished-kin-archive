-- 1. Confirmed-payment handler: credits exactly once, verifies amount, hands MLBB orders to delivery
create or replace function public.complete_ez_payment(p_order_id text, p_provider_reference text default null, p_response jsonb default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p public.payments;
  v_paid numeric;
  v_ml int := 0;
  v_credit boolean := false;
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

  if p.purpose = 'mlbb' then
    update ug_mlbb_orders set status = 'pending', paid_at = now(), payment_reference = p_provider_reference,
      updated_at = now(),
      timeline = timeline || jsonb_build_array(jsonb_build_object('at', now(), 'status', 'paid', 'note', 'Payment ' || p.order_id || ' confirmed'))
    where payment_order_id = p.order_id and status = 'awaiting_payment' and paid_at is null;
    get diagnostics v_ml = row_count;
    -- Money arrived after the order was cancelled/expired: keep it as wallet credit instead
    if v_ml = 0 and not exists (select 1 from ug_mlbb_orders where payment_order_id = p.order_id and paid_at is not null) then
      v_credit := true;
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
    credited = (v_ml > 0) or (v_credit and p.user_id is not null),
    provider_reference = coalesce(p_provider_reference, provider_reference),
    payment_response = coalesce(p_response, payment_response), failure_reason = null,
    completed_at = now(), updated_at = now()
  where id = p.id;
  return jsonb_build_object('ok', true, 'credited', v_credit and p.user_id is not null, 'mlbb', v_ml > 0);
end $$;
revoke all on function public.complete_ez_payment(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.complete_ez_payment(text, text, jsonb) to service_role;

-- 2. State-machine guard: a successful/credited payment can never be reverted or re-credited
create or replace function public.payments_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if old.credited and not new.credited then new.credited := true; end if;
  if old.payment_status = 'SUCCESS' and new.payment_status <> 'SUCCESS' then
    new.payment_status := 'SUCCESS'; new.failure_reason := old.failure_reason;
  end if;
  if new.amount is distinct from old.amount or new.user_id is distinct from old.user_id
     or new.order_id is distinct from old.order_id or new.purpose is distinct from old.purpose then
    raise exception 'Payment amount, owner, order and purpose are immutable';
  end if;
  return new;
end $$;
drop trigger if exists payments_guard on public.payments;
create trigger payments_guard before update on public.payments for each row execute function public.payments_guard();

alter table public.payments drop constraint if exists payments_status_check;
alter table public.payments add constraint payments_status_check check (payment_status in ('PENDING','SCANNED','SUCCESS','FAILED'));
alter table public.payments drop constraint if exists payments_purpose_check;
alter table public.payments add constraint payments_purpose_check check (purpose in ('topup','product','mlbb'));
create index if not exists payments_pending_expiry_idx on public.payments (expires_at) where payment_status in ('PENDING','SCANNED');

-- 3. Lock down direct access: only the backend writes payments
revoke insert, update, delete, truncate, references, trigger on public.payments from anon, authenticated;
revoke select on public.payments from anon;
grant select on public.payments to authenticated;
grant all on public.payments to service_role;

-- 4. Legacy credit functions must not be callable from the browser
revoke execute on function public.process_payment_completion(text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.process_payment_failure(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.process_payment_completion(text, text, text, jsonb) to service_role;
grant execute on function public.process_payment_failure(text, text, jsonb) to service_role;
