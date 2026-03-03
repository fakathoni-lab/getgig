
-- ============================================================
-- GIGGO SCHEMA RESTRUCTURE — Full destructive migration
-- ============================================================

-- PHASE 1: Create new enum types
CREATE TYPE public.campaign_type_enum AS ENUM ('ugc', 'review', 'unboxing', 'tutorial', 'awareness');
CREATE TYPE public.deliverable_status AS ENUM ('pending', 'submitted', 'approved', 'revision_requested', 'rejected');
CREATE TYPE public.escrow_status_enum AS ENUM ('pending', 'funded', 'held', 'released', 'refunded', 'disputed');
CREATE TYPE public.trust_tier AS ENUM ('bronze', 'silver', 'gold', 'diamond');

-- Add new values to campaign_status
ALTER TYPE public.campaign_status ADD VALUE IF NOT EXISTS 'open';
ALTER TYPE public.campaign_status ADD VALUE IF NOT EXISTS 'in_progress';

-- PHASE 2: Drop existing tables (FK-safe order)
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.campaign_applications CASCADE;
DROP TABLE IF EXISTS public.campaigns CASCADE;
DROP TABLE IF EXISTS public.creators CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.user_roles CASCADE;

-- PHASE 3: Recreate tables

-- 1. profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  avatar_url text,
  bio text,
  phone text,
  user_role public.app_role,
  is_verified boolean NOT NULL DEFAULT false,
  onboarding_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- 2. user_roles
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- 3. brand_profiles
CREATE TABLE public.brand_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name text,
  industry text,
  website text,
  logo_url text,
  monthly_budget_range text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- 4. creator_profiles
CREATE TABLE public.creator_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  niche text[] DEFAULT '{}',
  follower_count_ig integer NOT NULL DEFAULT 0,
  follower_count_tiktok integer NOT NULL DEFAULT 0,
  engagement_rate numeric NOT NULL DEFAULT 0,
  base_rate_per_post numeric NOT NULL DEFAULT 0,
  trust_score numeric NOT NULL DEFAULT 0,
  trust_tier public.trust_tier NOT NULL DEFAULT 'bronze',
  portfolio_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- 5. campaigns
CREATE TABLE public.campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid NOT NULL REFERENCES public.brand_profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  brief text,
  campaign_type public.campaign_type_enum,
  budget_total numeric DEFAULT 0,
  budget_per_creator numeric DEFAULT 0,
  required_deliverables jsonb DEFAULT '[]'::jsonb,
  deadline timestamptz,
  status public.campaign_status NOT NULL DEFAULT 'draft',
  required_niche text[] DEFAULT '{}',
  min_followers integer DEFAULT 0,
  min_trust_tier public.trust_tier,
  max_creators integer DEFAULT 1,
  currency text NOT NULL DEFAULT 'IDR',
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. campaign_applications
CREATE TABLE public.campaign_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
  status public.application_status NOT NULL DEFAULT 'pending',
  proposed_rate numeric,
  cover_note text,
  brand_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. deliverables (NEW)
CREATE TABLE public.deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.campaign_applications(id) ON DELETE CASCADE,
  title text,
  file_url text,
  submission_notes text,
  status public.deliverable_status NOT NULL DEFAULT 'pending',
  brand_feedback text,
  submitted_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. payments
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
  brand_id uuid NOT NULL REFERENCES public.brand_profiles(id) ON DELETE CASCADE,
  amount numeric NOT NULL DEFAULT 0,
  platform_fee numeric NOT NULL DEFAULT 0,
  creator_payout numeric NOT NULL DEFAULT 0,
  escrow_status public.escrow_status_enum NOT NULL DEFAULT 'pending',
  payment_method text,
  xendit_invoice_id text,
  funded_at timestamptz,
  released_at timestamptz,
  currency text NOT NULL DEFAULT 'IDR',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- PHASE 4: updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_brand_profiles_updated_at BEFORE UPDATE ON public.brand_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_creator_profiles_updated_at BEFORE UPDATE ON public.creator_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON public.campaigns FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_campaign_applications_updated_at BEFORE UPDATE ON public.campaign_applications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_deliverables_updated_at BEFORE UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PHASE 5: Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- profiles
CREATE POLICY "Anyone can view profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (user_id = auth.uid());

-- user_roles
CREATE POLICY "Users can insert own role" ON public.user_roles FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can read own role" ON public.user_roles FOR SELECT USING (user_id = auth.uid());

-- brand_profiles (use security definer function to avoid recursion)
CREATE OR REPLACE FUNCTION public.get_profile_id_for_auth()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.profiles WHERE user_id = auth.uid() LIMIT 1
$$;

CREATE POLICY "Anyone can view brand profiles" ON public.brand_profiles FOR SELECT USING (true);
CREATE POLICY "Brands can insert own profile" ON public.brand_profiles FOR INSERT WITH CHECK (user_id = get_profile_id_for_auth());
CREATE POLICY "Brands can update own profile" ON public.brand_profiles FOR UPDATE USING (user_id = get_profile_id_for_auth());

-- creator_profiles
CREATE POLICY "Anyone can view creator profiles" ON public.creator_profiles FOR SELECT USING (true);
CREATE POLICY "Creators can insert own profile" ON public.creator_profiles FOR INSERT WITH CHECK (user_id = get_profile_id_for_auth());
CREATE POLICY "Creators can update own profile" ON public.creator_profiles FOR UPDATE USING (user_id = get_profile_id_for_auth());

-- campaigns
CREATE POLICY "View own or public campaigns" ON public.campaigns FOR SELECT USING (
  is_public = true OR brand_id IN (SELECT id FROM public.brand_profiles WHERE user_id = get_profile_id_for_auth())
);
CREATE POLICY "Brands can create campaigns" ON public.campaigns FOR INSERT WITH CHECK (
  brand_id IN (SELECT id FROM public.brand_profiles WHERE user_id = get_profile_id_for_auth())
);
CREATE POLICY "Brands can update own campaigns" ON public.campaigns FOR UPDATE USING (
  brand_id IN (SELECT id FROM public.brand_profiles WHERE user_id = get_profile_id_for_auth())
);
CREATE POLICY "Brands can delete own campaigns" ON public.campaigns FOR DELETE USING (
  brand_id IN (SELECT id FROM public.brand_profiles WHERE user_id = get_profile_id_for_auth())
);

-- campaign_applications
CREATE POLICY "View own applications or applications to own campaigns" ON public.campaign_applications FOR SELECT USING (
  creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = get_profile_id_for_auth())
  OR campaign_id IN (SELECT c.id FROM public.campaigns c JOIN public.brand_profiles bp ON c.brand_id = bp.id WHERE bp.user_id = get_profile_id_for_auth())
);
CREATE POLICY "Creators can apply to campaigns" ON public.campaign_applications FOR INSERT WITH CHECK (
  creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = get_profile_id_for_auth())
);
CREATE POLICY "Update own applications or applications to own campaigns" ON public.campaign_applications FOR UPDATE USING (
  creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = get_profile_id_for_auth())
  OR campaign_id IN (SELECT c.id FROM public.campaigns c JOIN public.brand_profiles bp ON c.brand_id = bp.id WHERE bp.user_id = get_profile_id_for_auth())
);

-- deliverables
CREATE POLICY "View deliverables for own applications or own campaigns" ON public.deliverables FOR SELECT USING (
  application_id IN (
    SELECT ca.id FROM public.campaign_applications ca
    WHERE ca.creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = get_profile_id_for_auth())
    OR ca.campaign_id IN (SELECT c.id FROM public.campaigns c JOIN public.brand_profiles bp ON c.brand_id = bp.id WHERE bp.user_id = get_profile_id_for_auth())
  )
);
CREATE POLICY "Creators can submit deliverables" ON public.deliverables FOR INSERT WITH CHECK (
  application_id IN (
    SELECT ca.id FROM public.campaign_applications ca
    WHERE ca.creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = get_profile_id_for_auth())
  )
);
CREATE POLICY "Update deliverables for own applications or own campaigns" ON public.deliverables FOR UPDATE USING (
  application_id IN (
    SELECT ca.id FROM public.campaign_applications ca
    WHERE ca.creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = get_profile_id_for_auth())
    OR ca.campaign_id IN (SELECT c.id FROM public.campaigns c JOIN public.brand_profiles bp ON c.brand_id = bp.id WHERE bp.user_id = get_profile_id_for_auth())
  )
);

-- payments
CREATE POLICY "View payments for own campaigns or own creator profile" ON public.payments FOR SELECT USING (
  brand_id IN (SELECT id FROM public.brand_profiles WHERE user_id = get_profile_id_for_auth())
  OR creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = get_profile_id_for_auth())
);
CREATE POLICY "Brands can create payments" ON public.payments FOR INSERT WITH CHECK (
  brand_id IN (SELECT id FROM public.brand_profiles WHERE user_id = get_profile_id_for_auth())
);
CREATE POLICY "Brands can update own payments" ON public.payments FOR UPDATE USING (
  brand_id IN (SELECT id FROM public.brand_profiles WHERE user_id = get_profile_id_for_auth())
);

-- PHASE 6: Update handle_new_user trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$;

-- Recreate the trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update get_profile_id to match (no change needed, same schema)

-- PHASE 7: Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.campaigns;
ALTER PUBLICATION supabase_realtime ADD TABLE public.deliverables;
ALTER PUBLICATION supabase_realtime ADD TABLE public.payments;
