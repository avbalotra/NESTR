-- ====================================================================
-- NESTR — FULL-STACK BACKEND WIRING & SCHEMA AUDIT PATCH
-- Migration: 20261124_schema_audit_patch.sql
-- Covers: Zero-fail schema harmonization across Phases 1 through 6
-- Safe, Idempotent, and DPDP-Compliant
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. CONVERSATION PARTICIPANTS COMPATIBILITY VIEW
-- Bridges public.conversation_members to public.conversation_participants
-- --------------------------------------------------------------------

CREATE OR REPLACE VIEW public.conversation_participants AS
SELECT 
  id,
  conversation_id,
  profile_id AS user_id,
  last_read_at,
  created_at
FROM public.conversation_members;

-- --------------------------------------------------------------------
-- 2. PROFILES SCHEMA EXTENSIONS
-- --------------------------------------------------------------------

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS has_room BOOLEAN DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verified_institution TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS institution_verified_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'unverified';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_video_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- --------------------------------------------------------------------
-- 3. INSTITUTION OTPS SCHEMA HARMONIZATION (DPDP-COMPLIANT)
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

-- Idempotently ensure all column aliases exist on institution_otps
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS email TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS otp_code TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS otp_hash TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS organization_label TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS institution_label TEXT DEFAULT '';
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS attempts INTEGER DEFAULT 0;
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE public.institution_otps ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- --------------------------------------------------------------------
-- 4. PROPERTY LISTINGS EXTENSIONS (PHASES 1 & 2)
-- --------------------------------------------------------------------

ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS space_verified BOOLEAN DEFAULT false;
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS space_verification_status TEXT DEFAULT 'unverified';
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS walkthrough_video_path TEXT;
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS walkthrough_video_url TEXT;
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS has_room BOOLEAN DEFAULT false;
ALTER TABLE public.property_listings ADD COLUMN IF NOT EXISTS available_room_type TEXT;

-- --------------------------------------------------------------------
-- 5. LEASE AGREEMENTS RLS REINFORCEMENT
-- --------------------------------------------------------------------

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
-- 6. LEASE DOCUMENTS RLS REINFORCEMENT
-- --------------------------------------------------------------------

ALTER TABLE public.lease_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participants can view lease documents" ON public.lease_documents;
CREATE POLICY "Participants can view lease documents"
  ON public.lease_documents
  FOR SELECT
  TO authenticated
  USING (
    creator_id = auth.uid()
    OR (
      squad_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.squads s
        WHERE s.id = lease_documents.squad_id
          AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
      )
    )
    OR (
      agreement_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.lease_agreements a
        JOIN public.conversation_members cm ON cm.conversation_id = a.conversation_id
        WHERE a.id = lease_documents.agreement_id
          AND cm.profile_id = auth.uid()
      )
    )
    OR (
      agreement_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.lease_agreements a
        JOIN public.conversation_participants cp ON cp.conversation_id = a.conversation_id
        WHERE a.id = lease_documents.agreement_id
          AND cp.user_id = auth.uid()
      )
    )
  );

-- --------------------------------------------------------------------
-- 7. RE-GRANT PERMISSIONS ON RPC FUNCTIONS
-- --------------------------------------------------------------------

GRANT EXECUTE ON FUNCTION public.get_or_create_squad(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_active_urgency_pass(UUID) TO authenticated, anon;
