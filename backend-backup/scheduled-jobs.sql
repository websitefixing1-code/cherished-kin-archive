-- Live scheduled-job definitions captured 2026-11-21.
-- Run only while connected to the postgres database as a cron administrator.
-- Recreate referenced Vault secrets before enabling these jobs.

-- Job 1: ug-mlbb-refresh-pending (active: t)
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = "ug-mlbb-refresh-pending";
SELECT cron.schedule("ug-mlbb-refresh-pending", "*/2 * * * *", $job$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/ug-mlbb',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"action":"refresh-pending"}'::jsonb,
    timeout_milliseconds := 120000);
$job$);

-- Job 2: ug-mlbb-sync-products (active: t)
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = "ug-mlbb-sync-products";
SELECT cron.schedule("ug-mlbb-sync-products", "17 * * * *", $job$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/ug-mlbb',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"action":"sync-products"}'::jsonb,
    timeout_milliseconds := 60000);
$job$);

-- Job 3: payment-health-hourly (active: t)
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = "payment-health-hourly";
SELECT cron.schedule("payment-health-hourly", "7 * * * *", $job$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/payment-health',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"action":"all","source":"scheduled"}'::jsonb,
    timeout_milliseconds := 300000);
$job$);

-- Job 4: payment-healer (active: t)
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = "payment-healer";
SELECT cron.schedule("payment-healer", "1-59/2 * * * *", $job$
  select net.http_post(
    url := 'https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1/payment-healer',
    headers := jsonb_build_object('Content-Type','application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'ug_internal_key')),
    body := '{"action":"heal"}'::jsonb,
    timeout_milliseconds := 120000);
$job$);
