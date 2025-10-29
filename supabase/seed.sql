-- =====================================================
-- AgriConnect Seed Data
-- =====================================================
-- This file contains example seed data for testing
-- NOTE: User accounts must be created through signup flow
-- =====================================================

-- Sample Indian States (for reference in application)
-- Maharashtra, Punjab, Haryana, Uttar Pradesh, Madhya Pradesh, 
-- Gujarat, Rajasthan, Karnataka, Andhra Pradesh, Tamil Nadu

-- =====================================================
-- SAMPLE PROFILES (After users sign up via auth)
-- =====================================================
-- Example profile structure after signup:
/*
Profile 1 (Farmer):
- id: <auth-user-id-1>
- name: "Rajesh Kumar"
- email: "rajesh.farmer@example.com"
- contact_number: "+91-9876543210"
- location_state: "Punjab"
- recommendation_rating: 4.8
- penalty_score: 0

Profile 2 (Farmer):
- id: <auth-user-id-2>
- name: "Priya Sharma"
- email: "priya.farmer@example.com"
- contact_number: "+91-9876543211"
- location_state: "Haryana"
- recommendation_rating: 4.9
- penalty_score: 0

Profile 3 (Bidder):
- id: <auth-user-id-3>
- name: "Amit Patel"
- email: "amit.bidder@example.com"
- contact_number: "+91-9876543212"
- location_state: "Gujarat"
- recommendation_rating: 4.7
- penalty_score: 0

Profile 4 (Bidder):
- id: <auth-user-id-4>
- name: "Sunita Reddy"
- email: "sunita.bidder@example.com"
- contact_number: "+91-9876543213"
- location_state: "Andhra Pradesh"
- recommendation_rating: 4.6
- penalty_score: 0

Profile 5 (Bidder):
- id: <auth-user-id-5>
- name: "Vikram Singh"
- email: "vikram.bidder@example.com"
- contact_number: "+91-9876543214"
- location_state: "Rajasthan"
- recommendation_rating: 4.5
- penalty_score: 0
*/

-- =====================================================
-- SAMPLE USER ROLES
-- =====================================================
-- After users are created, assign roles:
/*
INSERT INTO public.user_roles (user_id, role) VALUES
('<auth-user-id-1>', 'farmer'),
('<auth-user-id-2>', 'farmer'),
('<auth-user-id-3>', 'bidder'),
('<auth-user-id-4>', 'bidder'),
('<auth-user-id-5>', 'bidder');
*/

-- =====================================================
-- SAMPLE CROPS
-- =====================================================
-- Example crops (use actual farmer IDs after signup):
/*
INSERT INTO public.crops (farmer_id, name, type, quality_details, stock_quintal, expected_price_per_quintal, min_sale_quantity_quintal, location_state, status) VALUES
-- Farmer 1 crops
('<farmer-1-id>', 'Rice', 'Basmati', '{"grade": "A", "organic": true, "moisture": "12%"}', 50.0, 2500.00, 0.4, 'Punjab', 'active'),
('<farmer-1-id>', 'Wheat', 'Sharbati', '{"grade": "A+", "protein": "high"}', 75.0, 2200.00, 0.5, 'Punjab', 'active'),
('<farmer-1-id>', 'Cotton', 'Medium Staple', '{"grade": "B", "length": "28mm"}', 30.0, 5500.00, 1.0, 'Punjab', 'active'),

-- Farmer 2 crops
('<farmer-2-id>', 'Rice', 'Pusa Basmati', '{"grade": "A", "aroma": "excellent"}', 60.0, 2600.00, 0.4, 'Haryana', 'active'),
('<farmer-2-id>', 'Mustard', 'Pusa Bold', '{"grade": "A", "oil_content": "42%"}', 25.0, 4800.00, 0.5, 'Haryana', 'active'),
('<farmer-2-id>', 'Sugarcane', 'Co-86032', '{"grade": "B+", "sucrose": "high"}', 100.0, 3200.00, 2.0, 'Haryana', 'active'),
('<farmer-2-id>', 'Corn', 'Sweet Corn', '{"grade": "A", "moisture": "14%"}', 40.0, 1800.00, 0.5, 'Haryana', 'active'),

-- Additional crops
('<farmer-1-id>', 'Barley', 'Feed Grade', '{"grade": "B", "protein": "medium"}', 35.0, 1600.00, 0.5, 'Punjab', 'active'),
('<farmer-2-id>', 'Sorghum', 'Hybrid', '{"grade": "A", "moisture": "13%"}', 45.0, 2100.00, 0.5, 'Haryana', 'active'),
('<farmer-1-id>', 'Millet', 'Pearl Millet', '{"grade": "A", "organic": false}', 20.0, 2800.00, 0.4, 'Punjab', 'active');
*/

-- =====================================================
-- SAMPLE BIDS
-- =====================================================
-- Example bids (use actual bidder and crop IDs):
/*
INSERT INTO public.bids (crop_id, bidder_id, bid_amount_per_quintal, bid_quantity_quintal, hidden, status) VALUES
-- Bids on Rice crops
('<crop-1-id>', '<bidder-1-id>', 2450.00, 10.0, true, 'placed'),
('<crop-1-id>', '<bidder-2-id>', 2480.00, 15.0, true, 'placed'),
('<crop-4-id>', '<bidder-3-id>', 2550.00, 20.0, true, 'placed'),

-- Bids on Wheat crops
('<crop-2-id>', '<bidder-1-id>', 2150.00, 25.0, true, 'placed'),
('<crop-2-id>', '<bidder-2-id>', 2180.00, 30.0, true, 'placed'),

-- Bids on other crops
('<crop-5-id>', '<bidder-3-id>', 4750.00, 5.0, true, 'placed'),
('<crop-3-id>', '<bidder-1-id>', 5400.00, 8.0, true, 'placed'),
('<crop-6-id>', '<bidder-2-id>', 3150.00, 50.0, true, 'placed');
*/

-- =====================================================
-- SAMPLE DEALS (Completed transactions)
-- =====================================================
-- Example deals:
/*
INSERT INTO public.deals (crop_id, farmer_id, bidder_id, agreed_price_per_quintal, quantity_quintal, status) VALUES
('<crop-1-id>', '<farmer-1-id>', '<bidder-1-id>', 2470.00, 10.0, 'completed'),
('<crop-2-id>', '<farmer-1-id>', '<bidder-2-id>', 2180.00, 25.0, 'completed'),
('<crop-4-id>', '<farmer-2-id>', '<bidder-3-id>', 2550.00, 15.0, 'pending');
*/

-- =====================================================
-- SAMPLE REVIEWS
-- =====================================================
-- Example reviews:
/*
INSERT INTO public.reviews (reviewer_id, reviewee_id, rating, comment) VALUES
('<bidder-1-id>', '<farmer-1-id>', 5, 'Excellent quality rice. Very satisfied with the transaction.'),
('<farmer-1-id>', '<bidder-1-id>', 5, 'Prompt payment and smooth communication. Highly recommended.'),
('<bidder-2-id>', '<farmer-1-id>', 4, 'Good quality wheat, minor delay in delivery.'),
('<farmer-1-id>', '<bidder-2-id>', 5, 'Professional and reliable buyer.'),
('<bidder-3-id>', '<farmer-2-id>', 5, 'Premium quality basmati rice. Worth the price.'),
('<farmer-2-id>', '<bidder-3-id>', 4, 'Good buyer, clear communication.');
*/

-- =====================================================
-- POLICIES (Already inserted)
-- =====================================================
-- Policy documents are already created during migration

-- =====================================================
-- INSTRUCTIONS FOR USING SEED DATA
-- =====================================================
-- 1. Create user accounts through the signup flow in the application
-- 2. Note the user IDs from auth.users table
-- 3. Assign roles using user_roles table
-- 4. Insert crops using farmer user IDs
-- 5. Insert bids using bidder user IDs and crop IDs
-- 6. Create deals when bids are accepted
-- 7. Add reviews after deals are completed

-- =====================================================
-- QUERY TO CHECK DATA
-- =====================================================
-- View all profiles with their roles:
/*
SELECT 
  p.id,
  p.name,
  p.email,
  p.location_state,
  p.recommendation_rating,
  STRING_AGG(ur.role::text, ', ') as roles
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.id = ur.user_id
GROUP BY p.id, p.name, p.email, p.location_state, p.recommendation_rating;
*/

-- View active crops with farmer details:
/*
SELECT 
  c.id,
  c.name as crop_name,
  c.type,
  c.stock_quintal,
  c.expected_price_per_quintal,
  c.location_state,
  p.name as farmer_name,
  p.contact_number
FROM public.crops c
JOIN public.profiles p ON c.farmer_id = p.id
WHERE c.status = 'active';
*/

-- View bids with crop and bidder details:
/*
SELECT 
  b.id,
  c.name as crop_name,
  c.type,
  p.name as bidder_name,
  b.bid_amount_per_quintal,
  b.bid_quantity_quintal,
  b.status
FROM public.bids b
JOIN public.crops c ON b.crop_id = c.id
JOIN public.profiles p ON b.bidder_id = p.id;
*/
