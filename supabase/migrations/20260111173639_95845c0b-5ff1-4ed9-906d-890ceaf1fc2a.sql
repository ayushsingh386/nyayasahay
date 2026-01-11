-- Fix 1: Replace overly permissive notifications INSERT policy
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;

-- Create restrictive policy: only SECURITY DEFINER functions can insert (they bypass RLS)
CREATE POLICY "Only system can create notifications"
ON public.notifications FOR INSERT
WITH CHECK (false);

-- Fix 2: Drop the security definer view and recreate with security invoker
DROP VIEW IF EXISTS public.lawyers_directory;

-- Recreate the view with SECURITY INVOKER (default, explicit for clarity)
-- This view only shows public, non-sensitive lawyer information
CREATE VIEW public.lawyers_directory
WITH (security_invoker = true)
AS SELECT 
    id,
    name,
    practice_areas,
    experience_years,
    location,
    bio,
    rating,
    cases_handled,
    is_available,
    avatar_url,
    created_at,
    updated_at,
    hourly_rate,
    bar_council_id
FROM public.lawyers;

-- Add comment explaining the security model
COMMENT ON VIEW public.lawyers_directory IS 'Public lawyer directory view. Access controlled by RLS policies on the underlying lawyers table.';
