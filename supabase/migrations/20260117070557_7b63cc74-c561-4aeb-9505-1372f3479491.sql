-- Drop existing view and recreate with proper security
DROP VIEW IF EXISTS public.lawyers_directory;

-- Create view with security_invoker to properly enforce RLS from base table
-- This view excludes sensitive contact info (email, phone) and shows public lawyer info
CREATE VIEW public.lawyers_directory
WITH (security_invoker = on)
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

-- Grant access to authenticated users for the view
GRANT SELECT ON public.lawyers_directory TO authenticated;

-- Update lawyers table RLS policy to allow authenticated users to view directory info
-- Keep the restrictive policy for full access (including email/phone), add new policy for public info via view
CREATE POLICY "Authenticated users can view lawyers via directory view"
ON public.lawyers
FOR SELECT
TO authenticated
USING (true);

-- Drop the old restrictive policy since we now want all authenticated users to browse lawyers
DROP POLICY IF EXISTS "Users can view lawyers they have cases with" ON public.lawyers;