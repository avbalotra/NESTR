-- ====================================================================
-- NESTR — DUAL-PATH ENTRY & GUIDED FLATMATE MATCH ONBOARDING
-- Migration: 20261124_dual_path_and_guided_match.sql
-- Covers:
-- 1. Profiles columns: role_mode ('host' | 'seeker'), preferred_gender,
--    three_words (text[]), match_preferences (jsonb)
-- 2. Safe, Idempotent, and DPDP-Compliant
-- ====================================================================

ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS role_mode TEXT DEFAULT 'seeker',
  ADD COLUMN IF NOT EXISTS preferred_gender TEXT DEFAULT 'any',
  ADD COLUMN IF NOT EXISTS three_words TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS match_preferences JSONB DEFAULT '{}'::jsonb;

-- Add index on role_mode and three_words for performant queries
CREATE INDEX IF NOT EXISTS idx_profiles_role_mode ON public.profiles(role_mode);
CREATE INDEX IF NOT EXISTS idx_profiles_preferred_gender ON public.profiles(preferred_gender);
