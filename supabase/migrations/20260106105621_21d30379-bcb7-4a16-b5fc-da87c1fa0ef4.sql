-- Fix: Require authentication to view lawyers table
-- Drop the overly permissive public policy
DROP POLICY IF EXISTS "Anyone can view lawyers" ON public.lawyers;

-- Create policy requiring authentication
CREATE POLICY "Authenticated users can view lawyers" 
ON public.lawyers FOR SELECT 
USING (auth.uid() IS NOT NULL);