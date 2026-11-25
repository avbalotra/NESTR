-- ====================================================================
-- NESTR — PHASE 3: LIVING OS DEPOSIT SHIELD & MONTHLY SPLIT LEDGER
-- Migration: 20261124_phase3_deposit_bucket.sql
-- Covers: deposit-snapshots storage bucket & RLS policies for active squads
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. SECURE STORAGE BUCKET: deposit-snapshots
-- --------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public)
VALUES ('deposit-snapshots', 'deposit-snapshots', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Allow authenticated members of a squad to upload deposit snapshots to deposit-snapshots/{squad_id}/*
DROP POLICY IF EXISTS "Squad members can upload deposit snapshots" ON storage.objects;
CREATE POLICY "Squad members can upload deposit snapshots"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'deposit-snapshots'
    AND EXISTS (
      SELECT 1 FROM public.squads s
      WHERE s.id::text = (storage.foldername(name))[1]
        AND (s.creator_id = auth.uid() OR s.partner_id = auth.uid())
    )
  );

-- Allow authenticated users and squad members to view deposit snapshots
DROP POLICY IF EXISTS "Anyone can view deposit snapshots" ON storage.objects;
CREATE POLICY "Anyone can view deposit snapshots"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'deposit-snapshots');

-- Allow uploaders to delete their own deposit snapshots
DROP POLICY IF EXISTS "Uploaders can delete own deposit snapshots" ON storage.objects;
CREATE POLICY "Uploaders can delete own deposit snapshots"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'deposit-snapshots'
    AND owner = auth.uid()
  );

-- --------------------------------------------------------------------
-- 2. TABLE: public.deposit_snapshots (Day-1 Move-in Condition Records)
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

-- --------------------------------------------------------------------
-- 3. TABLE: public.living_ledgers (Monthly Recurring Expense Ledger)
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
