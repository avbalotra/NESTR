-- ====================================================================
-- NESTR — SQUAD UP CO-APPLICANT PAIRING SUBSYSTEM
-- Migration: 20261123_squad_up.sql
-- ====================================================================

-- 1. CREATE SQUADS TABLE
CREATE TABLE IF NOT EXISTS public.squads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'dissolved')),
  target_locality TEXT,
  combined_budget INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT check_different_users CHECK (creator_id <> partner_id)
);

-- Unique index preventing duplicate pending/active squads between the same pair
CREATE UNIQUE INDEX IF NOT EXISTS idx_squads_active_pair
  ON public.squads (LEAST(creator_id, partner_id), GREATEST(creator_id, partner_id))
  WHERE status IN ('pending', 'active');

CREATE INDEX IF NOT EXISTS idx_squads_creator_id ON public.squads(creator_id);
CREATE INDEX IF NOT EXISTS idx_squads_partner_id ON public.squads(partner_id);
CREATE INDEX IF NOT EXISTS idx_squads_status ON public.squads(status);

-- 2. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.squads ENABLE ROW LEVEL SECURITY;

-- Policy: Select squad if user is creator or partner
CREATE POLICY "Users can view squads they participate in"
  ON public.squads
  FOR SELECT
  TO authenticated
  USING (auth.uid() = creator_id OR auth.uid() = partner_id);

-- Policy: Insert squad if user is creator
CREATE POLICY "Users can create squad invites"
  ON public.squads
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creator_id);

-- Policy: Update squad if user is creator or partner
CREATE POLICY "Members can update their squad"
  ON public.squads
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = creator_id OR auth.uid() = partner_id)
  WITH CHECK (auth.uid() = creator_id OR auth.uid() = partner_id);

-- Policy: Delete/Dissolve squad
CREATE POLICY "Members can delete their squad"
  ON public.squads
  FOR DELETE
  TO authenticated
  USING (auth.uid() = creator_id OR auth.uid() = partner_id);

-- 3. RPC: GET OR CREATE SQUAD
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

  -- 1. Check if an active connection exists between the two residents
  IF NOT EXISTS (
    SELECT 1 FROM public.connections
    WHERE status = 'active'
      AND ((user_a_id = v_current_user AND user_b_id = p_partner_id)
        OR (user_a_id = p_partner_id AND user_b_id = v_current_user))
  ) THEN
    RAISE EXCEPTION 'An active mutual connection is required to form a co-applicant squad.';
  END IF;

  -- 2. Return existing active or pending squad if one exists between this pair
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

  -- 3. Calculate combined budget from both profiles
  SELECT COALESCE(budget, 20000), name INTO v_creator_budget, v_creator_name
  FROM public.profiles WHERE id = v_current_user;

  SELECT COALESCE(budget, 20000) INTO v_partner_budget
  FROM public.profiles WHERE id = p_partner_id;

  v_combined := COALESCE(v_creator_budget, 20000) + COALESCE(v_partner_budget, 20000);

  IF v_locality IS NULL THEN
    SELECT locality INTO v_locality FROM public.profiles WHERE id = v_current_user;
  END IF;

  -- 4. Insert new squad
  INSERT INTO public.squads (
    creator_id,
    partner_id,
    status,
    target_locality,
    combined_budget,
    created_at,
    updated_at
  )
  VALUES (
    v_current_user,
    p_partner_id,
    'pending',
    COALESCE(v_locality, 'Baner'),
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
    is_read,
    created_at
  )
  VALUES (
    p_partner_id,
    'match',
    'New Co-Applicant Squad Invite!',
    COALESCE(v_creator_name, 'A verified resident') || ' invited you to squad up and merge budgets (₹' || v_combined || '/mo) in ' || COALESCE(v_locality, 'Pune') || '.',
    '/messages/' || v_current_user,
    false,
    now()
  );

  RETURN NEXT v_new_squad;
  RETURN;
END;
$$;
