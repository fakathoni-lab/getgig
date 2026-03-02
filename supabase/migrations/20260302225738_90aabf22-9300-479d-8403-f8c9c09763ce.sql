
-- 1. Create enums
CREATE TYPE public.app_role AS ENUM ('brand', 'creator');
CREATE TYPE public.campaign_status AS ENUM ('draft', 'active', 'paused', 'completed', 'cancelled');
CREATE TYPE public.application_status AS ENUM ('pending', 'accepted', 'rejected', 'withdrawn');

-- 2. Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  website TEXT,
  phone TEXT,
  location TEXT,
  -- Brand-specific
  company_name TEXT,
  industry TEXT,
  -- Creator-specific
  niche TEXT,
  follower_count INTEGER DEFAULT 0,
  instagram_url TEXT,
  tiktok_url TEXT,
  youtube_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 4. Create campaigns table
CREATE TABLE public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  budget NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'IDR',
  status campaign_status NOT NULL DEFAULT 'draft',
  is_public BOOLEAN DEFAULT false,
  requirements TEXT,
  deadline TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

-- 5. Create campaign_applications table
CREATE TABLE public.campaign_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE NOT NULL,
  creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status application_status NOT NULL DEFAULT 'pending',
  cover_letter TEXT,
  proposed_rate NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, creator_id)
);
ALTER TABLE public.campaign_applications ENABLE ROW LEVEL SECURITY;

-- 6. Security definer helper functions
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.get_profile_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.profiles WHERE user_id = _user_id LIMIT 1
$$;

-- 7. Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON public.campaigns
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON public.campaign_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 8. Auto-create profile on signup trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 9. RLS Policies

-- user_roles: users can read their own role
CREATE POLICY "Users can read own role"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- user_roles: insert own role (one-time during onboarding)
CREATE POLICY "Users can insert own role"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- profiles: all authenticated users can view profiles
CREATE POLICY "Authenticated users can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

-- profiles: users can update own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- campaigns: brands see own campaigns, everyone sees public
CREATE POLICY "View own or public campaigns"
  ON public.campaigns FOR SELECT
  TO authenticated
  USING (
    brand_id = public.get_profile_id(auth.uid())
    OR is_public = true
  );

-- campaigns: only brands can create
CREATE POLICY "Brands can create campaigns"
  ON public.campaigns FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'brand')
    AND brand_id = public.get_profile_id(auth.uid())
  );

-- campaigns: brands can update own
CREATE POLICY "Brands can update own campaigns"
  ON public.campaigns FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'brand')
    AND brand_id = public.get_profile_id(auth.uid())
  );

-- campaigns: brands can delete own
CREATE POLICY "Brands can delete own campaigns"
  ON public.campaigns FOR DELETE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'brand')
    AND brand_id = public.get_profile_id(auth.uid())
  );

-- campaign_applications: creators see own, brands see applications to their campaigns
CREATE POLICY "View own applications or applications to own campaigns"
  ON public.campaign_applications FOR SELECT
  TO authenticated
  USING (
    creator_id = public.get_profile_id(auth.uid())
    OR campaign_id IN (
      SELECT id FROM public.campaigns WHERE brand_id = public.get_profile_id(auth.uid())
    )
  );

-- campaign_applications: creators can apply
CREATE POLICY "Creators can apply to campaigns"
  ON public.campaign_applications FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'creator')
    AND creator_id = public.get_profile_id(auth.uid())
  );

-- campaign_applications: creators can update own (withdraw), brands can update (accept/reject)
CREATE POLICY "Update own applications or applications to own campaigns"
  ON public.campaign_applications FOR UPDATE
  TO authenticated
  USING (
    creator_id = public.get_profile_id(auth.uid())
    OR campaign_id IN (
      SELECT id FROM public.campaigns WHERE brand_id = public.get_profile_id(auth.uid())
    )
  );
