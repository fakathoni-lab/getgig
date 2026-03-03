
-- 1. Reviews table
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  delivery_speed_score smallint CHECK (delivery_speed_score BETWEEN 1 AND 5),
  content_quality_score smallint CHECK (content_quality_score BETWEEN 1 AND 5),
  communication_score smallint CHECK (communication_score BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Users can insert reviews they authored" ON public.reviews FOR INSERT WITH CHECK (reviewer_id = get_profile_id_for_auth());
CREATE POLICY "Users can update own reviews" ON public.reviews FOR UPDATE USING (reviewer_id = get_profile_id_for_auth());

-- 2. Notifications table
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  related_entity_type text,
  related_entity_id uuid,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own notifications" ON public.notifications FOR SELECT USING (user_id = get_profile_id_for_auth());
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (user_id = get_profile_id_for_auth());

-- 3. Trust score history table
CREATE TABLE public.trust_score_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
  score_before numeric NOT NULL DEFAULT 0,
  score_after numeric NOT NULL DEFAULT 0,
  reason text,
  calculated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.trust_score_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Creators can view own trust history" ON public.trust_score_history FOR SELECT USING (
  creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = get_profile_id_for_auth())
);

-- 4. Indexes
CREATE INDEX idx_campaigns_status ON public.campaigns(status);
CREATE INDEX idx_campaigns_brand_id ON public.campaigns(brand_id);
CREATE INDEX idx_creator_profiles_trust_tier ON public.creator_profiles(trust_tier);
CREATE INDEX idx_creator_profiles_niche ON public.creator_profiles USING GIN(niche);
CREATE INDEX idx_payments_escrow_status ON public.payments(escrow_status);
CREATE INDEX idx_campaign_applications_status ON public.campaign_applications(status);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_reviews_campaign_id ON public.reviews(campaign_id);

-- 5. Updated_at triggers
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
