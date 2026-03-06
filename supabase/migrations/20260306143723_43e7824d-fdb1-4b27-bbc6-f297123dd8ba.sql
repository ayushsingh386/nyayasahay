
-- 1. Create app_role enum and user_roles table
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS: admins can see all roles, users can see their own
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 2. Add status and registered_by to lawyers table
ALTER TABLE public.lawyers ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.lawyers ADD COLUMN IF NOT EXISTS registered_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- 3. Allow authenticated users to insert lawyers (for registration)
DROP POLICY IF EXISTS "Only system can insert lawyers" ON public.lawyers;
CREATE POLICY "Authenticated users can register as lawyers"
ON public.lawyers
FOR INSERT
TO authenticated
WITH CHECK (registered_by = auth.uid());

-- 4. Allow admins to update lawyers (approve/block)
DROP POLICY IF EXISTS "Only system can update lawyers" ON public.lawyers;
CREATE POLICY "Admins can update lawyers"
ON public.lawyers
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Allow admins to delete lawyers
DROP POLICY IF EXISTS "Only system can delete lawyers" ON public.lawyers;
CREATE POLICY "Admins can delete lawyers"
ON public.lawyers
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 6. Update select policy to only show approved lawyers to regular users, all to admins
DROP POLICY IF EXISTS "Authenticated users can browse lawyers directory" ON public.lawyers;
CREATE POLICY "Users see approved lawyers or admins see all"
ON public.lawyers
FOR SELECT
TO authenticated
USING (
  status = 'approved' 
  OR public.has_role(auth.uid(), 'admin')
  OR registered_by = auth.uid()
);
