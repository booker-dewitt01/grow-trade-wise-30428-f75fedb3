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