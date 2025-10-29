-- Add rating tracking fields to deals table
ALTER TABLE deals 
ADD COLUMN IF NOT EXISTS farmer_rated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS bidder_rated BOOLEAN DEFAULT false;