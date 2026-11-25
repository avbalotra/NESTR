-- ====================================================================
-- NESTR — PHASE 5: MONETIZATION & LEGAL LOCK-IN
-- Migration: 20261124_phase5_monetization.sql
-- Covers: ₹499 21-Day Urgency Pass & ₹1,199 Digital Maharashtra Leave & License Generator
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. TABLE: public.user_passes (21-Day Move-In Urgency Pass)
-- --------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.user_passes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL DEFAULT 'urgency_21d',
  amount_paid INTEGER NOT NULL DEFAULT 499,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '21 days'),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_passes_user_id ON public.user_passes(user_id);
CREATE INDEX IF NOT EXISTS idx_user_passes_status_expires ON public.user_passes(status, expires_at);

ALTER TABLE public.user_passes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own passes" ON public.user_passes;
CREATE POLICY "Users can view own passes"
  ON public.user_passes
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can insert own passes" ON public.user_passes;
CREATE POLICY "Users can insert own passes"
  ON public.user_passes
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own passes" ON public.user_passes;
CREATE POLICY "Users can update own passes"
  ON public.user_passes
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- Helper RPC: Check if target user has an active Urgency Pass (for priority ranking)
CREATE OR REPLACE FUNCTION public.has_active_urgency_pass(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_passes
    WHERE user_id = p_user_id
      AND status = 'active'
      AND expires_at > now()
  );
$$;

GRANT EXECUTE ON FUNCTION public.has_active_urgency_pass(UUID) TO authenticated, anon;

-- --------------------------------------------------------------------
-- 2. TABLE: public.lease_documents (Digital Maharashtra Leave & License)
-- --------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.lease_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agreement_id UUID REFERENCES public.lease_agreements(id) ON DELETE SET NULL,
  squad_id UUID REFERENCES public.squads(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_address TEXT NOT NULL,
  landlord_name TEXT,
  monthly_rent INTEGER NOT NULL,
  security_deposit INTEGER NOT NULL,
  lock_in_months INTEGER NOT NULL DEFAULT 6,
  notice_period_days INTEGER NOT NULL DEFAULT 30,
  payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid')),
  amount_paid INTEGER NOT NULL DEFAULT 1199,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lease_documents_squad ON public.lease_documents(squad_id);
CREATE INDEX IF NOT EXISTS idx_lease_documents_agreement ON public.lease_documents(agreement_id);
CREATE INDEX IF NOT EXISTS idx_lease_documents_creator ON public.lease_documents(creator_id);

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
        JOIN public.conversation_participants cp ON cp.conversation_id = a.conversation_id
        WHERE a.id = lease_documents.agreement_id
          AND cp.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Creators can insert lease documents" ON public.lease_documents;
CREATE POLICY "Creators can insert lease documents"
  ON public.lease_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (creator_id = auth.uid());

DROP POLICY IF EXISTS "Creators can update lease documents" ON public.lease_documents;
CREATE POLICY "Creators can update lease documents"
  ON public.lease_documents
  FOR UPDATE
  TO authenticated
  USING (creator_id = auth.uid());
