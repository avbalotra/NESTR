-- ====================================================================
-- NESTR 11.0 — Phase 5 Property Marketplace Migration
-- File: 20261121100000_phase5_property_marketplace.sql
-- 
-- Features:
-- 1. Property listings columns: available_from, house_rules
-- 2. Clean production guard: drop legacy is_demo columns if present
-- 3. Unique active viewing request constraint (no spam duplicate requests)
-- 4. Complete RLS policies for property_listings, viewing_requests, saved_properties
-- 5. Automated viewing request notification trigger for hosts & requesters
-- 6. 'property-images' Supabase Storage bucket and access policies
-- ====================================================================

-- 1. Property Listings Schema Adjustments
ALTER TABLE public.property_listings 
  ADD COLUMN IF NOT EXISTS available_from DATE DEFAULT CURRENT_DATE;

ALTER TABLE public.property_listings 
  ADD COLUMN IF NOT EXISTS house_rules TEXT[] DEFAULT '{}';

-- Remove any legacy demo flags if present (production only holds real listings)
ALTER TABLE public.property_listings 
  DROP COLUMN IF EXISTS is_demo;

ALTER TABLE public.viewing_requests 
  DROP COLUMN IF EXISTS is_demo;

-- 2. Unique Active Viewing Request Index (prevents spamming duplicate requests for same space)
CREATE UNIQUE INDEX IF NOT EXISTS unique_active_viewing_request
  ON public.viewing_requests (property_id, requester_id)
  WHERE status IN ('pending', 'confirmed');

-- 3. Row Level Security for property_listings
ALTER TABLE public.property_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone authenticated can view available property listings" ON public.property_listings;
CREATE POLICY "Anyone authenticated can view available property listings"
  ON public.property_listings FOR SELECT
  TO authenticated
  USING (is_available = TRUE OR auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can manage their own property listings" ON public.property_listings;
DROP POLICY IF EXISTS "Users can insert their own property listings" ON public.property_listings;
CREATE POLICY "Users can insert their own property listings"
  ON public.property_listings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can update their own property listings" ON public.property_listings;
CREATE POLICY "Users can update their own property listings"
  ON public.property_listings FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can delete their own property listings" ON public.property_listings;
CREATE POLICY "Users can delete their own property listings"
  ON public.property_listings FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- 4. Row Level Security for viewing_requests
ALTER TABLE public.viewing_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Parties involved can view viewing requests" ON public.viewing_requests;
CREATE POLICY "Parties involved can view viewing requests"
  ON public.viewing_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = host_id);

DROP POLICY IF EXISTS "Users can create viewing requests" ON public.viewing_requests;
CREATE POLICY "Users can create viewing requests"
  ON public.viewing_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requester_id);

DROP POLICY IF EXISTS "Parties involved can update viewing request status" ON public.viewing_requests;
CREATE POLICY "Parties involved can update viewing request status"
  ON public.viewing_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = host_id);

-- 5. Row Level Security for saved_properties
ALTER TABLE public.saved_properties ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their saved properties" ON public.saved_properties;
CREATE POLICY "Users can manage their saved properties"
  ON public.saved_properties FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 6. Trigger: Automated In-App Notifications for Viewing Requests
CREATE OR REPLACE FUNCTION public.handle_viewing_request_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_requester_name TEXT;
  v_host_name TEXT;
  v_property_title TEXT;
BEGIN
  -- Fetch property title and resident names
  SELECT title INTO v_property_title FROM public.property_listings WHERE id = NEW.property_id;
  SELECT name INTO v_requester_name FROM public.profiles WHERE id = NEW.requester_id;
  SELECT name INTO v_host_name FROM public.profiles WHERE id = NEW.host_id;

  IF TG_OP = 'INSERT' THEN
    -- Notify the host of new viewing request
    INSERT INTO public.notifications (user_id, title, body, type, link)
    VALUES (
      NEW.host_id,
      'New Viewing Request 🏡',
      COALESCE(v_requester_name, 'A resident') || ' requested to view ' || COALESCE(v_property_title, 'your living space') || ' on ' || to_char(NEW.proposed_date, 'Mon DD, YYYY') || '.',
      'viewing',
      '/explore'
    );
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    IF NEW.status = 'confirmed' THEN
      -- Notify requester that host confirmed visit
      INSERT INTO public.notifications (user_id, title, body, type, link)
      VALUES (
        NEW.requester_id,
        'Viewing Visit Confirmed! ✅',
        COALESCE(v_host_name, 'The resident host') || ' confirmed your visit for ' || COALESCE(v_property_title, 'the living space') || ' on ' || to_char(NEW.proposed_date, 'Mon DD, YYYY') || '.',
        'viewing',
        '/explore'
      );
    ELSIF NEW.status = 'declined' THEN
      -- Notify requester that host declined
      INSERT INTO public.notifications (user_id, title, body, type, link)
      VALUES (
        NEW.requester_id,
        'Viewing Request Declined',
        COALESCE(v_host_name, 'The resident host') || ' could not accommodate your viewing request for ' || COALESCE(v_property_title, 'the living space') || '.',
        'viewing',
        '/explore'
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_viewing_request_notify ON public.viewing_requests;
CREATE TRIGGER on_viewing_request_notify
  AFTER INSERT OR UPDATE ON public.viewing_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_viewing_request_notification();

-- 7. Supabase Storage Bucket: property-images
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Property Images Access" ON storage.objects;
CREATE POLICY "Public Property Images Access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'property-images');

DROP POLICY IF EXISTS "Authenticated users can upload property images" ON storage.objects;
CREATE POLICY "Authenticated users can upload property images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-images');

DROP POLICY IF EXISTS "Users can update their property images" ON storage.objects;
CREATE POLICY "Users can update their property images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'property-images' AND auth.uid() = owner);

DROP POLICY IF EXISTS "Users can delete their property images" ON storage.objects;
CREATE POLICY "Users can delete their property images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'property-images' AND auth.uid() = owner);
