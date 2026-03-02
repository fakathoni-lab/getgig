
-- Create creators table for creator-specific data
CREATE TABLE public.creators (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  niche TEXT,
  platform TEXT DEFAULT 'instagram',
  follower_count INTEGER DEFAULT 0,
  trust_score NUMERIC(3,1) DEFAULT 0.0,
  tier TEXT DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'diamond')),
  completed_gigs INTEGER DEFAULT 0,
  hourly_rate NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(profile_id)
);

-- Create payments table for escrow tracking
CREATE TABLE public.payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  application_id UUID NOT NULL REFERENCES public.campaign_applications(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'IDR',
  escrow_status TEXT NOT NULL DEFAULT 'pending' CHECK (escrow_status IN ('pending', 'funded', 'released', 'disputed')),
  funded_at TIMESTAMP WITH TIME ZONE,
  released_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Creators RLS: anyone authenticated can view creators, only own creator profile can be updated
CREATE POLICY "Anyone can view creators" ON public.creators FOR SELECT USING (true);
CREATE POLICY "Users can update own creator profile" ON public.creators FOR UPDATE USING (profile_id = get_profile_id(auth.uid()));
CREATE POLICY "Users can insert own creator profile" ON public.creators FOR INSERT WITH CHECK (profile_id = get_profile_id(auth.uid()));

-- Payments RLS: view if you're the brand or creator involved
CREATE POLICY "View payments for own campaigns or applications" ON public.payments FOR SELECT USING (
  campaign_id IN (SELECT id FROM campaigns WHERE brand_id = get_profile_id(auth.uid()))
  OR application_id IN (SELECT id FROM campaign_applications WHERE creator_id = get_profile_id(auth.uid()))
);

CREATE POLICY "Brands can create payments for own campaigns" ON public.payments FOR INSERT WITH CHECK (
  has_role(auth.uid(), 'brand') AND campaign_id IN (SELECT id FROM campaigns WHERE brand_id = get_profile_id(auth.uid()))
);

CREATE POLICY "Brands can update payments for own campaigns" ON public.payments FOR UPDATE USING (
  has_role(auth.uid(), 'brand') AND campaign_id IN (SELECT id FROM campaigns WHERE brand_id = get_profile_id(auth.uid()))
);

-- Indexes
CREATE INDEX idx_creators_niche ON public.creators(niche);
CREATE INDEX idx_creators_tier ON public.creators(tier);
CREATE INDEX idx_creators_trust_score ON public.creators(trust_score);
CREATE INDEX idx_payments_escrow_status ON public.payments(escrow_status);
CREATE INDEX idx_payments_campaign_id ON public.payments(campaign_id);

-- Triggers for updated_at
CREATE TRIGGER update_creators_updated_at BEFORE UPDATE ON public.creators FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
