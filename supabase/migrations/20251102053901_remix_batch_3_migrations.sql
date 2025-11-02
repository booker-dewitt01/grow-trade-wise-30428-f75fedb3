
-- Migration: 20251030043444

-- Migration: 20251030040753

-- Migration: 20251029120626
-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('farmer', 'bidder', 'admin');

-- Create enum for crop status
CREATE TYPE public.crop_status AS ENUM ('active', 'sold', 'cancelled');

-- Create enum for bid status
CREATE TYPE public.bid_status AS ENUM ('placed', 'accepted', 'rejected', 'cancelled', 'completed');

-- Create enum for deal/transaction status
CREATE TYPE public.deal_status AS ENUM ('pending', 'completed', 'cancelled');

-- Create profiles table (replaces users table with proper separation from auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  photo_url TEXT,
  contact_number TEXT NOT NULL,
  location_state TEXT NOT NULL,
  recommendation_rating NUMERIC DEFAULT 5.0 CHECK (recommendation_rating >= 0 AND recommendation_rating <= 5),
  penalty_score INTEGER DEFAULT 0 CHECK (penalty_score >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_roles table (CRITICAL: roles must be separate for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, role)
);

-- Create security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

-- Create crops table
CREATE TABLE public.crops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  quality_details JSONB,
  stock_quintal NUMERIC NOT NULL CHECK (stock_quintal > 0),
  expected_price_per_quintal NUMERIC NOT NULL CHECK (expected_price_per_quintal > 0),
  min_sale_quantity_quintal NUMERIC DEFAULT 0.4 CHECK (min_sale_quantity_quintal > 0),
  location_state TEXT NOT NULL,
  status public.crop_status DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create bids table
CREATE TABLE public.bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_id UUID REFERENCES public.crops(id) ON DELETE CASCADE NOT NULL,
  bidder_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  bid_amount_per_quintal NUMERIC NOT NULL CHECK (bid_amount_per_quintal > 0),
  bid_quantity_quintal NUMERIC NOT NULL CHECK (bid_quantity_quintal > 0),
  hidden BOOLEAN DEFAULT TRUE,
  status public.bid_status DEFAULT 'placed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create deals/transactions table
CREATE TABLE public.deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_id UUID REFERENCES public.crops(id) ON DELETE SET NULL,
  farmer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
  bidder_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
  agreed_price_per_quintal NUMERIC NOT NULL CHECK (agreed_price_per_quintal > 0),
  quantity_quintal NUMERIC NOT NULL CHECK (quantity_quintal > 0),
  farmer_cancelled BOOLEAN DEFAULT FALSE,
  bidder_cancelled BOOLEAN DEFAULT FALSE,
  penalty_applied_to TEXT CHECK (penalty_applied_to IN ('farmer', 'bidder')),
  penalty_amount NUMERIC DEFAULT 0 CHECK (penalty_amount >= 0),
  status public.deal_status DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create reviews table
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reviewer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  reviewee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CHECK (reviewer_id != reviewee_id)
);

-- Create policies table
CREATE TABLE public.policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content_html TEXT NOT NULL,
  effective_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE UNIQUE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_crops_farmer_id ON public.crops(farmer_id);
CREATE INDEX idx_crops_name_location_type ON public.crops(name, location_state, type);
CREATE INDEX idx_crops_status ON public.crops(status) WHERE status = 'active';
CREATE INDEX idx_bids_crop_id ON public.bids(crop_id);
CREATE INDEX idx_bids_bidder_id ON public.bids(bidder_id);
CREATE INDEX idx_bids_placed ON public.bids(status) WHERE status = 'placed';
CREATE INDEX idx_deals_farmer_id ON public.deals(farmer_id);
CREATE INDEX idx_deals_bidder_id ON public.deals(bidder_id);
CREATE INDEX idx_reviews_reviewee_id ON public.reviews(reviewee_id);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for crops
CREATE POLICY "Anyone can view active crops"
  ON public.crops FOR SELECT
  USING (status = 'active' OR farmer_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Farmers can insert their own crops"
  ON public.crops FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'farmer') AND farmer_id = auth.uid());

CREATE POLICY "Farmers can update their own crops"
  ON public.crops FOR UPDATE
  USING (public.has_role(auth.uid(), 'farmer') AND farmer_id = auth.uid());

CREATE POLICY "Farmers can delete their own crops"
  ON public.crops FOR DELETE
  USING (public.has_role(auth.uid(), 'farmer') AND farmer_id = auth.uid());

-- RLS Policies for bids
CREATE POLICY "Bidders can view their own bids"
  ON public.bids FOR SELECT
  USING (bidder_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Farmers can view bids on their crops"
  ON public.bids FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.crops
      WHERE crops.id = bids.crop_id AND crops.farmer_id = auth.uid()
    )
  );

CREATE POLICY "Bidders can insert their own bids"
  ON public.bids FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'bidder') AND bidder_id = auth.uid());

CREATE POLICY "Bidders can update their own bids"
  ON public.bids FOR UPDATE
  USING (public.has_role(auth.uid(), 'bidder') AND bidder_id = auth.uid());

CREATE POLICY "Farmers can update bids on their crops"
  ON public.bids FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.crops
      WHERE crops.id = bids.crop_id AND crops.farmer_id = auth.uid()
    )
  );

-- RLS Policies for deals
CREATE POLICY "Users can view their own deals"
  ON public.deals FOR SELECT
  USING (farmer_id = auth.uid() OR bidder_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can insert deals they're part of"
  ON public.deals FOR INSERT
  WITH CHECK (farmer_id = auth.uid() OR bidder_id = auth.uid());

CREATE POLICY "Users can update their own deals"
  ON public.deals FOR UPDATE
  USING (farmer_id = auth.uid() OR bidder_id = auth.uid());

-- RLS Policies for reviews
CREATE POLICY "Anyone can view reviews"
  ON public.reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Users can update their own reviews"
  ON public.reviews FOR UPDATE
  USING (reviewer_id = auth.uid());

-- RLS Policies for policies
CREATE POLICY "Anyone can view policies"
  ON public.policies FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage policies"
  ON public.policies FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Add triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_crops_updated_at
  BEFORE UPDATE ON public.crops
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bids_updated_at
  BEFORE UPDATE ON public.bids
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_deals_updated_at
  BEFORE UPDATE ON public.deals
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_policies_updated_at
  BEFORE UPDATE ON public.policies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, contact_number, location_state)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'contact_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'location_state', 'Maharashtra')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Migration: 20251029120718
-- Fix security warning: Set search_path for update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Migration: 20251029123346
-- Update handle_new_user to also insert user role
-- This function creates a profile AND assigns the role when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, name, email, contact_number, location_state)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'contact_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'location_state', 'Maharashtra')
  );
  
  -- Insert user role (from metadata)
  IF NEW.raw_user_meta_data->>'role' IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (
      NEW.id,
      (NEW.raw_user_meta_data->>'role')::app_role
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Migration: 20251029160649
-- Add sealing tracking to deals table
ALTER TABLE deals 
ADD COLUMN farmer_sealed boolean DEFAULT false,
ADD COLUMN bidder_sealed boolean DEFAULT false;

-- Add deals count to profiles for rating calculation
ALTER TABLE profiles 
ADD COLUMN completed_deals_count integer DEFAULT 1;

-- Update existing profiles to have default values
UPDATE profiles 
SET recommendation_rating = 4.0 
WHERE recommendation_rating IS NULL;

UPDATE profiles 
SET completed_deals_count = 1 
WHERE completed_deals_count IS NULL;

-- Migration: 20251029163522
-- Fix stock constraint to allow 0 stock
ALTER TABLE public.crops DROP CONSTRAINT IF EXISTS crops_stock_quintal_check;
ALTER TABLE public.crops ADD CONSTRAINT crops_stock_quintal_check CHECK (stock_quintal >= 0);

-- Add missing deal fields for cancellation tracking
ALTER TABLE public.deals ADD COLUMN IF NOT EXISTS farmer_cancelled BOOLEAN DEFAULT false;
ALTER TABLE public.deals ADD COLUMN IF NOT EXISTS bidder_cancelled BOOLEAN DEFAULT false;
ALTER TABLE public.deals ADD COLUMN IF NOT EXISTS penalty_applied_to TEXT;

-- Update profiles table to ensure rating and deals count fields exist with correct defaults
ALTER TABLE public.profiles 
  ALTER COLUMN recommendation_rating SET DEFAULT 4.0,
  ALTER COLUMN completed_deals_count SET DEFAULT 1,
  ALTER COLUMN penalty_score SET DEFAULT 0;

-- Update existing profiles to have default values if null
UPDATE public.profiles 
SET recommendation_rating = 4.0 
WHERE recommendation_rating IS NULL;

UPDATE public.profiles 
SET completed_deals_count = 1 
WHERE completed_deals_count IS NULL;

UPDATE public.profiles 
SET penalty_score = 0 
WHERE penalty_score IS NULL;

-- Migration: 20251029165543
-- Add 'expired' to deal_status enum
ALTER TYPE deal_status ADD VALUE IF NOT EXISTS 'expired';

-- Migration: 20251029171814
-- Add rating tracking fields to deals table
ALTER TABLE deals 
ADD COLUMN IF NOT EXISTS farmer_rated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS bidder_rated BOOLEAN DEFAULT false;


-- Migration: 20251030042655
-- Force types regeneration
SELECT 1;


-- Migration: 20251030043728
-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_crops_farmer_id ON public.crops(farmer_id);
CREATE INDEX IF NOT EXISTS idx_crops_status ON public.crops(status);
CREATE INDEX IF NOT EXISTS idx_bids_crop_id ON public.bids(crop_id);
CREATE INDEX IF NOT EXISTS idx_bids_bidder_id ON public.bids(bidder_id);
CREATE INDEX IF NOT EXISTS idx_bids_status ON public.bids(status);
CREATE INDEX IF NOT EXISTS idx_deals_farmer_id ON public.deals(farmer_id);
CREATE INDEX IF NOT EXISTS idx_deals_bidder_id ON public.deals(bidder_id);
CREATE INDEX IF NOT EXISTS idx_deals_status ON public.deals(status);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewee_id ON public.reviews(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON public.reviews(reviewer_id);

-- Add composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_crops_farmer_status ON public.crops(farmer_id, status);
CREATE INDEX IF NOT EXISTS idx_bids_crop_status ON public.bids(crop_id, status);
CREATE INDEX IF NOT EXISTS idx_deals_farmer_status ON public.deals(farmer_id, status);
CREATE INDEX IF NOT EXISTS idx_deals_bidder_status ON public.deals(bidder_id, status);

-- Migration: 20251030052211
-- Add date_of_birth column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN date_of_birth date;

-- Update the handle_new_user function to include date_of_birth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, name, email, contact_number, location_state, date_of_birth)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'contact_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'location_state', 'Maharashtra'),
    COALESCE((NEW.raw_user_meta_data->>'date_of_birth')::date, NULL)
  );
  
  -- Insert user role (from metadata)
  IF NEW.raw_user_meta_data->>'role' IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (
      NEW.id,
      (NEW.raw_user_meta_data->>'role')::app_role
    );
  END IF;
  
  RETURN NEW;
END;
$$;
