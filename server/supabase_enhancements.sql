-- CampusCare Enhancements Migration (Priority, Deadlines, Escalation, Feedback/Reopen, Email Logs, Chatbot Handoffs)
-- Run in Supabase Dashboard -> SQL Editor (idempotent).

-- 1. Extend public.profiles with email for notification delivery
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email text;

-- Update handle_new_user trigger to also store email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
    LOWER(TRIM(NEW.email)),
    'student'
  )
  ON CONFLICT (id) DO UPDATE
    SET email = COALESCE(public.profiles.email, EXCLUDED.email);
  RETURN NEW;
END;
$$;

-- Backfill emails for existing profiles
UPDATE public.profiles p
SET email = LOWER(TRIM(u.email))
FROM auth.users u
WHERE p.id = u.id AND (p.email IS NULL OR p.email = '');

-- 2. Extend public.complaints with Token Number, Priority, Deadlines, Escalation, Rating, Feedback, and Reopen fields
ALTER TABLE public.complaints
  ADD COLUMN IF NOT EXISTS token_number text,
  ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'Medium',
  ADD COLUMN IF NOT EXISTS deadline_at timestamptz,
  ADD COLUMN IF NOT EXISTS escalated_at timestamptz,
  ADD COLUMN IF NOT EXISTS rating integer,
  ADD COLUMN IF NOT EXISTS feedback_comment text,
  ADD COLUMN IF NOT EXISTS reopened_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reopen_reason text;

-- Ensure priority constraint is valid (Low, Medium, High)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'complaints_priority_check'
  ) THEN
    ALTER TABLE public.complaints DROP CONSTRAINT complaints_priority_check;
  END IF;
  ALTER TABLE public.complaints
    ADD CONSTRAINT complaints_priority_check
    CHECK (priority IN ('Low', 'Medium', 'High'));
END $$;

-- Ensure rating constraint is 1..5 when present
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'complaints_rating_check'
  ) THEN
    ALTER TABLE public.complaints
      ADD CONSTRAINT complaints_rating_check
      CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5));
  END IF;
END $$;

-- Allow 'escalated' in status check constraint if one exists
DO $$
DECLARE
  c_name text;
BEGIN
  SELECT conname INTO c_name
  FROM pg_constraint
  WHERE conrelid = 'public.complaints'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ILIKE '%status%';
  IF c_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.complaints DROP CONSTRAINT %I', c_name);
  END IF;
  ALTER TABLE public.complaints
    ADD CONSTRAINT complaints_status_check
    CHECK (status IN ('pending', 'in_progress', 'resolved', 'escalated'));
EXCEPTION WHEN others THEN
  NULL;
END $$;

-- 3. Secure RPC for students to rate/feedback/reopen ONLY their own resolved complaints
CREATE OR REPLACE FUNCTION public.submit_complaint_feedback(
  p_complaint_id uuid,
  p_rating integer DEFAULT NULL,
  p_feedback_comment text DEFAULT NULL,
  p_reopen boolean DEFAULT false,
  p_reopen_reason text DEFAULT NULL
)
RETURNS public.complaints
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.complaints;
BEGIN
  SELECT * INTO v_row
  FROM public.complaints
  WHERE id = p_complaint_id AND student_id = auth.uid();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Complaint not found or access denied.';
  END IF;

  IF v_row.status <> 'resolved' THEN
    RAISE EXCEPTION 'Only resolved complaints can be rated or reopened.';
  END IF;

  IF p_reopen THEN
    UPDATE public.complaints
    SET status = 'pending',
        reopened_count = COALESCE(reopened_count, 0) + 1,
        reopen_reason = NULLIF(TRIM(COALESCE(p_reopen_reason, '')), ''),
        rating = COALESCE(p_rating, rating),
        feedback_comment = COALESCE(NULLIF(TRIM(COALESCE(p_feedback_comment, '')), ''), feedback_comment),
        updated_at = now()
    WHERE id = p_complaint_id
    RETURNING * INTO v_row;
  ELSE
    IF p_rating IS NULL OR p_rating < 1 OR p_rating > 5 THEN
      RAISE EXCEPTION 'Rating must be between 1 and 5.';
    END IF;
    UPDATE public.complaints
    SET rating = p_rating,
        feedback_comment = NULLIF(TRIM(COALESCE(p_feedback_comment, '')), ''),
        updated_at = now()
    WHERE id = p_complaint_id
    RETURNING * INTO v_row;
  END IF;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_complaint_feedback(uuid, integer, text, boolean, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_complaint_feedback(uuid, integer, text, boolean, text) TO authenticated;

-- 4. Email notification audit log table
CREATE TABLE IF NOT EXISTS public.email_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid REFERENCES public.complaints(id) ON DELETE SET NULL,
  recipient_email text NOT NULL,
  notification_type text NOT NULL,
  subject text NOT NULL,
  status text NOT NULL DEFAULT 'logged',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.email_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read email logs" ON public.email_notifications;
CREATE POLICY "Admins can read email logs"
  ON public.email_notifications FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can insert email logs" ON public.email_notifications;
CREATE POLICY "Authenticated users can insert email logs"
  ON public.email_notifications FOR INSERT TO authenticated
  WITH CHECK (true);

-- 5. Chatbot staff handoff / support requests table
CREATE TABLE IF NOT EXISTS public.chatbot_handoffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email text,
  query text NOT NULL,
  conversation_summary text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.chatbot_handoffs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone authenticated or anon can create handoff" ON public.chatbot_handoffs;
CREATE POLICY "Anyone authenticated or anon can create handoff"
  ON public.chatbot_handoffs FOR INSERT TO authenticated, anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can read handoffs" ON public.chatbot_handoffs;
CREATE POLICY "Admins can read handoffs"
  ON public.chatbot_handoffs FOR SELECT TO authenticated
  USING (public.is_admin());
