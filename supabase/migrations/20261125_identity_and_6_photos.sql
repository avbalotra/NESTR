-- ==============================================================================
-- NESTR · 6-Photo Profile Galleries & Live Selfie + ID Verification Schema
-- Migration: 20261125_identity_and_6_photos.sql
-- Idempotent Supabase SQL migration for profile photo galleries and private KYC
-- ==============================================================================

-- 1. ADD COLUMNS TO public.profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS photo_urls TEXT[] NOT NULL DEFAULT '{}',
ADD COLUMN IF NOT EXISTS identity_verified BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS identity_verification_status TEXT NOT NULL DEFAULT 'unverified'
  CHECK (identity_verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
ADD COLUMN IF NOT EXISTS selfie_path TEXT,
ADD COLUMN IF NOT EXISTS id_proof_path TEXT;

-- Backfill photo_urls from existing photos or image_url if empty
UPDATE public.profiles
SET photo_urls = photos
WHERE (photo_urls IS NULL OR cardinality(photo_urls) = 0)
  AND photos IS NOT NULL AND cardinality(photos) > 0;

UPDATE public.profiles
SET photo_urls = ARRAY[image_url]
WHERE (photo_urls IS NULL OR cardinality(photo_urls) = 0)
  AND image_url IS NOT NULL AND image_url <> '';

CREATE INDEX IF NOT EXISTS idx_profiles_identity_verification_status
  ON public.profiles(identity_verification_status);

CREATE INDEX IF NOT EXISTS idx_profiles_identity_verified
  ON public.profiles(identity_verified);

-- 2. STORAGE BUCKET: profile-photos (Public Read, Owner Write)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-photos',
  'profile-photos',
  true,
  10485760, -- 10MB per image
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- RLS on storage.objects for profile-photos
DO $$
BEGIN
  DROP POLICY IF EXISTS "Public profile-photos read" ON storage.objects;
  DROP POLICY IF EXISTS "Owner upload profile-photos" ON storage.objects;
  DROP POLICY IF EXISTS "Owner update profile-photos" ON storage.objects;
  DROP POLICY IF EXISTS "Owner delete profile-photos" ON storage.objects;
END $$;

CREATE POLICY "Public profile-photos read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profile-photos');

CREATE POLICY "Owner upload profile-photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'profile-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Owner update profile-photos"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'profile-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Owner delete profile-photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'profile-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- 3. STORAGE BUCKET: kyc-verifications (Strictly PRIVATE, public = false)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'kyc-verifications',
  'kyc-verifications',
  false,
  15728640, -- 15MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 15728640,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

-- RLS on storage.objects for kyc-verifications
DO $$
BEGIN
  DROP POLICY IF EXISTS "Users can upload their own KYC documents" ON storage.objects;
  DROP POLICY IF EXISTS "Users and admins can view KYC documents" ON storage.objects;
  DROP POLICY IF EXISTS "Users and admins can delete KYC documents" ON storage.objects;
END $$;

CREATE POLICY "Users can upload their own KYC documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'kyc-verifications' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users and admins can view KYC documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'kyc-verifications' AND (
      (storage.foldername(name))[1] = auth.uid()::text OR
      EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
    )
  );

CREATE POLICY "Users and admins can delete KYC documents"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'kyc-verifications' AND (
      (storage.foldername(name))[1] = auth.uid()::text OR
      EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
    )
  );
