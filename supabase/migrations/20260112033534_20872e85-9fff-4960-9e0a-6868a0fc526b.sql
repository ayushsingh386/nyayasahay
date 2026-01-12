-- Add restrictive policies for lawyers table to prevent unauthorized modifications
-- Only system/admin should be able to modify lawyer records

-- Block all INSERT operations from regular users
CREATE POLICY "Only system can insert lawyers"
ON public.lawyers FOR INSERT
WITH CHECK (false);

-- Block all UPDATE operations from regular users  
CREATE POLICY "Only system can update lawyers"
ON public.lawyers FOR UPDATE
USING (false)
WITH CHECK (false);

-- Block all DELETE operations from regular users
CREATE POLICY "Only system can delete lawyers"
ON public.lawyers FOR DELETE
USING (false);