-- ====================================================================
-- NESTR — NINE OUT OF TEN UPGRADES: UNIFIED 3-PHASE POSTGRESQL MIGRATION
-- Migration: 20261123_nine_out_of_ten_phases.sql
-- Idempotent script covering Phase 1, Phase 2, and Phase 3 schemas
-- ====================================================================

-- --------------------------------------------------------------------
-- PHASE 1: CAMPUS & WORK INSTITUTIONAL TRUST BADGES
-- --------------------------------------------------------------------

-- 1.1 Add verified_institution and has_room to profiles (DPDP Compliant - only organization label, no raw emails)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS has_room BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS verified_institution TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS institution_verified_at TIMESTAMPTZ DEFAULT NULL;

-- 1.2 Create public.institution_otps for temporary 6-digit verification code storage
CREATE TABLE IF NOT EXISTS public.institution_otps (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  institution_label TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- If table previously had otp_hash instead of otp_code, add otp_code column safely
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'institution_otps' AND column_name = 'otp_code'
  ) THEN
    ALTER TABLE public.institution_otps ADD COLUMN otp_code TEXT NOT NULL DEFAULT '';
  END IF;
END $$;

ALTER TABLE public.institution_otps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own institution otps" ON public.institution_otps;
CREATE POLICY "Users can manage their own institution otps"
  ON public.institution_otps
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------------------
-- PHASE 2: VERIFIED SPACE 10-SEC WALKTHROUGHS & IN-CHAT DEALBREAKERS
-- --------------------------------------------------------------------

-- 2.1 Add walkthrough columns to property listings
ALTER TABLE public.property_listings
  ADD COLUMN IF NOT EXISTS walkthrough_video_path TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS space_verified BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS space_verification_status TEXT NOT NULL DEFAULT 'unverified';

-- Ensure check constraint on space_verification_status exists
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

-- 2.2 Storage bucket for 10-sec live walkthroughs
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-walkthroughs', 'property-walkthroughs', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Authenticated users can upload property walkthroughs" ON storage.objects;
CREATE POLICY "Authenticated users can upload property walkthroughs"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-walkthroughs');

DROP POLICY IF EXISTS "Authenticated users can view property walkthroughs" ON storage.objects;
CREATE POLICY "Authenticated users can view property walkthroughs"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'property-walkthroughs');

-- 2.3 Table: public.lease_agreements (In-Chat Dealbreaker & Split Cards)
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

DROP POLICY IF EXISTS "Proposer can create lease agreements" ON public.lease_agreements;
CREATE POLICY "Proposer can create lease agreements"
  ON public.lease_agreements
  FOR INSERT
  TO authenticated
  WITH CHECK (proposer_id = auth.uid());

DROP POLICY IF EXISTS "Participants can update agreement status" ON public.lease_agreements;
CREATE POLICY "Participants can update agreement status"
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

-- --------------------------------------------------------------------
-- PHASE 3: DAY-1 DEPOSIT SHIELD & MONTHLY SPLIT LEDGER
-- --------------------------------------------------------------------

-- 3.1 Storage bucket for deposit condition snapshots
INSERT INTO storage.buckets (id, name, public)
VALUES ('deposit-snapshots', 'deposit-snapshots', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Authenticated users can upload deposit snapshots" ON storage.objects;
CREATE POLICY "Authenticated users can upload deposit snapshots"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'deposit-snapshots');

DROP POLICY IF EXISTS "Anyone can view deposit snapshots" ON storage.objects;
CREATE POLICY "Anyone can view deposit snapshots"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'deposit-snapshots');

-- 3.2 Table: public.deposit_snapshots (Move-in condition inspection timeline)
CREATE TABLE IF NOT EXISTS public.deposit_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  squad_id UUID NOT NULL REFERENCES public.squads(id) ON DELETE CASCADE,
  uploader_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  room_area TEXT NOT NULL,
  photo_url TEXT NOT NULL,
  condition_note TEXT,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_deposit_snapshots_squad_id ON public.deposit_snapshots(squad_id);

ALTER TABLE public.deposit_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Squad members can view deposit snapshots" ON public.deposit_snapshots;
CREATE POLICY "Squad members can view deposit snapshots"
  ON public.deposit_snapshots
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id = deposit_snapshots.squad_id
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Squad members can insert deposit snapshots" ON public.deposit_snapshots;
CREATE POLICY "Squad members can insert deposit snapshots"
  ON public.deposit_snapshots
  FOR INSERT
  TO authenticated
  WITH CHECK (
    uploader_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id = deposit_snapshots.squad_id
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Uploader can delete own deposit snapshots" ON public.deposit_snapshots;
CREATE POLICY "Uploader can delete own deposit snapshots"
  ON public.deposit_snapshots
  FOR DELETE
  TO authenticated
  USING (uploader_id = auth.uid());

-- 3.3 Table: public.living_ledgers (Shared monthly living expense ledger)
CREATE TABLE IF NOT EXISTS public.living_ledgers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  squad_id UUID NOT NULL REFERENCES public.squads(id) ON DELETE CASCADE,
  paid_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  amount INTEGER NOT NULL,
  split_ratio TEXT NOT NULL DEFAULT '50/50',
  settled BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_living_ledgers_squad_id ON public.living_ledgers(squad_id);
CREATE INDEX IF NOT EXISTS idx_living_ledgers_settled ON public.living_ledgers(settled);

ALTER TABLE public.living_ledgers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Squad members can view living ledgers" ON public.living_ledgers;
CREATE POLICY "Squad members can view living ledgers"
  ON public.living_ledgers
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id = living_ledgers.squad_id
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Squad members can insert living ledgers" ON public.living_ledgers;
CREATE POLICY "Squad members can insert living ledgers"
  ON public.living_ledgers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    paid_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id = living_ledgers.squad_id
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Squad members can update living ledgers settlement" ON public.living_ledgers;
CREATE POLICY "Squad members can update living ledgers settlement"
  ON public.living_ledgers
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id = living_ledgers.squad_id
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );
