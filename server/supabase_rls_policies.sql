-- CampusCare Supabase Trigger, RLS Policies & Admin Protection
-- Run in Supabase Dashboard -> SQL Editor (idempotent).

-- 1. Enable RLS on profiles & complaints
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Prevent regular clients from updating their own role column
REVOKE UPDATE (role) ON public.profiles FROM authenticated, anon;

-- 2. Recursion-safe admin check (SECURITY DEFINER bypasses RLS on profiles)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND LOWER(role) = 'admin'
  );
$$;

-- 3. Automatic profile creation trigger on auth.users (always defaults to 'student')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
    'student'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Backfill any existing auth.users that do not yet have a public.profiles row
INSERT INTO public.profiles (id, full_name, role)
SELECT
  u.id,
  COALESCE(NULLIF(TRIM(u.raw_user_meta_data->>'full_name'), ''), split_part(u.email, '@', 1)),
  'student'
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- 4. Profiles RLS policies
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
CREATE POLICY "Admins can read all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (public.is_admin());

-- 5. Complaints RLS policies
DROP POLICY IF EXISTS "Students can read own complaints" ON public.complaints;
CREATE POLICY "Students can read own complaints"
ON public.complaints
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "Students can insert pending complaints" ON public.complaints;
CREATE POLICY "Students can insert pending complaints"
ON public.complaints
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id AND status = 'pending');

DROP POLICY IF EXISTS "Admins can read all complaints" ON public.complaints;
CREATE POLICY "Admins can read all complaints"
ON public.complaints
FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update complaints" ON public.complaints;
CREATE POLICY "Admins can update complaints"
ON public.complaints
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 6. Storage RLS policies for complaint photo proofs ('complaint-proofs' bucket)
DROP POLICY IF EXISTS "Authenticated users can upload complaint proofs" ON storage.objects;
CREATE POLICY "Authenticated users can upload complaint proofs"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'complaint-proofs');

DROP POLICY IF EXISTS "Public can view complaint proofs" ON storage.objects;
CREATE POLICY "Public can view complaint proofs"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'complaint-proofs');
