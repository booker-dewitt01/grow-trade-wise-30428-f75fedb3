import { supabase } from "@/integrations/supabase/client";

// State distance map (0 = same state, higher = farther)
const STATE_DISTANCE_MAP: Record<string, Record<string, number>> = {
  "Delhi": { "Delhi": 0, "Haryana": 1, "Uttar Pradesh": 1, "Rajasthan": 2, "Punjab": 2, "Madhya Pradesh": 3, "Maharashtra": 4, "Gujarat": 4, "Bihar": 3, "West Bengal": 4, "Odisha": 5, "Chhattisgarh": 4, "Jharkhand": 4, "Uttarakhand": 2, "Himachal Pradesh": 3, "Jammu and Kashmir": 4, "Tamil Nadu": 6, "Karnataka": 5, "Andhra Pradesh": 5, "Telangana": 5, "Kerala": 6, "Assam": 5, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 5, "Goa": 5 },
  "Haryana": { "Haryana": 0, "Delhi": 1, "Punjab": 1, "Rajasthan": 1, "Uttar Pradesh": 2, "Himachal Pradesh": 2, "Uttarakhand": 3, "Madhya Pradesh": 3, "Gujarat": 4, "Maharashtra": 5, "Bihar": 4, "West Bengal": 5, "Odisha": 6, "Chhattisgarh": 5, "Jharkhand": 5, "Jammu and Kashmir": 3, "Tamil Nadu": 6, "Karnataka": 6, "Andhra Pradesh": 6, "Telangana": 6, "Kerala": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6, "Goa": 6 },
  "Punjab": { "Punjab": 0, "Haryana": 1, "Delhi": 2, "Himachal Pradesh": 1, "Jammu and Kashmir": 2, "Rajasthan": 2, "Uttar Pradesh": 3, "Uttarakhand": 3, "Madhya Pradesh": 4, "Gujarat": 5, "Maharashtra": 6, "Bihar": 5, "West Bengal": 6, "Odisha": 6, "Chhattisgarh": 6, "Jharkhand": 6, "Tamil Nadu": 6, "Karnataka": 6, "Andhra Pradesh": 6, "Telangana": 6, "Kerala": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6, "Goa": 6 },
  "Uttar Pradesh": { "Uttar Pradesh": 0, "Delhi": 1, "Haryana": 2, "Uttarakhand": 1, "Bihar": 1, "Madhya Pradesh": 2, "Rajasthan": 3, "Chhattisgarh": 3, "Jharkhand": 2, "West Bengal": 3, "Punjab": 3, "Himachal Pradesh": 4, "Odisha": 4, "Gujarat": 4, "Maharashtra": 5, "Jammu and Kashmir": 5, "Tamil Nadu": 6, "Karnataka": 6, "Andhra Pradesh": 6, "Telangana": 6, "Kerala": 6, "Assam": 4, "Meghalaya": 5, "Tripura": 5, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 5, "Goa": 6 },
  "Maharashtra": { "Maharashtra": 0, "Gujarat": 1, "Madhya Pradesh": 1, "Goa": 1, "Karnataka": 2, "Chhattisgarh": 2, "Telangana": 2, "Rajasthan": 3, "Andhra Pradesh": 3, "Odisha": 4, "Tamil Nadu": 4, "Kerala": 4, "Jharkhand": 4, "West Bengal": 5, "Bihar": 5, "Uttar Pradesh": 5, "Haryana": 5, "Delhi": 4, "Punjab": 6, "Himachal Pradesh": 6, "Uttarakhand": 6, "Jammu and Kashmir": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6 },
  "Gujarat": { "Gujarat": 0, "Rajasthan": 1, "Madhya Pradesh": 1, "Maharashtra": 1, "Haryana": 4, "Delhi": 4, "Chhattisgarh": 3, "Uttar Pradesh": 4, "Punjab": 5, "Goa": 2, "Karnataka": 3, "Telangana": 3, "Andhra Pradesh": 4, "Tamil Nadu": 5, "Kerala": 5, "Odisha": 5, "Jharkhand": 5, "West Bengal": 6, "Bihar": 5, "Uttarakhand": 5, "Himachal Pradesh": 6, "Jammu and Kashmir": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6 },
  "Rajasthan": { "Rajasthan": 0, "Haryana": 1, "Gujarat": 1, "Madhya Pradesh": 2, "Delhi": 2, "Punjab": 2, "Maharashtra": 3, "Uttar Pradesh": 3, "Chhattisgarh": 4, "Himachal Pradesh": 3, "Uttarakhand": 4, "Karnataka": 4, "Goa": 4, "Telangana": 4, "Bihar": 5, "Jammu and Kashmir": 4, "Andhra Pradesh": 5, "Jharkhand": 5, "Odisha": 6, "West Bengal": 6, "Tamil Nadu": 6, "Kerala": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6 },
  "Bihar": { "Bihar": 0, "Jharkhand": 1, "Uttar Pradesh": 1, "West Bengal": 1, "Chhattisgarh": 2, "Odisha": 2, "Uttarakhand": 3, "Madhya Pradesh": 3, "Assam": 3, "Delhi": 3, "Meghalaya": 4, "Sikkim": 3, "Haryana": 4, "Tripura": 4, "Arunachal Pradesh": 5, "Telangana": 4, "Rajasthan": 5, "Andhra Pradesh": 5, "Maharashtra": 5, "Gujarat": 5, "Nagaland": 5, "Manipur": 5, "Mizoram": 5, "Punjab": 5, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Goa": 6, "Himachal Pradesh": 5, "Jammu and Kashmir": 6 },
  "West Bengal": { "West Bengal": 0, "Bihar": 1, "Jharkhand": 1, "Odisha": 1, "Assam": 2, "Meghalaya": 2, "Sikkim": 2, "Chhattisgarh": 2, "Tripura": 3, "Uttar Pradesh": 3, "Arunachal Pradesh": 4, "Nagaland": 4, "Manipur": 4, "Mizoram": 4, "Uttarakhand": 4, "Andhra Pradesh": 4, "Telangana": 4, "Madhya Pradesh": 4, "Delhi": 4, "Maharashtra": 5, "Karnataka": 5, "Tamil Nadu": 5, "Haryana": 5, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Punjab": 6, "Goa": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Karnataka": { "Karnataka": 0, "Goa": 1, "Maharashtra": 2, "Telangana": 1, "Andhra Pradesh": 1, "Tamil Nadu": 2, "Kerala": 2, "Gujarat": 3, "Madhya Pradesh": 3, "Chhattisgarh": 3, "Odisha": 4, "Rajasthan": 4, "Haryana": 6, "Delhi": 5, "Jharkhand": 5, "West Bengal": 5, "Uttar Pradesh": 6, "Bihar": 6, "Punjab": 6, "Uttarakhand": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6 },
  "Tamil Nadu": { "Tamil Nadu": 0, "Karnataka": 2, "Andhra Pradesh": 1, "Kerala": 1, "Telangana": 2, "Goa": 3, "Maharashtra": 4, "Odisha": 4, "Chhattisgarh": 5, "Madhya Pradesh": 5, "Gujarat": 5, "West Bengal": 5, "Jharkhand": 6, "Bihar": 6, "Rajasthan": 6, "Haryana": 6, "Delhi": 6, "Uttar Pradesh": 6, "Punjab": 6, "Uttarakhand": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6 },
  "Kerala": { "Kerala": 0, "Tamil Nadu": 1, "Karnataka": 2, "Andhra Pradesh": 2, "Goa": 2, "Telangana": 3, "Maharashtra": 4, "Odisha": 5, "Chhattisgarh": 5, "Madhya Pradesh": 5, "Gujarat": 5, "West Bengal": 6, "Jharkhand": 6, "Bihar": 6, "Rajasthan": 6, "Haryana": 6, "Delhi": 6, "Uttar Pradesh": 6, "Punjab": 6, "Uttarakhand": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6 },
  "Andhra Pradesh": { "Andhra Pradesh": 0, "Telangana": 1, "Tamil Nadu": 1, "Karnataka": 1, "Odisha": 2, "Chhattisgarh": 2, "Maharashtra": 3, "Kerala": 2, "Madhya Pradesh": 4, "Goa": 3, "Jharkhand": 4, "West Bengal": 4, "Gujarat": 4, "Bihar": 5, "Rajasthan": 5, "Uttar Pradesh": 6, "Haryana": 6, "Delhi": 5, "Assam": 5, "Punjab": 6, "Uttarakhand": 6, "Meghalaya": 6, "Sikkim": 6, "Tripura": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6, "Nagaland": 6, "Manipur": 6, "Mizoram": 6, "Arunachal Pradesh": 6 },
  "Telangana": { "Telangana": 0, "Andhra Pradesh": 1, "Karnataka": 1, "Maharashtra": 2, "Chhattisgarh": 2, "Madhya Pradesh": 3, "Odisha": 3, "Tamil Nadu": 2, "Kerala": 3, "Goa": 3, "Gujarat": 3, "Jharkhand": 4, "West Bengal": 4, "Rajasthan": 4, "Bihar": 4, "Haryana": 6, "Delhi": 6, "Uttar Pradesh": 6, "Assam": 5, "Punjab": 6, "Uttarakhand": 6, "Meghalaya": 6, "Sikkim": 6, "Tripura": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6, "Nagaland": 6, "Manipur": 6, "Mizoram": 6, "Arunachal Pradesh": 6 },
  "Odisha": { "Odisha": 0, "Chhattisgarh": 1, "Jharkhand": 1, "West Bengal": 1, "Andhra Pradesh": 2, "Bihar": 2, "Telangana": 3, "Madhya Pradesh": 3, "Assam": 3, "Karnataka": 4, "Meghalaya": 4, "Uttar Pradesh": 4, "Tamil Nadu": 4, "Maharashtra": 4, "Sikkim": 4, "Tripura": 4, "Uttarakhand": 5, "Delhi": 5, "Kerala": 5, "Arunachal Pradesh": 5, "Gujarat": 5, "Haryana": 6, "Goa": 5, "Rajasthan": 6, "Nagaland": 5, "Manipur": 5, "Mizoram": 5, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Chhattisgarh": { "Chhattisgarh": 0, "Odisha": 1, "Jharkhand": 1, "Madhya Pradesh": 1, "Maharashtra": 2, "Telangana": 2, "Bihar": 2, "West Bengal": 2, "Andhra Pradesh": 2, "Gujarat": 3, "Uttar Pradesh": 3, "Karnataka": 3, "Assam": 4, "Rajasthan": 4, "Delhi": 4, "Goa": 3, "Tamil Nadu": 5, "Meghalaya": 5, "Haryana": 5, "Sikkim": 5, "Kerala": 5, "Uttarakhand": 4, "Tripura": 5, "Arunachal Pradesh": 6, "Punjab": 6, "Nagaland": 6, "Manipur": 6, "Mizoram": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Jharkhand": { "Jharkhand": 0, "Bihar": 1, "Chhattisgarh": 1, "Odisha": 1, "West Bengal": 1, "Uttar Pradesh": 2, "Madhya Pradesh": 2, "Assam": 3, "Telangana": 4, "Andhra Pradesh": 4, "Maharashtra": 4, "Sikkim": 3, "Meghalaya": 4, "Uttarakhand": 3, "Delhi": 4, "Tripura": 4, "Karnataka": 5, "Gujarat": 5, "Rajasthan": 5, "Haryana": 5, "Arunachal Pradesh": 5, "Tamil Nadu": 6, "Kerala": 6, "Goa": 5, "Nagaland": 5, "Manipur": 5, "Mizoram": 5, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Goa": { "Goa": 0, "Maharashtra": 1, "Karnataka": 1, "Gujarat": 2, "Madhya Pradesh": 3, "Telangana": 3, "Andhra Pradesh": 3, "Kerala": 2, "Chhattisgarh": 3, "Tamil Nadu": 3, "Rajasthan": 4, "Odisha": 5, "Haryana": 6, "Delhi": 5, "Jharkhand": 5, "West Bengal": 6, "Uttar Pradesh": 6, "Bihar": 6, "Punjab": 6, "Uttarakhand": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6, "Assam": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6, "Sikkim": 6 },
  "Madhya Pradesh": { "Madhya Pradesh": 0, "Chhattisgarh": 1, "Maharashtra": 1, "Gujarat": 1, "Rajasthan": 2, "Uttar Pradesh": 2, "Jharkhand": 2, "Telangana": 3, "Odisha": 3, "Andhra Pradesh": 4, "Karnataka": 3, "Bihar": 3, "Goa": 3, "Delhi": 3, "Haryana": 3, "West Bengal": 4, "Tamil Nadu": 5, "Uttarakhand": 4, "Assam": 5, "Kerala": 5, "Punjab": 4, "Meghalaya": 6, "Sikkim": 6, "Tripura": 6, "Himachal Pradesh": 5, "Jammu and Kashmir": 5, "Nagaland": 6, "Manipur": 6, "Mizoram": 6, "Arunachal Pradesh": 6 },
  "Assam": { "Assam": 0, "Meghalaya": 1, "Arunachal Pradesh": 2, "Nagaland": 2, "Manipur": 3, "Tripura": 3, "West Bengal": 2, "Mizoram": 4, "Sikkim": 3, "Bihar": 3, "Jharkhand": 3, "Odisha": 3, "Uttar Pradesh": 4, "Chhattisgarh": 4, "Uttarakhand": 5, "Telangana": 5, "Andhra Pradesh": 5, "Madhya Pradesh": 5, "Delhi": 5, "Maharashtra": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Haryana": 6, "Goa": 6, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Meghalaya": { "Meghalaya": 0, "Assam": 1, "Tripura": 2, "Mizoram": 3, "Manipur": 3, "Nagaland": 3, "Arunachal Pradesh": 3, "West Bengal": 2, "Sikkim": 4, "Bangladesh": 1, "Bihar": 4, "Jharkhand": 4, "Odisha": 4, "Chhattisgarh": 5, "Uttar Pradesh": 5, "Telangana": 6, "Andhra Pradesh": 6, "Madhya Pradesh": 6, "Uttarakhand": 6, "Delhi": 6, "Maharashtra": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Haryana": 6, "Goa": 6, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Tripura": { "Tripura": 0, "Mizoram": 1, "Meghalaya": 2, "Assam": 3, "Manipur": 2, "Nagaland": 4, "West Bengal": 3, "Arunachal Pradesh": 5, "Bangladesh": 2, "Sikkim": 5, "Bihar": 4, "Jharkhand": 5, "Odisha": 4, "Chhattisgarh": 6, "Uttar Pradesh": 5, "Telangana": 6, "Andhra Pradesh": 6, "Madhya Pradesh": 6, "Uttarakhand": 6, "Delhi": 6, "Maharashtra": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Haryana": 6, "Goa": 6, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Mizoram": { "Mizoram": 0, "Tripura": 1, "Manipur": 2, "Meghalaya": 3, "Assam": 4, "Myanmar": 1, "Bangladesh": 3, "Nagaland": 4, "Arunachal Pradesh": 5, "West Bengal": 4, "Sikkim": 6, "Bihar": 5, "Jharkhand": 6, "Odisha": 5, "Chhattisgarh": 6, "Uttar Pradesh": 6, "Telangana": 6, "Andhra Pradesh": 6, "Madhya Pradesh": 6, "Uttarakhand": 6, "Delhi": 6, "Maharashtra": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Haryana": 6, "Goa": 6, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Manipur": { "Manipur": 0, "Mizoram": 2, "Nagaland": 2, "Assam": 3, "Arunachal Pradesh": 3, "Tripura": 2, "Meghalaya": 3, "Myanmar": 2, "West Bengal": 4, "Sikkim": 5, "Bihar": 5, "Jharkhand": 5, "Odisha": 5, "Chhattisgarh": 6, "Uttar Pradesh": 6, "Telangana": 6, "Andhra Pradesh": 6, "Madhya Pradesh": 6, "Uttarakhand": 6, "Delhi": 6, "Maharashtra": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Haryana": 6, "Goa": 6, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Nagaland": { "Nagaland": 0, "Manipur": 2, "Arunachal Pradesh": 2, "Assam": 2, "Meghalaya": 3, "Myanmar": 2, "Mizoram": 4, "Tripura": 4, "West Bengal": 4, "Sikkim": 4, "Bihar": 5, "Jharkhand": 5, "Odisha": 5, "Chhattisgarh": 6, "Uttar Pradesh": 6, "Telangana": 6, "Andhra Pradesh": 6, "Madhya Pradesh": 6, "Uttarakhand": 6, "Delhi": 6, "Maharashtra": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Haryana": 6, "Goa": 6, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Arunachal Pradesh": { "Arunachal Pradesh": 0, "Assam": 2, "Nagaland": 2, "Manipur": 3, "Meghalaya": 3, "China": 1, "Myanmar": 3, "Sikkim": 3, "Mizoram": 5, "West Bengal": 4, "Tripura": 5, "Bhutan": 2, "Bihar": 5, "Jharkhand": 5, "Odisha": 5, "Chhattisgarh": 6, "Uttarakhand": 5, "Uttar Pradesh": 6, "Telangana": 6, "Andhra Pradesh": 6, "Madhya Pradesh": 6, "Delhi": 6, "Maharashtra": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Haryana": 6, "Goa": 6, "Punjab": 6, "Himachal Pradesh": 6, "Jammu and Kashmir": 6 },
  "Sikkim": { "Sikkim": 0, "West Bengal": 2, "Bihar": 3, "Arunachal Pradesh": 3, "Assam": 3, "Bhutan": 1, "Nepal": 2, "Meghalaya": 4, "Jharkhand": 4, "Odisha": 4, "Nagaland": 4, "Manipur": 5, "Uttar Pradesh": 5, "Uttarakhand": 4, "Chhattisgarh": 5, "Tripura": 5, "Mizoram": 6, "Telangana": 6, "Andhra Pradesh": 6, "Madhya Pradesh": 6, "Delhi": 5, "Maharashtra": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Gujarat": 6, "Rajasthan": 6, "Haryana": 6, "Goa": 6, "Punjab": 6, "Himachal Pradesh": 5, "Jammu and Kashmir": 6 },
  "Uttarakhand": { "Uttarakhand": 0, "Uttar Pradesh": 1, "Himachal Pradesh": 2, "Haryana": 3, "Delhi": 2, "Punjab": 3, "Nepal": 1, "China": 2, "Bihar": 3, "Rajasthan": 4, "Madhya Pradesh": 4, "Jharkhand": 3, "West Bengal": 4, "Sikkim": 4, "Chhattisgarh": 4, "Gujarat": 5, "Assam": 5, "Maharashtra": 6, "Odisha": 5, "Telangana": 6, "Andhra Pradesh": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Goa": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 5, "Jammu and Kashmir": 4 },
  "Himachal Pradesh": { "Himachal Pradesh": 0, "Punjab": 1, "Haryana": 2, "Jammu and Kashmir": 2, "Uttarakhand": 2, "Delhi": 3, "China": 2, "Uttar Pradesh": 4, "Rajasthan": 3, "Madhya Pradesh": 5, "Bihar": 5, "Gujarat": 6, "Jharkhand": 6, "West Bengal": 6, "Chhattisgarh": 6, "Maharashtra": 6, "Sikkim": 5, "Odisha": 6, "Assam": 6, "Telangana": 6, "Andhra Pradesh": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Goa": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6 },
  "Jammu and Kashmir": { "Jammu and Kashmir": 0, "Himachal Pradesh": 2, "Punjab": 2, "Pakistan": 1, "China": 2, "Ladakh": 1, "Haryana": 3, "Uttarakhand": 4, "Delhi": 4, "Uttar Pradesh": 5, "Rajasthan": 4, "Madhya Pradesh": 5, "Bihar": 6, "Gujarat": 6, "Jharkhand": 6, "West Bengal": 6, "Chhattisgarh": 6, "Maharashtra": 6, "Sikkim": 6, "Odisha": 6, "Assam": 6, "Telangana": 6, "Andhra Pradesh": 6, "Karnataka": 6, "Tamil Nadu": 6, "Kerala": 6, "Goa": 6, "Meghalaya": 6, "Tripura": 6, "Mizoram": 6, "Manipur": 6, "Nagaland": 6, "Arunachal Pradesh": 6 }
};

// Default weights for scoring
const WEIGHTS = {
  recency: 0.3,
  proximity: 0.25,
  userPreference: 0.2,
  typeGrade: 0.15,
  price: 0.1
};

// Decay constant for recency (in days)
const TAU = 7;
const MAX_DISTANCE = 6;

interface CropWithScore {
  crop: any;
  score: number;
}

/**
 * Calculate distance between two states
 */
function getStateDistance(bidderState: string, cropState: string): number {
  if (!bidderState || !cropState) return MAX_DISTANCE;
  const distance = STATE_DISTANCE_MAP[bidderState]?.[cropState];
  return distance !== undefined ? distance : MAX_DISTANCE;
}

/**
 * Calculate recency score using exponential decay
 */
function calculateRecencyScore(createdAt: string): number {
  const now = new Date();
  const created = new Date(createdAt);
  const daysDiff = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
  return Math.exp(-daysDiff / TAU);
}

/**
 * Calculate proximity score based on state distance
 */
function calculateProximityScore(bidderState: string, cropState: string): number {
  const distance = getStateDistance(bidderState, cropState);
  return 1 - (distance / MAX_DISTANCE);
}

/**
 * Calculate user preference score based on interaction history
 */
function calculateUserPreferenceScore(
  cropType: string,
  userInteractions: Map<string, number>,
  totalInteractions: number
): number {
  if (totalInteractions === 0) return 0.5; // Neutral score for new users
  const typeInteractions = userInteractions.get(cropType) || 0;
  return typeInteractions / totalInteractions;
}

/**
 * Calculate type/grade preference score
 */
function calculateTypeGradeScore(
  qualityDetails: any,
  userGradePreferences: Map<string, number>,
  totalChoices: number
): number {
  if (totalChoices === 0) return 0.5; // Neutral score for new users
  const grade = qualityDetails?.grade || 'unknown';
  const gradeCount = userGradePreferences.get(grade) || 0;
  return gradeCount / totalChoices;
}

/**
 * Calculate price score (lower price = higher score)
 */
function calculatePriceScore(price: number, minPrice: number, maxPrice: number): number {
  if (maxPrice === minPrice) return 0.5;
  const normalized = (price - minPrice) / (maxPrice - minPrice);
  return Math.max(0, Math.min(1, 1 - normalized));
}

/**
 * Orders crop recommendations for a bidder using weighted scoring algorithm
 * @param bidderId - The ID of the bidder
 * @param isSearchUsed - Whether the user searched or is viewing general recommendations
 * @returns Array of recommended crops (max 25)
 */
export async function orderRecommendations(
  bidderId: string,
  isSearchUsed: boolean = false
): Promise<any[]> {
  try {
    // Fetch all active crops with farmer details
    const { data: crops, error: cropsError } = await supabase
      .from('crops')
      .select(`
        *,
        profiles!crops_farmer_id_fkey (
          name,
          photo_url,
          location_state,
          recommendation_rating
        )
      `)
      .eq('status', 'active');

    if (cropsError) {
      console.error('Error fetching crops:', cropsError);
      return [];
    }

    if (!crops || crops.length === 0) return [];

    // Fetch bidder profile for location
    const { data: bidderProfile } = await supabase
      .from('profiles')
      .select('location_state')
      .eq('id', bidderId)
      .single();

    const bidderState = bidderProfile?.location_state || '';

    // Fetch bidder's bid history for preference analysis
    const { data: bidHistory } = await supabase
      .from('bids')
      .select('crop_id, crops!inner(type, quality_details)')
      .eq('bidder_id', bidderId);

    // Build user interaction and preference maps
    const userInteractions = new Map<string, number>();
    const userGradePreferences = new Map<string, number>();
    let totalInteractions = 0;
    let totalChoices = 0;

    if (bidHistory) {
      bidHistory.forEach((bid: any) => {
        const cropType = bid.crops?.type;
        const grade = bid.crops?.quality_details?.grade || 'unknown';
        
        if (cropType) {
          userInteractions.set(cropType, (userInteractions.get(cropType) || 0) + 1);
          totalInteractions++;
        }
        
        userGradePreferences.set(grade, (userGradePreferences.get(grade) || 0) + 1);
        totalChoices++;
      });
    }

    // Calculate min and max prices for normalization
    const prices = crops.map(c => Number(c.expected_price_per_quintal));
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    // Score each crop
    const scoredCrops: CropWithScore[] = crops.map(crop => {
      const recencyScore = calculateRecencyScore(crop.created_at);
      const proximityScore = calculateProximityScore(bidderState, crop.location_state);
      const userPrefScore = calculateUserPreferenceScore(crop.type, userInteractions, totalInteractions);
      const typeGradeScore = calculateTypeGradeScore(crop.quality_details, userGradePreferences, totalChoices);
      const priceScore = calculatePriceScore(Number(crop.expected_price_per_quintal), minPrice, maxPrice);

      const finalScore = 
        WEIGHTS.recency * recencyScore +
        WEIGHTS.proximity * proximityScore +
        WEIGHTS.userPreference * userPrefScore +
        WEIGHTS.typeGrade * typeGradeScore +
        WEIGHTS.price * priceScore;

      return { crop, score: finalScore };
    });

    // Sort by score descending and return top 25
    scoredCrops.sort((a, b) => b.score - a.score);
    return scoredCrops.slice(0, 25).map(sc => sc.crop);

  } catch (error) {
    console.error('Error in orderRecommendations:', error);
    return [];
  }
}
