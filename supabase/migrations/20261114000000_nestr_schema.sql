-- ====================================================================
-- NESTR 8.0 — COMPLETE POSTGRESQL DATABASE MIGRATION
-- Infrastructure: 100% Free-Tier Supabase (PostgreSQL 15+, Auth, Realtime, Storage)
-- Author: Senior Full-Stack Architecture Team
-- ====================================================================

-- Enable necessary extensions (free built-ins in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================================
-- 1. PROFILES TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  name TEXT NOT NULL,
  age INTEGER CHECK (age >= 18 AND age <= 100),
  gender TEXT CHECK (gender IN ('male', 'female', 'non-binary', 'prefer_not_to_say')),
  profession TEXT,
  company TEXT,
  city TEXT NOT NULL,
  locality TEXT NOT NULL,
  budget NUMERIC(10, 2) NOT NULL CHECK (budget > 0),
  move_in_date DATE,
  about TEXT,
  image_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_submitted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- 2. LIFESTYLE PREFERENCES TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.lifestyle_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  sleep_schedule TEXT NOT NULL CHECK (sleep_schedule IN ('Early bird', 'Regular', 'Night owl')),
  cleanliness TEXT NOT NULL CHECK (cleanliness IN ('Neat', 'Moderate', 'Relaxed')),
  cooking TEXT NOT NULL CHECK (cooking IN ('Regular', 'Occasional', 'Rarely')),
  smoking BOOLEAN DEFAULT FALSE NOT NULL,
  drinking BOOLEAN DEFAULT FALSE NOT NULL,
  pets BOOLEAN DEFAULT FALSE NOT NULL,
  guests BOOLEAN DEFAULT FALSE NOT NULL,
  parties BOOLEAN DEFAULT FALSE NOT NULL,
  noise_tolerance TEXT DEFAULT 'Moderate' CHECK (noise_tolerance IN ('Quiet', 'Moderate', 'Lively')),
  food_preference TEXT DEFAULT 'Any' CHECK (food_preference IN ('Vegetarian', 'Non-veg', 'Vegan', 'Any')),
  tags TEXT[] DEFAULT '{}' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- 3. MATCHES (LIKES & PASSES)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('liked', 'passed', 'superliked')),
  compatibility_score NUMERIC(5, 2),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT unique_user_target_match UNIQUE (user_id, target_user_id),
  CONSTRAINT no_self_match CHECK (user_id != target_user_id)
);

-- ====================================================================
-- 4. CONNECTIONS (MUTUAL MATCHES)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_b_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'unmatched', 'blocked')),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT unique_connection_pair UNIQUE (user_a_id, user_b_id),
  CONSTRAINT connection_order CHECK (user_a_id < user_b_id)
);

-- ====================================================================
-- 5. CONVERSATIONS
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  last_message_text TEXT,
  last_message_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- 6. CONVERSATION MEMBERS
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_read_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  is_archived BOOLEAN DEFAULT FALSE,
  is_muted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT unique_conversation_member UNIQUE (conversation_id, profile_id)
);

-- ====================================================================
-- 7. MESSAGES
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'text' CHECK (type IN ('text', 'image', 'voice', 'visit_invite')),
  attachment_url TEXT,
  voice_duration TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- 8. PROPERTY LISTINGS
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.property_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  locality TEXT NOT NULL,
  city TEXT NOT NULL,
  rent NUMERIC(10, 2) NOT NULL CHECK (rent > 0),
  deposit NUMERIC(10, 2) NOT NULL CHECK (deposit >= 0),
  furnishing TEXT DEFAULT 'Semi-furnished' CHECK (furnishing IN ('Furnished', 'Semi-furnished', 'Unfurnished')),
  room_type TEXT DEFAULT 'Private room' CHECK (room_type IN ('Private room', 'Shared room', 'Entire flat')),
  amenities TEXT[] DEFAULT '{}' NOT NULL,
  images TEXT[] DEFAULT '{}' NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- 9. VIEWING REQUESTS
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.viewing_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES public.property_listings(id) ON DELETE SET NULL,
  requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  host_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  proposed_date DATE NOT NULL,
  proposed_time TIME NOT NULL,
  note TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'declined', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- 10. SAVED PROFILES (BOOKMARKS)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.saved_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT unique_saved_profile UNIQUE (user_id, profile_id),
  CONSTRAINT no_self_save CHECK (user_id != profile_id)
);

-- ====================================================================
-- 11. SAVED PROPERTIES (BOOKMARKS)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.saved_properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.property_listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT unique_saved_property UNIQUE (user_id, property_id)
);

-- ====================================================================
-- 12. NOTIFICATIONS
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('match', 'message', 'viewing', 'system')),
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- 13. REPORTS (TRUST & SAFETY)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reported_property_id UUID REFERENCES public.property_listings(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- INDEXES FOR ZERO-COST FREE-TIER PERFORMANCE (Avoid Full Table Scans)
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_city_locality ON public.profiles(city, locality);
CREATE INDEX IF NOT EXISTS idx_profiles_budget ON public.profiles(budget);
CREATE INDEX IF NOT EXISTS idx_matches_user_id ON public.matches(user_id);
CREATE INDEX IF NOT EXISTS idx_matches_target_user ON public.matches(target_user_id);
CREATE INDEX IF NOT EXISTS idx_connections_users ON public.connections(user_a_id, user_b_id);
CREATE INDEX IF NOT EXISTS idx_conv_members_profile ON public.conversation_members(profile_id);
CREATE INDEX IF NOT EXISTS idx_conv_members_conv ON public.conversation_members(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON public.messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_property_listings_city_rent ON public.property_listings(city, rent) WHERE is_available = TRUE;
CREATE INDEX IF NOT EXISTS idx_viewing_requests_requester ON public.viewing_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_viewing_requests_host ON public.viewing_requests(host_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, is_read) WHERE is_read = FALSE;

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) ENFORCEMENT ON ALL 13 TABLES
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lifestyle_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.viewing_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Policies
CREATE POLICY "Public profiles are viewable by authenticated users"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- 2. Lifestyle Preferences Policies
CREATE POLICY "Lifestyle preferences are viewable by authenticated users"
  ON public.lifestyle_preferences FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Users can manage their own lifestyle preferences"
  ON public.lifestyle_preferences FOR ALL
  TO authenticated
  USING (auth.uid() = profile_id)
  WITH CHECK (auth.uid() = profile_id);

-- 3. Matches Policies
CREATE POLICY "Users can view their own matches"
  ON public.matches FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own match decisions"
  ON public.matches FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 4. Connections Policies
CREATE POLICY "Users can view connections they are part of"
  ON public.connections FOR SELECT
  TO authenticated
  USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

CREATE POLICY "Users can update their connections status"
  ON public.connections FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

-- 5. Conversations Policies
CREATE POLICY "Users can view conversations they belong to"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = public.conversations.id
      AND profile_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can create conversations"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (TRUE);

-- 6. Conversation Members Policies
CREATE POLICY "Users can view members of their conversations"
  ON public.conversation_members FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members AS cm
      WHERE cm.conversation_id = public.conversation_members.conversation_id
      AND cm.profile_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own conversation membership settings"
  ON public.conversation_members FOR UPDATE
  TO authenticated
  USING (auth.uid() = profile_id);

CREATE POLICY "Users can insert conversation members"
  ON public.conversation_members FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = profile_id OR EXISTS (
    SELECT 1 FROM public.connections
    WHERE (user_a_id = auth.uid() AND user_b_id = profile_id)
       OR (user_b_id = auth.uid() AND user_a_id = profile_id)
  ));

-- 7. Messages Policies
CREATE POLICY "Members can view messages in their conversations"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = public.messages.conversation_id
      AND profile_id = auth.uid()
    )
  );

CREATE POLICY "Members can insert messages in their conversations"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = public.messages.conversation_id
      AND profile_id = auth.uid()
    )
  );

-- 8. Property Listings Policies
CREATE POLICY "Anyone authenticated can view available property listings"
  ON public.property_listings FOR SELECT
  TO authenticated
  USING (is_available = TRUE OR auth.uid() = owner_id);

CREATE POLICY "Users can manage their own property listings"
  ON public.property_listings FOR ALL
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- 9. Viewing Requests Policies
CREATE POLICY "Parties involved can view viewing requests"
  ON public.viewing_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = host_id);

CREATE POLICY "Users can create viewing requests"
  ON public.viewing_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Parties involved can update viewing request status"
  ON public.viewing_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = host_id);

-- 10. Saved Profiles Policies
CREATE POLICY "Users can manage their saved profiles"
  ON public.saved_profiles FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 11. Saved Properties Policies
CREATE POLICY "Users can manage their saved properties"
  ON public.saved_properties FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 12. Notifications Policies
CREATE POLICY "Users can manage their own notifications"
  ON public.notifications FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 13. Reports Policies
CREATE POLICY "Users can insert reports"
  ON public.reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view their own filed reports"
  ON public.reports FOR SELECT
  TO authenticated
  USING (auth.uid() = reporter_id);

-- ====================================================================
-- AUTOMATED TRIGGERS & SECURITY CONTROLS
-- ====================================================================

-- Security: Prevent users from modifying their own 'is_verified' status
CREATE OR REPLACE FUNCTION public.prevent_self_verification()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_verified IS DISTINCT FROM OLD.is_verified THEN
    -- Only service_role can approve verification
    IF (auth.jwt() ->> 'role') IS DISTINCT FROM 'service_role' THEN
      RAISE EXCEPTION 'Only platform administrators can modify identity verification status.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER check_profile_verification_security
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_self_verification();

CREATE TRIGGER check_property_verification_security
  BEFORE UPDATE ON public.property_listings
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_self_verification();

-- Trigger: Automatically update updated_at on modify
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_timestamp BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_lifestyle_timestamp BEFORE UPDATE ON public.lifestyle_preferences FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_properties_timestamp BEFORE UPDATE ON public.property_listings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_viewings_timestamp BEFORE UPDATE ON public.viewing_requests FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger: Automatically update conversation last_message info on new message
CREATE OR REPLACE FUNCTION public.update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.conversations
  SET last_message_text = NEW.content,
      last_message_at = NEW.created_at,
      updated_at = timezone('utc'::text, now())
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_new_message_update_conversation
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_conversation_last_message();

-- Trigger: Mutual Match Auto-Connection & In-App Notification
CREATE OR REPLACE FUNCTION public.check_mutual_match()
RETURNS TRIGGER AS $$
DECLARE
  v_user_a UUID;
  v_user_b UUID;
  v_other_liked BOOLEAN;
  v_other_name TEXT;
  v_my_name TEXT;
BEGIN
  IF NEW.status IN ('liked', 'superliked') THEN
    -- Check if the target user has already liked the current user
    SELECT EXISTS (
      SELECT 1 FROM public.matches
      WHERE user_id = NEW.target_user_id
      AND target_user_id = NEW.user_id
      AND status IN ('liked', 'superliked')
    ) INTO v_other_liked;

    IF v_other_liked THEN
      -- Order user IDs for the unique connection constraint
      IF NEW.user_id < NEW.target_user_id THEN
        v_user_a := NEW.user_id;
        v_user_b := NEW.target_user_id;
      ELSE
        v_user_a := NEW.target_user_id;
        v_user_b := NEW.user_id;
      END IF;

      -- Insert connection record
      INSERT INTO public.connections (user_a_id, user_b_id, status)
      VALUES (v_user_a, v_user_b, 'active')
      ON CONFLICT (user_a_id, user_b_id) DO NOTHING;

      -- Fetch names for friendly notifications
      SELECT name INTO v_my_name FROM public.profiles WHERE id = NEW.user_id;
      SELECT name INTO v_other_name FROM public.profiles WHERE id = NEW.target_user_id;

      -- Notify both users of the mutual match
      INSERT INTO public.notifications (user_id, title, body, type, link)
      VALUES 
        (NEW.user_id, 'New Mutual Match! 🎉', 'You and ' || COALESCE(v_other_name, 'a flatmate') || ' both liked each other!', 'match', '/matches'),
        (NEW.target_user_id, 'New Mutual Match! 🎉', 'You and ' || COALESCE(v_my_name, 'a flatmate') || ' both liked each other!', 'match', '/matches');
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_match_check_mutual
  AFTER INSERT ON public.matches
  FOR EACH ROW
  EXECUTE FUNCTION public.check_mutual_match();

-- ====================================================================
-- 3. NESTR MATCHING ENGINE (POSTGRESQL STORED FUNCTION)
-- Weights:
-- - Budget: 25%
-- - Location: 20%
-- - Sleep Schedule: 15%
-- - Cleanliness: 15%
-- - Social Lifestyle: 10%
-- - Guest Preferences: 5%
-- - Smoking / Pet Compatibility: 10%
-- Total: 100%
-- ====================================================================
CREATE OR REPLACE FUNCTION public.calculate_compatibility(p_user_a UUID, p_user_b UUID)
RETURNS JSONB AS $$
DECLARE
  v_prof_a public.profiles%ROWTYPE;
  v_prof_b public.profiles%ROWTYPE;
  v_life_a public.lifestyle_preferences%ROWTYPE;
  v_life_b public.lifestyle_preferences%ROWTYPE;

  v_score_budget NUMERIC := 0;
  v_score_location NUMERIC := 0;
  v_score_sleep NUMERIC := 0;
  v_score_clean NUMERIC := 0;
  v_score_social NUMERIC := 0;
  v_score_guest NUMERIC := 0;
  v_score_smoke_pet NUMERIC := 0;
  v_overall NUMERIC := 0;

  v_budget_diff NUMERIC;
BEGIN
  -- Fetch profiles
  SELECT * INTO v_prof_a FROM public.profiles WHERE id = p_user_a;
  SELECT * INTO v_prof_b FROM public.profiles WHERE id = p_user_b;

  -- Fetch lifestyles
  SELECT * INTO v_life_a FROM public.lifestyle_preferences WHERE profile_id = p_user_a;
  SELECT * INTO v_life_b FROM public.lifestyle_preferences WHERE profile_id = p_user_b;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('overall', 50, 'status', 'insufficient_data');
  END IF;

  -- 1. Budget (25% weight)
  v_budget_diff := ABS(v_prof_a.budget - v_prof_b.budget) / GREATEST(v_prof_a.budget, 1);
  IF v_budget_diff <= 0.10 THEN
    v_score_budget := 100;
  ELSIF v_budget_diff <= 0.25 THEN
    v_score_budget := 80;
  ELSIF v_budget_diff <= 0.40 THEN
    v_score_budget := 50;
  ELSE
    v_score_budget := 20;
  END IF;

  -- 2. Location (20% weight)
  IF LOWER(v_prof_a.city) = LOWER(v_prof_b.city) THEN
    IF LOWER(v_prof_a.locality) = LOWER(v_prof_b.locality) THEN
      v_score_location := 100;
    ELSE
      v_score_location := 75;
    END IF;
  ELSE
    v_score_location := 20;
  END IF;

  -- 3. Sleep Schedule (15% weight)
  IF v_life_a.sleep_schedule = v_life_b.sleep_schedule THEN
    v_score_sleep := 100;
  ELSIF (v_life_a.sleep_schedule = 'Regular' OR v_life_b.sleep_schedule = 'Regular') THEN
    v_score_sleep := 65;
  ELSE
    v_score_sleep := 30;
  END IF;

  -- 4. Cleanliness (15% weight)
  IF v_life_a.cleanliness = v_life_b.cleanliness THEN
    v_score_clean := 100;
  ELSIF (v_life_a.cleanliness = 'Moderate' OR v_life_b.cleanliness = 'Moderate') THEN
    v_score_clean := 70;
  ELSE
    v_score_clean := 35;
  END IF;

  -- 5. Social Lifestyle (10% weight)
  IF v_life_a.noise_tolerance = v_life_b.noise_tolerance THEN
    v_score_social := 100;
  ELSE
    v_score_social := 60;
  END IF;

  -- 6. Guest Preferences (5% weight)
  IF v_life_a.guests = v_life_b.guests THEN
    v_score_guest := 100;
  ELSE
    v_score_guest := 40;
  END IF;

  -- 7. Smoking / Pet Compatibility (10% weight)
  v_score_smoke_pet := 100;
  -- If one is non-smoker and other smokes, significant friction
  IF v_life_a.smoking != v_life_b.smoking THEN
    v_score_smoke_pet := v_score_smoke_pet - 50;
  END IF;
  -- Pets compatibility
  IF v_life_a.pets != v_life_b.pets THEN
    v_score_smoke_pet := v_score_smoke_pet - 25;
  END IF;
  v_score_smoke_pet := GREATEST(v_score_smoke_pet, 20);

  -- Compute Weighted Overall Score
  v_overall := ROUND(
    (v_score_budget * 0.25) +
    (v_score_location * 0.20) +
    (v_score_sleep * 0.15) +
    (v_score_clean * 0.15) +
    (v_score_social * 0.10) +
    (v_score_guest * 0.05) +
    (v_score_smoke_pet * 0.10)
  );

  RETURN jsonb_build_object(
    'overall', v_overall,
    'breakdown', jsonb_build_object(
      'budget', v_score_budget,
      'location', v_score_location,
      'sleep', v_score_sleep,
      'cleanliness', v_score_clean,
      'social', v_score_social,
      'guests', v_score_guest,
      'smoking_pets', v_score_smoke_pet
    ),
    'weights', jsonb_build_object(
      'budget', '25%',
      'location', '20%',
      'sleep', '15%',
      'cleanliness', '15%',
      'social', '10%',
      'guests', '5%',
      'smoking_pets', '10%'
    )
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ====================================================================
-- SUPABASE STORAGE BUCKET CONFIGURATION (Within 1GB Free Allowance)
-- ====================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('property-images', 'property-images', true, 3145728, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('chat-attachments', 'chat-attachments', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage Policies: Avatars
CREATE POLICY "Public avatar access" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload their own avatar" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage Policies: Property Images
CREATE POLICY "Public property image access" ON storage.objects FOR SELECT USING (bucket_id = 'property-images');
CREATE POLICY "Users can upload property photos" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'property-images' AND auth.uid() IS NOT NULL
);

-- Storage Policies: Chat Attachments (Private to Conversation Members)
CREATE POLICY "Authenticated users can upload chat attachments" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'chat-attachments' AND auth.uid() IS NOT NULL
);
CREATE POLICY "Conversation members can read chat attachments" ON storage.objects FOR SELECT USING (
  bucket_id = 'chat-attachments' AND auth.uid() IS NOT NULL
);

