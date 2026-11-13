-- Customers may not edit protected fields directly, but trusted server functions
-- (SECURITY DEFINER, e.g. place_order) must be able to deduct wallet balance.
CREATE OR REPLACE FUNCTION public.protect_profile_columns()
 RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or current_user not in ('authenticated', 'anon') or public.is_admin() then return new; end if;
  if new.balance is distinct from old.balance
     or new.held_balance is distinct from old.held_balance
     or new.winnings_balance is distinct from old.winnings_balance
     or new.referral_code is distinct from old.referral_code
     or new.referred_by is distinct from old.referred_by
     or new.email is distinct from old.email
     or new.provider is distinct from old.provider
     or new.id is distinct from old.id then
    raise exception 'You cannot change protected account fields';
  end if;
  if new.username is distinct from old.username then
    if old.username_changed_at is not null and old.username_changed_at > now() - interval '30 days' then
      raise exception 'Username can only be changed once every 30 days';
    end if;
    if new.username !~ '^[a-zA-Z0-9_]{3,20}$' then
      raise exception 'Username must be 3-20 letters, numbers or underscores';
    end if;
    if exists (select 1 from public.profiles where lower(username) = lower(new.username) and id <> new.id) then
      raise exception 'That username is already taken';
    end if;
    new.username_changed_at := now();
  end if;
  return new;
end $function$;
