-- CampusCare Portal Split Migration: USN login, must_change_password, is_active, strict RLS & role/usn protection
-- Run in Supabase Dashboard -> SQL Editor (idempotent).

-- 1. Add USN, branch, semester, must_change_password, is_active to public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS usn text,
  ADD COLUMN IF NOT EXISTS branch text,
  ADD COLUMN IF NOT EXISTS semester text,
  ADD COLUMN IF NOT EXISTS must_change_password boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

-- Normalize existing USNs to uppercase and enforce unique uppercase constraint
UPDATE public.profiles
SET usn = UPPER(TRIM(usn))
WHERE usn IS NOT NULL AND usn <> UPPER(TRIM(usn));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_usn_unique'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_usn_unique UNIQUE (usn);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_usn_uppercase_check'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_usn_uppercase_check CHECK (usn IS NULL OR usn = UPPER(usn));
  END IF;
END $$;

-- 2. Recursion-safe admin helper
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND LOWER(TRIM(role)) = 'admin'
      AND COALESCE(is_active, true) = true
  );
$$;

-- 3. Block non-admins from changing role, usn, or is_active (even via direct SQL/PostgREST)
REVOKE UPDATE (role, usn, is_active) ON public.profiles FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.prevent_non_admin_profile_privilege_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Only administrators can change user roles.';
    END IF;
    IF NEW.usn IS DISTINCT FROM OLD.usn THEN
      RAISE EXCEPTION 'Only administrators can change USN.';
    END IF;
    IF NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      RAISE EXCEPTION 'Only administrators can change account status.';
    END IF;
  END IF;
  IF NEW.usn IS NOT NULL THEN
    NEW.usn := UPPER(TRIM(NEW.usn));
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_non_admin_profile_privilege_change();

-- 4. Safe RPC for a student to clear must_change_password after updating their password
CREATE OR REPLACE FUNCTION public.complete_password_change()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET must_change_password = false
  WHERE id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.complete_password_change() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_password_change() TO authenticated;

-- 5. Strict Row Level Security policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
CREATE POLICY "Admins can read all profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Users can update own non-privileged profile" ON public.profiles;
CREATE POLICY "Users can update own non-privileged profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Students can read own complaints" ON public.complaints;
CREATE POLICY "Students can read own complaints"
  ON public.complaints FOR SELECT TO authenticated
  USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "Students can insert pending complaints" ON public.complaints;
CREATE POLICY "Students can insert pending complaints"
  ON public.complaints FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = student_id AND status = 'pending');

DROP POLICY IF EXISTS "Admins can read all complaints" ON public.complaints;
CREATE POLICY "Admins can read all complaints"
  ON public.complaints FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update complaints" ON public.complaints;
CREATE POLICY "Admins can update complaints"
  ON public.complaints FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =========================================================================
-- ONE-TIME ADMIN PROMOTION & EXISTING STUDENT USN MIGRATION EXAMPLES:
--
-- Promote an admin Gmail account:
-- UPDATE public.profiles p
-- SET role = 'admin', is_active = true
-- FROM auth.users u
-- WHERE p.id = u.id AND LOWER(u.email) = LOWER('your-admin@gmail.com');
--
-- Set USN for an existing student by email:
-- UPDATE public.profiles p
-- SET usn = '4YG24CS086', role = 'student'
-- FROM auth.users u
-- WHERE p.id = u.id AND LOWER(u.email) = LOWER('student@example.com');
-- =========================================================================
