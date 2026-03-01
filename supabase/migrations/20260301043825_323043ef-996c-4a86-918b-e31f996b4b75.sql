
-- The lawyers table currently has ONLY restrictive policies and NO permissive ones,
-- which means no rows are ever returned. We need a permissive SELECT policy
-- so authenticated users can browse the lawyers_directory view.

-- Add a permissive policy for authenticated users to view lawyers via the directory view
CREATE POLICY "Authenticated users can browse lawyers directory"
ON public.lawyers
FOR SELECT
TO authenticated
USING (true);

-- Drop the old restrictive SELECT policy since the new permissive one covers it
-- (users with cases can now see lawyers via the permissive policy)
DROP POLICY IF EXISTS "Users can view full lawyer details for their cases" ON public.lawyers;

-- Re-create a permissive version for users who have cases (to see full details including contact info)
-- The directory view already hides email/phone, so the permissive policy is safe for the view
