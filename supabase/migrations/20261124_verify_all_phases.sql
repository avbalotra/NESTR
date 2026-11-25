-- ====================================================================
-- NESTR — UNIFIED ALL-PHASES VERIFICATION MIGRATION
-- Migration: 20261124_verify_all_phases.sql
-- Covers: Phases 1, 2, 3 & 4 (Liquidity & Trust, Anti-Broker Deal Closing, Living OS, End-to-End Bridge)
-- Safe, Idempotent, and DPDP-Compliant
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. SECURE STORAGE BUCKETS
-- --------------------------------------------------------------------

-- Profile Photos Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-photos', 'profile-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Verification Videos Bucket (Zero-ID Liveness Shield)
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-videos', 'verification-videos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Property Photos Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-photos', 'property-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Property Walkthroughs Bucket (Phase 2 Anti-Broker 10-Second Live Walkthroughs)
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-walkthroughs', 'property-walkthroughs', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Deposit Snapshots Bucket (Phase 3 Day-1 Deposit Condition Shield)
INSERT INTO storage.buckets (id, name, public)
VALUES ('deposit-snapshots', 'deposit-snapshots', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- --------------------------------------------------------------------
-- 1B. STORAGE BUCKET RLS POLICIES
-- --------------------------------------------------------------------

-- Property Walkthroughs Policies
DROP POLICY IF EXISTS "Authenticated users can upload walkthroughs" ON storage.objects;
CREATE POLICY "Authenticated users can upload walkthroughs"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'property-walkthroughs');

DROP POLICY IF EXISTS "Public can view property walkthroughs" ON storage.objects;
CREATE POLICY "Public can view property walkthroughs"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'property-walkthroughs');

DROP POLICY IF EXISTS "Uploaders can delete own property walkthroughs" ON storage.objects;
CREATE POLICY "Uploaders can delete own property walkthroughs"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'property-walkthroughs' AND owner = auth.uid());

-- Deposit Snapshots Policies
DROP POLICY IF EXISTS "Squad members can upload deposit snapshots" ON storage.objects;
CREATE POLICY "Squad members can upload deposit snapshots"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'deposit-snapshots'
    AND EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id::text = (storage.foldername(name))[1]
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Anyone can view deposit snapshots" ON storage.objects;
CREATE POLICY "Anyone can view deposit snapshots"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'deposit-snapshots');

DROP POLICY IF EXISTS "Uploaders can delete own deposit snapshots" ON storage.objects;
CREATE POLICY "Uploaders can delete own deposit snapshots"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'deposit-snapshots' AND owner = auth.uid());

-- --------------------------------------------------------------------
-- 2. SCHEMA COLUMN EXTENSIONS (IDEMPOTENT)
-- --------------------------------------------------------------------

-- Conversation Participants View (Bridges public.conversation_members)
CREATE OR REPLACE VIEW public.conversation_participants AS
SELECT 
  id,
  conversation_id,
  profile_id AS user_id,
  last_read_at,
  created_at
FROM public.conversation_members;

-- Profiles: Institutional trust badges & liveness
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS has_room BOOLEAN DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verified_institution TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS institution_verified_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'unverified';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_video_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- Property Listings: Verified space walkthroughs & have-a-room liquidity
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS space_verified BOOLEAN DEFAULT false;
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS walkthrough_video_url TEXT;
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS walkthrough_video_path TEXT;
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS space_verification_status TEXT DEFAULT 'unverified';
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS has_room BOOLEAN DEFAULT false;
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS available_room_type TEXT;

-- --------------------------------------------------------------------
-- 3. PHASE 1 TABLE: public.institution_otps (Trust Verification OTPs)
-- --------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.institution_otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  email TEXT DEFAULT '',
  otp_code TEXT DEFAULT '',
  otp_hash TEXT DEFAULT '',
  organization_label TEXT DEFAULT '',
  institution_label TEXT DEFAULT '',
  attempts INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS email TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS otp_code TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS otp_hash TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS organization_label TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS institution_label TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS attempts INTEGER DEFAULT 0;
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_institution_otps_user ON public.institution_otps(user_id);
CREATE INDEX IF NOT EXISTS idx_institution_otps_expires ON public.institution_otps(expires_at);
ALTER TABLE public.institution_otps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own OTPs" ON public.institution_otps;
CREATE POLICY "Users can manage own OTPs"
  ON public.institution_otps FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- --------------------------------------------------------------------
-- 4. PHASE 2 TABLE: public.lease_agreements (In-Chat Dealbreaker & Split Cards)
-- --------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.lease_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  proposer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  monthly_rent_share INTEGER NOT NULL,
  deposit_share INTEGER NOT NULL,
  utility_split TEXT NOT NULL DEFAULT '50/50 Equal',
  guest_policy TEXT NOT NULL DEFAULT 'Prior Notice Required',
  lock_in_months INTEGER NOT NULL DEFAULT 6,
  move_in_date DATE,
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lease_agreements_conversation ON public.lease_agreements(conversation_id);
CREATE INDEX IF NOT EXISTS idx_lease_agreements_status ON public.lease_agreements(status);
ALTER TABLE public.lease_agreements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Conversation participants can view agreements" ON public.lease_agreements;
CREATE POLICY "Conversation participants can view agreements"
  ON public.lease_agreements FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = lease_agreements.conversation_id
        AND cm.profile_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = lease_agreements.conversation_id
        AND cp.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Participants can propose agreements" ON public.lease_agreements;
CREATE POLICY "Participants can propose agreements"
  ON public.lease_agreements FOR INSERT TO authenticated
  WITH CHECK (
    proposer_id = auth.uid()
    AND (
      EXISTS (
        SELECT 1 FROM public.conversation_members cm
        WHERE cm.conversation_id = lease_agreements.conversation_id
          AND cm.profile_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM public.conversation_participants cp
        WHERE cp.conversation_id = lease_agreements.conversation_id
          AND cp.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Participants can update agreement status" ON public.lease_agreements;
CREATE POLICY "Participants can update agreement status"
  ON public.lease_agreements FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = lease_agreements.conversation_id
        AND cm.profile_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = lease_agreements.conversation_id
        AND cp.user_id = auth.uid()
    )
  );

-- --------------------------------------------------------------------
-- 5. SQUADS TABLE: public.squads (Co-Applicant Pairings)
-- --------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.squads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'dissolved')),
  target_locality TEXT NOT NULL DEFAULT 'Baner',
  combined_budget INTEGER NOT NULL DEFAULT 40000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT squads_distinct_members CHECK (creator_id <> partner_id)
);

CREATE INDEX IF NOT EXISTS idx_squads_creator ON public.squads(creator_id);
CREATE INDEX IF NOT EXISTS idx_squads_partner ON public.squads(partner_id);
CREATE INDEX IF NOT EXISTS idx_squads_status ON public.squads(status);
ALTER TABLE public.squads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Squad members can view squad" ON public.squads;
CREATE POLICY "Squad members can view squad"
  ON public.squads FOR SELECT TO authenticated
  USING (creator_id = auth.uid() OR partner_id = auth.uid());

DROP POLICY IF EXISTS "Users can insert squad invitations" ON public.squads;
CREATE POLICY "Users can insert squad invitations"
  ON public.squads FOR INSERT TO authenticated
  WITH CHECK (creator_id = auth.uid());

DROP POLICY IF EXISTS "Members can update squad status" ON public.squads;
CREATE POLICY "Members can update squad status"
  ON public.squads FOR UPDATE TO authenticated
  USING (creator_id = auth.uid() OR partner_id = auth.uid());

-- --------------------------------------------------------------------
-- 6. PHASE 3 TABLE: public.deposit_snapshots (Day-1 Move-in Condition Records)
-- --------------------------------------------------------------------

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
CREATE INDEX IF NOT EXISTS idx_deposit_snapshots_captured_at ON public.deposit_snapshots(captured_at DESC);
ALTER TABLE public.deposit_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Squad members can view deposit snapshots" ON public.deposit_snapshots;
CREATE POLICY "Squad members can view deposit snapshots"
  ON public.deposit_snapshots FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id = deposit_snapshots.squad_id
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Squad members can insert deposit snapshots" ON public.deposit_snapshots;
CREATE POLICY "Squad members can insert deposit snapshots"
  ON public.deposit_snapshots FOR INSERT TO authenticated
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
  ON public.deposit_snapshots FOR DELETE TO authenticated
  USING (uploader_id = auth.uid());

-- --------------------------------------------------------------------
-- 7. PHASE 3 TABLE: public.living_ledgers (Monthly Recurring Shared Expenses)
-- --------------------------------------------------------------------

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
CREATE INDEX IF NOT EXISTS idx_living_ledgers_created_at ON public.living_ledgers(created_at DESC);
ALTER TABLE public.living_ledgers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Squad members can view living ledgers" ON public.living_ledgers;
CREATE POLICY "Squad members can view living ledgers"
  ON public.living_ledgers FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id = living_ledgers.squad_id
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Squad members can insert living ledgers" ON public.living_ledgers;
CREATE POLICY "Squad members can insert living ledgers"
  ON public.living_ledgers FOR INSERT TO authenticated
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
  ON public.living_ledgers FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id = living_ledgers.squad_id
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

-- --------------------------------------------------------------------
-- 8. CORE RPC: get_or_create_squad
-- --------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_or_create_squad(
  p_partner_id UUID,
  p_target_locality TEXT DEFAULT NULL
)
RETURNS SETOF public.squads
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_current_user UUID := auth.uid();
  v_creator_budget INTEGER;
  v_partner_budget INTEGER;
  v_combined INTEGER;
  v_locality TEXT := p_target_locality;
  v_existing public.squads%ROWTYPE;
  v_new_squad public.squads%ROWTYPE;
  v_creator_name TEXT;
BEGIN
  IF v_current_user IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  IF v_current_user = p_partner_id THEN
    RAISE EXCEPTION 'Cannot form a squad with yourself.';
  END IF;

  -- 1. Check if active mutual connection exists
  IF NOT EXISTS (
    SELECT 1 FROM public.connections
    WHERE status = 'active'
      AND ((user_a_id = v_current_user AND user_b_id = p_partner_id)
        OR (user_a_id = p_partner_id AND user_b_id = v_current_user))
  ) THEN
    RAISE EXCEPTION 'An active mutual connection is required to form a co-applicant squad.';
  END IF;

  -- 2. Return existing active or pending squad if one exists
  SELECT * INTO v_existing
  FROM public.squads
  WHERE status IN ('pending', 'active')
    AND ((creator_id = v_current_user AND partner_id = p_partner_id)
      OR (creator_id = p_partner_id AND partner_id = v_current_user))
  LIMIT 1;

  IF FOUND THEN
    RETURN NEXT v_existing;
    RETURN;
  END IF;

  -- 3. Fetch budgets to calculate combined budget
  SELECT budget, locality, name INTO v_creator_budget, v_locality, v_creator_name
  FROM public.profiles WHERE id = v_current_user;

  SELECT budget INTO v_partner_budget
  FROM public.profiles WHERE id = p_partner_id;

  v_creator_budget := COALESCE(v_creator_budget, 20000);
  v_partner_budget := COALESCE(v_partner_budget, 20000);
  v_combined := v_creator_budget + v_partner_budget;

  IF p_target_locality IS NOT NULL AND trim(p_target_locality) <> '' THEN
    v_locality := p_target_locality;
  ELSE
    v_locality := COALESCE(v_locality, 'Baner');
  END IF;

  -- 4. Create new pending squad
  INSERT INTO public.squads (
    creator_id,
    partner_id,
    status,
    target_locality,
    combined_budget,
    created_at,
    updated_at
  ) VALUES (
    v_current_user,
    p_partner_id,
    'pending',
    v_locality,
    v_combined,
    now(),
    now()
  )
  RETURNING * INTO v_new_squad;

  -- 5. Send notification to partner
  INSERT INTO public.notifications (
    user_id,
    type,
    title,
    body,
    link,
    is_read
  ) VALUES (
    p_partner_id,
    'match',
    'New Co-Applicant Squad Invite!',
    COALESCE(v_creator_name, 'Your mutual match') || ' invited you to squad up and merge budgets (₹' || to_char(v_combined, 'FM99,99,999') || '/mo) in ' || v_locality || '.',
    '/messages/' || v_current_user::text,
    false
  );

  RETURN NEXT v_new_squad;
  RETURN;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_or_create_squad(UUID, TEXT) TO authenticated;
