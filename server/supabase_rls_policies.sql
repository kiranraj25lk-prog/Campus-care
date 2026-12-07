-- CampusCare Supabase Row Level Security (RLS) Policies
-- Run in Supabase SQL Editor if not already applied.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read their own profile
CREATE POLICY "Users can read own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Profiles: admins can read all profiles (for joining student names on complaints)
CREATE POLICY "Admins can read all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);

-- Complaints: students can read only their own complaints
CREATE POLICY "Students can read own complaints"
ON public.complaints
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

-- Complaints: students can insert new complaints with status 'pending'
CREATE POLICY "Students can insert pending complaints"
ON public.complaints
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id AND status = 'pending');

-- Complaints: admins can read all complaints
CREATE POLICY "Admins can read all complaints"
ON public.complaints
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);

-- Complaints: admins can update complaint status, admin_remarks, and updated_at
CREATE POLICY "Admins can update complaints"
ON public.complaints
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);
