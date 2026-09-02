CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

SELECT cron.unschedule('keep-alive-daily') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'keep-alive-daily');

SELECT cron.schedule(
  'keep-alive-daily',
  '0 9 * * *',
  $$
  SELECT net.http_post(
    url := 'https://fwmbuzolkaifxzcntlnz.supabase.co/functions/v1/keep-alive',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{"source": "pg_cron"}'::jsonb
  );
  $$
);