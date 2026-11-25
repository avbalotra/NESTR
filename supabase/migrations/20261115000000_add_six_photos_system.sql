-- ====================================================================
-- NESTR — Mandatory Six-Photo Profile System & Storage Migration
-- Database: PostgreSQL 15+ / Supabase
-- ====================================================================

-- 1. Ensure ordered photos array column exists on public.profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS photos TEXT[] DEFAULT '{}';

COMMENT ON COLUMN public.profiles.photos IS 'Ordered array of exactly 6 user photographs. Indices 0-2 (Slots 1-3) are genuine face photographs for identity and matching reference. Indices 3-5 (Slots 4-6) are lifestyle and everyday interests photographs. Photo at index 0 serves as the primary image_url.';

-- ====================================================================
-- 2. SUPABASE STORAGE BUCKET: profile-photos
-- ====================================================================
-- Configures the dedicated public bucket for resident profile photographs
-- with a 10MB per file size limit and strict image mime-type enforcement.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-photos',
  'profile-photos',
  true,
  10485760, -- 10MB limit (compressed client-side to WebP < 200KB)
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ====================================================================
-- 3. STORAGE RLS POLICIES FOR profile-photos BUCKET
-- ====================================================================

-- Drop existing policies if re-running migration to avoid conflict
DROP POLICY IF EXISTS "Public profile photos access" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own profile photos" ON storage.objects;

-- Policy 1: Public read access
-- Allows all users (authenticated and prospective flatmates) to view profile pictures
CREATE POLICY "Public profile photos access"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-photos');

-- Policy 2: Authenticated insert
-- Authenticated users can only upload photos into their own folder: userId/...
CREATE POLICY "Users can upload their own profile photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'profile-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 3: Authenticated update / replace
-- Authenticated users can only replace or update files within their own folder
CREATE POLICY "Users can update their own profile photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'profile-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'profile-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 4: Authenticated delete
-- Authenticated users can only delete files within their own folder
CREATE POLICY "Users can delete their own profile photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'profile-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- ====================================================================
-- 4. SECURITY & DATA PRIVACY DISCLOSURE
-- ====================================================================
-- IMPORTANT:
-- - Identity-verification documents (e.g., government photo IDs, passport,
--   Aadhaar, student IDs) MUST NEVER be stored in the public 'profile-photos' bucket.
-- - Identity verification documents are private and strictly handled through a separate
--   restricted verification table with private, non-public RLS policies.
-- - 'profile-photos' is exclusively for resident lifestyle portraits and everyday activity photos.
-- ====================================================================
