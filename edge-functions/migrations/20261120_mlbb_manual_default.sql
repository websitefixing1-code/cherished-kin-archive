-- Manual (OFF) is the default and the current mode until an admin explicitly enables Automatic.
alter table public.mlbb_fulfillment_mode alter column auto_enabled set default false;
insert into public.mlbb_fulfillment_mode (id, auto_enabled)
values (1, false)
on conflict (id) do nothing;
update public.mlbb_fulfillment_mode
set auto_enabled = false, updated_by = null, updated_at = now()
where id = 1 and auto_enabled is distinct from false;
