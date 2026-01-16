-- Enable pg_cron extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Grant usage to postgres role
GRANT USAGE ON SCHEMA cron TO postgres;

-- Schedule the hearing reminders to run every day at 9 AM
SELECT cron.schedule(
  'daily-hearing-reminders',
  '0 9 * * *',
  $$
  SELECT net.http_post(
    url := 'https://jwhnsmtpneiihmvqxmkt.supabase.co/functions/v1/hearing-reminders',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp3aG5zbXRwbmVpaWhtdnF4bWt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjczODk3MTQsImV4cCI6MjA4Mjk2NTcxNH0.R8pB24YAjARLgtAdKO0Uu2rhPYtpwNJKd21azc4Gmlk"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);