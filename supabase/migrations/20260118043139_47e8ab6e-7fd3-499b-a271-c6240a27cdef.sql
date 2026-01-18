-- Fix lawyer contact information exposure
-- The lawyers table currently has an overly permissive policy that allows all authenticated users
-- to view all lawyer data including sensitive contact information (email, phone)

-- Drop the overly permissive policy that exposes all lawyer data
DROP POLICY IF EXISTS "Authenticated users can browse lawyers directory" ON public.lawyers;

-- The lawyers_directory view already exists and excludes email/phone columns
-- We need to ensure it's accessible via a proper RLS-like approach
-- Since views inherit permissions, we'll create a policy that only allows directory-level access

-- Create a new restrictive policy for browsing - only allow access through the view
-- For direct lawyers table access, only allow users who have cases with that lawyer
-- This means the only way to see lawyers is either:
-- 1. Through the lawyers_directory view (which excludes sensitive fields)
-- 2. Through direct access if you have a case with that lawyer

-- Note: The existing "Users can view full lawyer details for their cases" policy
-- already provides access for users who have cases with a lawyer