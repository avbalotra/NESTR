-- ==============================================================================
-- NESTR · Strict Zero-Fake Marketplace Gate Migration
-- Migration: 20261125_strict_kyc_and_home_verification.sql
-- Enforces mandatory 6-Photo Gallery + Live Selfie + Masked Aadhaar KYC for users,
-- and mandatory 5-8 Room Photos + Video Call / Field Team Inspection for homes.
-- ==============================================================================

-- 1. UPGRADE public.profiles WITH AADHAAR AND KYC COLUMNS
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS photo_urls TEXT[] NOT NULL DEFAULT '{}',
ADD COLUMN IF NOT EXISTS identity_verified BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS identity_verification_status TEXT NOT NULL DEFAULT 'unverified'
  CHECK (identity_verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
ADD COLUMN IF NOT EXISTS aadhaar_last4 TEXT,
ADD COLUMN IF NOT EXISTS selfie_path TEXT,
ADD COLUMN IF NOT EXISTS aadhaar_doc_path TEXT,
ADD COLUMN IF NOT EXISTS id_proof_path TEXT;

-- Backfill aadhaar_doc_path from id_proof_path if existing
UPDATE public.profiles
SET aadhaar_doc_path = id_proof_path
WHERE aadhaar_doc_path IS NULL AND id_proof_path IS NOT NULL;

-- Backfill photo_urls from photos if empty
UPDATE public.profiles
SET photo_urls = photos
WHERE (photo_urls IS NULL OR cardinality(photo_urls) = 0)
  AND photos IS NOT NULL AND cardinality(photos) > 0;

CREATE INDEX IF NOT EXISTS idx_profiles_identity_verification_status
  ON public.profiles(identity_verification_status);

CREATE INDEX IF NOT EXISTS idx_profiles_identity_verified
  ON public.profiles(identity_verified);


-- 2. UPGRADE public.property_listings WITH HOME VERIFICATION COLUMNS
ALTER TABLE public.property_listings
ADD COLUMN IF NOT EXISTS home_photo_urls TEXT[] NOT NULL DEFAULT '{}',
ADD COLUMN IF NOT EXISTS verification_mode TEXT NOT NULL DEFAULT 'video_call'
  CHECK (verification_mode IN ('video_call', 'in_person_visit')),
ADD COLUMN IF NOT EXISTS inspection_slot TEXT,
ADD COLUMN IF NOT EXISTS inspection_meeting_link TEXT,
ADD COLUMN IF NOT EXISTS listing_verification_status TEXT NOT NULL DEFAULT 'pending_kyc'
  CHECK (listing_verification_status IN ('pending_kyc', 'pending_inspection', 'verified_live', 'rejected')),
ADD COLUMN IF NOT EXISTS space_verified BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS walkthrough_video_path TEXT;

-- Backfill home_photo_urls from images if empty
UPDATE public.property_listings
SET home_photo_urls = images
WHERE (home_photo_urls IS NULL OR cardinality(home_photo_urls) = 0)
  AND images IS NOT NULL AND cardinality(images) > 0;

-- Sync space_verified with existing verification columns
UPDATE public.property_listings
SET space_verified = true,
    listing_verification_status = 'verified_live'
WHERE is_verified = true OR space_verification_status = 'verified';

CREATE INDEX IF NOT EXISTS idx_property_listings_status_verified
  ON public.property_listings(listing_verification_status, space_verified);


-- 3. STORAGE BUCKET: property-photos (Public Read, Owner Write)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'property-photos',
  'property-photos',
  true,
  10485760, -- 10MB per photo
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage bucket profile-photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-photos',
  'profile-photos',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage bucket kyc-verifications (Strictly PRIVATE — public = false)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'kyc-verifications',
  'kyc-verifications',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

-- Storage bucket property-walkthroughs (Public Read, Owner Write)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'property-walkthroughs',
  'property-walkthroughs',
  true,
  52428800, -- 50MB
  ARRAY['video/webm', 'video/mp4', 'video/quicktime']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800;


-- 4. STORAGE RLS POLICIES
DO $$
BEGIN
  -- property-photos policies
  DROP POLICY IF EXISTS "Public property-photos read" ON storage.objects;
  DROP POLICY IF EXISTS "Owner upload property-photos" ON storage.objects;
  DROP POLICY IF EXISTS "Owner update property-photos" ON storage.objects;
  DROP POLICY IF EXISTS "Owner delete property-photos" ON storage.objects;

  -- profile-photos policies
  DROP POLICY IF EXISTS "Public profile-photos read" ON storage.objects;
  DROP POLICY IF EXISTS "Owner upload profile-photos" ON storage.objects;
  DROP POLICY IF EXISTS "Owner update profile-photos" ON storage.objects;
  DROP POLICY IF EXISTS "Owner delete profile-photos" ON storage.objects;

  -- kyc-verifications policies
  DROP POLICY IF EXISTS "Owner upload kyc-verifications" ON storage.objects;
  DROP POLICY IF EXISTS "Owner read kyc-verifications" ON storage.objects;
  DROP POLICY IF EXISTS "Admin full access kyc-verifications" ON storage.objects;
END $$;

-- property-photos: Public read
CREATE POLICY "Public property-photos read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'property-photos');

-- property-photos: Owner upload under {auth.uid()}
CREATE POLICY "Owner upload property-photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'property-photos'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- property-photos: Owner update
CREATE POLICY "Owner update property-photos"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'property-photos'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- property-photos: Owner delete
CREATE POLICY "Owner delete property-photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'property-photos'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- profile-photos: Public read
CREATE POLICY "Public profile-photos read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profile-photos');

-- profile-photos: Owner upload
CREATE POLICY "Owner upload profile-photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'profile-photos'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- profile-photos: Owner update
CREATE POLICY "Owner update profile-photos"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'profile-photos'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- profile-photos: Owner delete
CREATE POLICY "Owner delete profile-photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'profile-photos'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- kyc-verifications: Strictly private. Only owner upload
CREATE POLICY "Owner upload kyc-verifications"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'kyc-verifications'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- kyc-verifications: Owner read their own files
CREATE POLICY "Owner read kyc-verifications"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'kyc-verifications'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- kyc-verifications: Admin full access
CREATE POLICY "Admin full access kyc-verifications"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'kyc-verifications'
    AND auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );
