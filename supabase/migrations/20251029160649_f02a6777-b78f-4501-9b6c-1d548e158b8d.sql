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