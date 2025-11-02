-- Trigger types regeneration after project remix
-- This migration adds a helpful comment to ensure types are up to date
COMMENT ON TABLE public.crops IS 'Stores crop listings created by farmers';
COMMENT ON TABLE public.bids IS 'Stores bids placed by bidders on crop listings';
COMMENT ON TABLE public.deals IS 'Stores accepted deals between farmers and bidders';
COMMENT ON TABLE public.profiles IS 'Stores user profile information';
COMMENT ON TABLE public.user_roles IS 'Stores user role assignments';
COMMENT ON TABLE public.reviews IS 'Stores ratings and reviews between users';
COMMENT ON TABLE public.policies IS 'Stores platform policies and terms';