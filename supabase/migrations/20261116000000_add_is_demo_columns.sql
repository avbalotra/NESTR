-- ====================================================================
-- NESTR — Pre-Launch Sample Data Schema Migration
-- Purpose: Add 'is_demo' boolean column to identify and segregate
-- pre-launch illustrative sample records from genuine production records.
-- ====================================================================

ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN DEFAULT FALSE;

ALTER TABLE public.property_listings 
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN DEFAULT FALSE;

ALTER TABLE public.property_listings 
  ADD COLUMN IF NOT EXISTS house_rules TEXT[] DEFAULT '{}';

ALTER TABLE public.matches 
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN DEFAULT FALSE;

ALTER TABLE public.viewing_requests 
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN DEFAULT FALSE;

COMMENT ON COLUMN public.profiles.is_demo IS 'Flag marking pre-launch illustrative sample flatmate profiles. Genuine user accounts have is_demo = false.';
COMMENT ON COLUMN public.property_listings.is_demo IS 'Flag marking pre-launch illustrative sample property listings. Genuine listings have is_demo = false.';
COMMENT ON COLUMN public.matches.is_demo IS 'Flag marking test or sample match interactions. Genuine user likes have is_demo = false.';
COMMENT ON COLUMN public.viewing_requests.is_demo IS 'Flag marking test viewing inquiries. Genuine requests have is_demo = false.';

-- Index for instant cleanup and filtered queries
CREATE INDEX IF NOT EXISTS idx_profiles_is_demo ON public.profiles(is_demo) WHERE is_demo = TRUE;
CREATE INDEX IF NOT EXISTS idx_properties_is_demo ON public.property_listings(is_demo) WHERE is_demo = TRUE;

