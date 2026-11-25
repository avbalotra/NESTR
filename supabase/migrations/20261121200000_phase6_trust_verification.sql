-- ====================================================================
-- NESTR 11.0 — Phase 6 Trust & Identity Verification Migration
-- File: 20261121200000_phase6_trust_verification.sql
-- 
-- PRIVACY CONSTRAINTS (Indian Digital Personal Data Protection Act):
-- - ZERO government identification numbers (Aadhaar, PAN, Passport, Driving License)
--   are collected, stored, or processed.
-- - Authenticity & liveness verified via challenge-phrase video selfie spoken test.
-- - All video evidence stored in strictly private Supabase bucket 'verification-evidence'.
-- - NEVER public. Reviewers access evidence only through short-lived signed URLs (<= 300s).
-- ====================================================================

-- 1. Profiles Table Updates: Verification Status & Admin Flag
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS verification_status VARCHAR(30) DEFAULT 'not_verified'
  CHECK (verification_status IN ('not_verified', 'pending', 'under_review', 'verified', 'rejected', 'resubmission_required'));

ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;

-- Sync existing verified users to 'verified' verification_status
UPDATE public.profiles 
  SET verification_status = 'verified' 
  WHERE is_verified = TRUE AND (verification_status IS NULL OR verification_status = 'not_verified');

-- 2. Verification Submissions Table
CREATE TABLE IF NOT EXISTS public.verification_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  evidence_storage_path TEXT NOT NULL,
  challenge_phrase TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'under_review', 'verified', 'rejected', 'resubmission_required')),
  reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewer_notes TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Verification Audit Logs Table
CREATE TABLE IF NOT EXISTS public.verification_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.verification_submissions(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  old_status VARCHAR(30) NOT NULL,
  new_status VARCHAR(30) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexes for high-speed queries
CREATE INDEX IF NOT EXISTS idx_verification_submissions_user_id 
  ON public.verification_submissions(user_id);

CREATE INDEX IF NOT EXISTS idx_verification_submissions_status 
  ON public.verification_submissions(status);

CREATE INDEX IF NOT EXISTS idx_verification_submissions_submitted_at 
  ON public.verification_submissions(submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_verification_audit_logs_submission_id 
  ON public.verification_audit_logs(submission_id);

CREATE INDEX IF NOT EXISTS idx_verification_audit_logs_target_user_id 
  ON public.verification_audit_logs(target_user_id);

-- 4. Helper Function: is_admin()
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$;

-- 5. Row Level Security: verification_submissions
ALTER TABLE public.verification_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own submissions or admins view all" ON public.verification_submissions;
CREATE POLICY "Users view own submissions or admins view all"
  ON public.verification_submissions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert their own verification submission" ON public.verification_submissions;
CREATE POLICY "Users can insert their own verification submission"
  ON public.verification_submissions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can update verification submissions" ON public.verification_submissions;
CREATE POLICY "Admins can update verification submissions"
  ON public.verification_submissions FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 6. Row Level Security: verification_audit_logs
ALTER TABLE public.verification_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read verification audit logs" ON public.verification_audit_logs;
CREATE POLICY "Admins can read verification audit logs"
  ON public.verification_audit_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can create verification audit logs" ON public.verification_audit_logs;
CREATE POLICY "Admins can create verification audit logs"
  ON public.verification_audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- 7. RPC: submit_verification_request
CREATE OR REPLACE FUNCTION public.submit_verification_request(
  p_storage_path TEXT,
  p_challenge_phrase TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_submission_id UUID;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Create submission record
  INSERT INTO public.verification_submissions (
    user_id,
    evidence_storage_path,
    challenge_phrase,
    status
  )
  VALUES (
    v_user_id,
    p_storage_path,
    p_challenge_phrase,
    'pending'
  )
  RETURNING id INTO v_submission_id;

  -- Update profile status
  UPDATE public.profiles
  SET 
    verification_status = 'pending',
    verification_submitted = TRUE,
    updated_at = timezone('utc'::text, now())
  WHERE id = v_user_id;

  RETURN v_submission_id;
END;
$$;

-- 8. RPC: review_verification_submission
CREATE OR REPLACE FUNCTION public.review_verification_submission(
  p_submission_id UUID,
  p_new_status TEXT,
  p_notes TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reviewer_id UUID;
  v_target_user_id UUID;
  v_old_status VARCHAR(30);
  v_notif_title TEXT;
  v_notif_body TEXT;
BEGIN
  v_reviewer_id := auth.uid();
  IF v_reviewer_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Verify admin privilege
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: only NESTR Trust & Safety administrators can review verifications';
  END IF;

  -- Fetch existing submission
  SELECT user_id, status 
  INTO v_target_user_id, v_old_status
  FROM public.verification_submissions
  WHERE id = p_submission_id;

  IF v_target_user_id IS NULL THEN
    RAISE EXCEPTION 'Submission % not found', p_submission_id;
  END IF;

  -- Update submission
  UPDATE public.verification_submissions
  SET
    status = p_new_status,
    reviewer_id = v_reviewer_id,
    reviewer_notes = p_notes,
    reviewed_at = timezone('utc'::text, now()),
    updated_at = timezone('utc'::text, now())
  WHERE id = p_submission_id;

  -- Update target profile
  IF p_new_status = 'verified' THEN
    UPDATE public.profiles
    SET 
      is_verified = TRUE,
      verification_status = 'verified',
      updated_at = timezone('utc'::text, now())
    WHERE id = v_target_user_id;

    v_notif_title := 'Identity Verified!';
    v_notif_body := 'Your NESTR resident verification has been approved. Your profile now features the Verified Resident badge.';
  ELSIF p_new_status = 'resubmission_required' THEN
    UPDATE public.profiles
    SET 
      is_verified = FALSE,
      verification_status = 'resubmission_required',
      updated_at = timezone('utc'::text, now())
    WHERE id = v_target_user_id;

    v_notif_title := 'Verification Update: Resubmission Required';
    v_notif_body := COALESCE(p_notes, 'Please record a clear challenge phrase video selfie to complete verification.');
  ELSE
    UPDATE public.profiles
    SET 
      is_verified = FALSE,
      verification_status = p_new_status,
      updated_at = timezone('utc'::text, now())
    WHERE id = v_target_user_id;

    v_notif_title := 'Verification Status Update';
    v_notif_body := COALESCE(p_notes, 'Your verification submission could not be approved at this time.');
  END IF;

  -- Create audit log
  INSERT INTO public.verification_audit_logs (
    submission_id,
    reviewer_id,
    target_user_id,
    old_status,
    new_status,
    notes
  )
  VALUES (
    p_submission_id,
    v_reviewer_id,
    v_target_user_id,
    v_old_status,
    p_new_status,
    p_notes
  );

  -- Send In-App Notification
  INSERT INTO public.notifications (
    user_id,
    title,
    body,
    type,
    link
  )
  VALUES (
    v_target_user_id,
    v_notif_title,
    v_notif_body,
    'system',
    '/profile'
  );

  RETURN TRUE;
END;
$$;

-- 9. Private Storage Bucket: verification-evidence
-- Max 15MB, strictly private, WebM / MP4 / QuickTime only
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-evidence',
  'verification-evidence',
  false,
  15728640,
  ARRAY['video/webm', 'video/mp4', 'video/quicktime', 'video/x-matroska']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 15728640,
  allowed_mime_types = ARRAY['video/webm', 'video/mp4', 'video/quicktime', 'video/x-matroska'];

-- Storage Policies for verification-evidence
DROP POLICY IF EXISTS "Users can upload video evidence to own folder" ON storage.objects;
CREATE POLICY "Users can upload video evidence to own folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'verification-evidence' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users view own evidence or admins view all evidence" ON storage.objects;
CREATE POLICY "Users view own evidence or admins view all evidence"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'verification-evidence' AND
    (
      (storage.foldername(name))[1] = auth.uid()::text OR
      public.is_admin()
    )
  );

DROP POLICY IF EXISTS "Users or admins can delete evidence" ON storage.objects;
CREATE POLICY "Users or admins can delete evidence"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'verification-evidence' AND
    (
      (storage.foldername(name))[1] = auth.uid()::text OR
      public.is_admin()
    )
  );
