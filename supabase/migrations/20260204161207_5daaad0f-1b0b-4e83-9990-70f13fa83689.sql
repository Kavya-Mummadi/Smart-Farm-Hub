-- Create farmer_profiles table
CREATE TABLE public.farmer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  name text NOT NULL DEFAULT '',
  location_state text DEFAULT '',
  location_district text DEFAULT '',
  crop_types text[] DEFAULT '{}',
  farm_size text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create crop_images table
CREATE TABLE public.crop_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.farmer_profiles(id) ON DELETE CASCADE NOT NULL,
  file_url text NOT NULL,
  crop_name text DEFAULT '',
  notes text DEFAULT '',
  uploaded_at timestamptz DEFAULT now()
);

-- Create disease_results table
CREATE TABLE public.disease_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_id uuid REFERENCES public.crop_images(id) ON DELETE CASCADE NOT NULL,
  disease_name text NOT NULL,
  confidence_score numeric(5, 2) DEFAULT 0,
  severity text DEFAULT 'unknown',
  detected_at timestamptz DEFAULT now()
);

-- Create remedy_suggestions table
CREATE TABLE public.remedy_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  disease_name text NOT NULL,
  remedy_title text NOT NULL,
  remedy_details text NOT NULL,
  remedy_type text DEFAULT 'organic',
  application_method text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create helper function to get farmer profile id for current user
CREATE OR REPLACE FUNCTION public.get_farmer_profile_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.farmer_profiles WHERE user_id = auth.uid() LIMIT 1
$$;

-- Create helper function to check if user owns a crop image
CREATE OR REPLACE FUNCTION public.is_owner_of_crop_image(_image_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.crop_images ci
    JOIN public.farmer_profiles fp ON ci.profile_id = fp.id
    WHERE ci.id = _image_id AND fp.user_id = auth.uid()
  )
$$;

-- Create helper function to check if user owns a disease result
CREATE OR REPLACE FUNCTION public.is_owner_of_disease_result(_result_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.disease_results dr
    JOIN public.crop_images ci ON dr.image_id = ci.id
    JOIN public.farmer_profiles fp ON ci.profile_id = fp.id
    WHERE dr.id = _result_id AND fp.user_id = auth.uid()
  )
$$;

-- Enable RLS on all tables
ALTER TABLE public.farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disease_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.remedy_suggestions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for farmer_profiles
CREATE POLICY "Users can view own profile"
  ON public.farmer_profiles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON public.farmer_profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert own profile"
  ON public.farmer_profiles FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for crop_images
CREATE POLICY "Users can view own crop images"
  ON public.crop_images FOR SELECT
  TO authenticated
  USING (profile_id = public.get_farmer_profile_id());

CREATE POLICY "Users can insert own crop images"
  ON public.crop_images FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = public.get_farmer_profile_id());

CREATE POLICY "Users can update own crop images"
  ON public.crop_images FOR UPDATE
  TO authenticated
  USING (profile_id = public.get_farmer_profile_id())
  WITH CHECK (profile_id = public.get_farmer_profile_id());

CREATE POLICY "Users can delete own crop images"
  ON public.crop_images FOR DELETE
  TO authenticated
  USING (profile_id = public.get_farmer_profile_id());

-- RLS Policies for disease_results
CREATE POLICY "Users can view own disease results"
  ON public.disease_results FOR SELECT
  TO authenticated
  USING (public.is_owner_of_crop_image(image_id));

-- RLS Policies for remedy_suggestions (publicly readable for all authenticated users)
CREATE POLICY "Authenticated users can view remedies"
  ON public.remedy_suggestions FOR SELECT
  TO authenticated
  USING (true);

-- Create function to auto-create farmer profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.farmer_profiles (user_id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', ''));
  RETURN NEW;
END;
$$;

-- Create trigger for auto-creating farmer profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create indexes for better performance
CREATE INDEX idx_farmer_profiles_user_id ON public.farmer_profiles(user_id);
CREATE INDEX idx_crop_images_profile_id ON public.crop_images(profile_id);
CREATE INDEX idx_disease_results_image_id ON public.disease_results(image_id);
CREATE INDEX idx_remedy_suggestions_disease_name ON public.remedy_suggestions(disease_name);