-- ====================================================================
-- NESTR — Pre-Launch Cleanup Procedure
-- Run this script in the Supabase SQL Editor BEFORE official public launch.
--
-- GUARANTEES:
-- 1. Strictly removes records with is_demo = TRUE.
-- 2. Never deletes real registered users (is_demo IS NOT TRUE / is_demo = FALSE).
-- 3. Never deletes real properties, messages, or viewing requests.
-- 4. Cleans up dependent records in correct foreign key cascade order.
-- ====================================================================

BEGIN;

-- 1. Remove all sample matches and likes
DELETE FROM public.matches 
WHERE is_demo = TRUE;

-- 2. Remove all sample viewing inquiries
DELETE FROM public.viewing_requests 
WHERE is_demo = TRUE;

-- 3. Remove bookmarks targeting sample properties
DELETE FROM public.saved_properties 
WHERE property_id IN (
  SELECT id FROM public.property_listings WHERE is_demo = TRUE
);

-- 4. Remove bookmarks targeting sample profiles
DELETE FROM public.saved_profiles 
WHERE profile_id IN (
  SELECT id FROM public.profiles WHERE is_demo = TRUE
);

-- 5. Remove sample property listings
DELETE FROM public.property_listings 
WHERE is_demo = TRUE;

-- 6. Remove sample lifestyle preferences
DELETE FROM public.lifestyle_preferences 
WHERE profile_id IN (
  SELECT id FROM public.profiles WHERE is_demo = TRUE
);

-- 7. Remove sample profiles
DELETE FROM public.profiles 
WHERE is_demo = TRUE;

COMMIT;

-- Verification queries to run immediately after execution:
-- SELECT count(*) AS remaining_sample_profiles FROM public.profiles WHERE is_demo = TRUE;
-- SELECT count(*) AS remaining_sample_properties FROM public.property_listings WHERE is_demo = TRUE;
-- Both queries must return 0 before public launch.

