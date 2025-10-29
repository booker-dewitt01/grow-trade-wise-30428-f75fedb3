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