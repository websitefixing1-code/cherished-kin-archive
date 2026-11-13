-- Add a fail-closed settlement boundary without replacing the established order logic.
create table if not exists public.payment_settlements (
  provider text not null,
  reference text not null,
  order_id text not null unique,
  created_at timestamptz not null default now(),
  primary key(provider, reference)
);
grant all on public.payment_settlements to service_role;
alter table public.payment_settlements enable row level security;
insert into public.payment_settlements(provider, reference, order_id)
select 'ez2topup', payment_response->>'rrn', order_id from public.payments
where payment_status='SUCCESS' and nullif(payment_response->>'rrn','') is not null
on conflict do nothing;

alter function public.complete_ez_payment(text,text,jsonb) rename to complete_ez_payment_core;
create function public.complete_ez_payment(p_order_id text, p_provider_reference text default null, p_response jsonb default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare p public.payments; ref text; paid numeric; result jsonb;
begin
  select * into p from payments where order_id=p_order_id for update;
  if not found then return jsonb_build_object('ok',false,'error','not_found'); end if;
  if p.credited then return jsonb_build_object('ok',true,'already',true); end if;
  if p_response is null or p_response->>'paymentStatus' is distinct from '1'
     or not coalesce((p_response->>'amount') ~ '^[0-9]+([.][0-9]+)?$',false) then
    return jsonb_build_object('ok',false,'error','unverified_provider_response');
  end if;
  paid := (p_response->>'amount')::numeric;
  if paid<=0 or abs(paid-p.amount)>0.01 then return jsonb_build_object('ok',false,'error','amount_mismatch'); end if;
  ref := coalesce(nullif(p_response->>'rrn',''),nullif(p_provider_reference,''));
  if ref is null then return jsonb_build_object('ok',false,'error','missing_provider_reference'); end if;
  begin
    insert into payment_settlements(provider,reference,order_id) values('ez2topup',ref,p_order_id);
    result := complete_ez_payment_core(p_order_id,ref,p_response);
    if result->>'ok' is distinct from 'true' then
      delete from payment_settlements where order_id=p_order_id;
    end if;
    return result;
  exception when unique_violation then
    return jsonb_build_object('ok',false,'error','duplicate_provider_reference');
  end;
end $$;
revoke all on function public.complete_ez_payment(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.complete_ez_payment(text,text,jsonb) to service_role;