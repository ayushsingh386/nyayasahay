-- Add phone_number column to profiles for SMS notifications
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS phone_number text,
ADD COLUMN IF NOT EXISTS sms_notifications_enabled boolean DEFAULT false;