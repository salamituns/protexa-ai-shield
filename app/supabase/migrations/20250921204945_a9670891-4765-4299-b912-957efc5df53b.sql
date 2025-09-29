-- Set up cron job to process background jobs every minute
SELECT cron.schedule(
  'process-background-jobs',
  '* * * * *', -- Run every minute
  $$
  SELECT
    net.http_post(
      url := 'https://pwpbeljwjzqzeeqjyndi.supabase.co/functions/v1/job-processor',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB3cGJlbGp3anpxemVlcWp5bmRpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODMxNjAwNywiZXhwIjoyMDczODkyMDA3fQ.vxq_7J-Hh-q7w6KSdILzgk7n4-t6uMf8EMLyTdkJWp8"}'::jsonb,
      body := '{}'::jsonb
    ) as request_id;
  $$
);

-- Set up daily cleanup job at 2 AM
SELECT cron.schedule(
  'daily-cleanup',
  '0 2 * * *', -- Run daily at 2 AM
  $$
  SELECT public.enqueue_job(
    'cleanup_old_data',
    '{"table_name": "audit_logs", "older_than_days": 90}'::jsonb,
    1 -- High priority
  );
  $$
);