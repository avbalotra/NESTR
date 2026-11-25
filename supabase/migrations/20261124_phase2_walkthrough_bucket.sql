-- ====================================================================
-- NESTR — PHASE 2: ANTI-BROKER & DEAL CLOSING MIGRATION
-- Migration: 20261124_phase2_walkthrough_bucket.sql
-- Covers: Verified Space 10-sec Walkthroughs & In-Chat Dealbreaker Agreements
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. SECURE STORAGE BUCKET: property-walkthroughs (private, public = false)
-- --------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public)
VALUES ('property-walkthroughs', 'property-walkthroughs', false)
ON CONFLICT (id) DO UPDATE SET public = false;

-- Allow authenticated hosts to upload room walkthroughs to property-walkthroughs/{auth.uid()}/*
DROP POLICY IF EXISTS "Hosts can upload own property walkthroughs" ON storage.objects;
CREATE POLICY "Hosts can upload own property walkthroughs"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'property-walkthroughs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow authenticated hosts and admins to view/download walkthroughs via signed URLs
DROP POLICY IF EXISTS "Authenticated users can access property walkthroughs" ON storage.objects;
CREATE POLICY "Authenticated users can access property walkthroughs"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'property-walkthroughs');

-- Allow hosts to delete their own uploaded walkthrough videos
DROP POLICY IF EXISTS "Hosts can delete own property walkthroughs" ON storage.objects;
CREATE POLICY "Hosts can delete own property walkthroughs"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'property-walkthroughs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- --------------------------------------------------------------------
-- 2. PROPERTY LISTINGS TABLE: WALKTHROUGH & VERIFIED SPACE COLUMNS
-- --------------------------------------------------------------------

ALTER TABLE public.property_listings
  ADD COLUMN IF NOT EXISTS walkthrough_video_path TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS space_verified BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS space_verification_status TEXT NOT NULL DEFAULT 'unverified';

-- Ensure status check constraint exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'property_listings_space_verification_status_check'
  ) THEN
    ALTER TABLE public.property_listings
      ADD CONSTRAINT property_listings_space_verification_status_check
      CHECK (space_verification_status IN ('unverified', 'pending', 'verified', 'rejected'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_property_listings_space_verified ON public.property_listings(space_verified);
CREATE INDEX IF NOT EXISTS idx_property_listings_space_verification_status ON public.property_listings(space_verification_status);

-- --------------------------------------------------------------------
-- 3. LEASE AGREEMENTS TABLE (IN-CHAT DEALBREAKER & SPLIT CARDS)
-- --------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.lease_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  proposer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  monthly_rent_share INTEGER NOT NULL,
  deposit_share INTEGER NOT NULL,
  utility_split TEXT NOT NULL DEFAULT 'Equal 50/50',
  guest_policy TEXT NOT NULL DEFAULT 'Chill with heads-up',
  lock_in_months INTEGER NOT NULL DEFAULT 6,
  move_in_date DATE,
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lease_agreements_conversation_id ON public.lease_agreements(conversation_id);
CREATE INDEX IF NOT EXISTS idx_lease_agreements_status ON public.lease_agreements(status);

ALTER TABLE public.lease_agreements ENABLE ROW LEVEL SECURITY;

-- RLS: Conversation participants can view lease agreements
DROP POLICY IF EXISTS "Conversation participants can view lease agreements" ON public.lease_agreements;
CREATE POLICY "Conversation participants can view lease agreements"
  ON public.lease_agreements
  FOR SELECT
  TO authenticated
  USING (
    proposer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = lease_agreements.conversation_id
        AND cp.user_id = auth.uid()
    )
  );

-- RLS: Conversation participants can create lease proposals
DROP POLICY IF EXISTS "Conversation participants can create lease agreements" ON public.lease_agreements;
CREATE POLICY "Conversation participants can create lease agreements"
  ON public.lease_agreements
  FOR INSERT
  TO authenticated
  WITH CHECK (
    proposer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = lease_agreements.conversation_id
        AND cp.user_id = auth.uid()
    )
  );

-- RLS: Conversation participants can accept or decline lease proposals
DROP POLICY IF EXISTS "Conversation participants can update lease agreements status" ON public.lease_agreements;
CREATE POLICY "Conversation participants can update lease agreements status"
  ON public.lease_agreements
  FOR UPDATE
  TO authenticated
  USING (
    proposer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = lease_agreements.conversation_id
        AND cp.user_id = auth.uid()
    )
  );
