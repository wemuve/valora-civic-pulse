-- Create city_profiles table for demo environment configuration
CREATE TABLE public.city_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  city_name TEXT NOT NULL DEFAULT 'Copenhagen',
  country TEXT NOT NULL DEFAULT 'Denmark',
  population INTEGER NOT NULL DEFAULT 650000,
  climate_zone TEXT NOT NULL DEFAULT 'temperate_oceanic',
  co2_reduction_target_pct NUMERIC NOT NULL DEFAULT 70,
  water_loss_reduction_target_pct NUMERIC NOT NULL DEFAULT 25,
  energy_efficiency_target_pct NUMERIC NOT NULL DEFAULT 40,
  renewable_energy_target_pct NUMERIC NOT NULL DEFAULT 100,
  target_year INTEGER NOT NULL DEFAULT 2030,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE public.city_profiles ENABLE ROW LEVEL SECURITY;

-- Users can view their own city profile
CREATE POLICY "Users can view own city profile"
ON public.city_profiles
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own city profile
CREATE POLICY "Users can create own city profile"
ON public.city_profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own city profile
CREATE POLICY "Users can update own city profile"
ON public.city_profiles
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own city profile
CREATE POLICY "Users can delete own city profile"
ON public.city_profiles
FOR DELETE
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_city_profiles_updated_at
BEFORE UPDATE ON public.city_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();