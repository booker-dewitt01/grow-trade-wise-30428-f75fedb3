import { supabase } from "@/integrations/supabase/client";

// State distance map (0 = same state, higher = farther)
const STATE_DISTANCE_MAP: Record<string, Record<string, number>> = {
  "Maharashtra": { "Maharashtra": 0, "Gujarat": 1, "Rajasthan": 2, "Haryana": 3, "Punjab": 4, "Uttar Pradesh": 3, "Bihar": 4, "West Bengal": 5, "Assam": 6, "Andhra Pradesh": 2, "Tamil Nadu": 3 },
  "Gujarat": { "Maharashtra": 1, "Gujarat": 0, "Rajasthan": 1, "Haryana": 2, "Punjab": 3, "Uttar Pradesh": 3, "Bihar": 4, "West Bengal": 5, "Assam": 6, "Andhra Pradesh": 2, "Tamil Nadu": 3 },
  "Rajasthan": { "Maharashtra": 2, "Gujarat": 1, "Rajasthan": 0, "Haryana": 1, "Punjab": 2, "Uttar Pradesh": 2, "Bihar": 3, "West Bengal": 4, "Assam": 5, "Andhra Pradesh": 3, "Tamil Nadu": 4 },
  "Haryana": { "Maharashtra": 3, "Gujarat": 2, "Rajasthan": 1, "Haryana": 0, "Punjab": 1, "Uttar Pradesh": 1, "Bihar": 2, "West Bengal": 3, "Assam": 4, "Andhra Pradesh": 3, "Tamil Nadu": 4 },
  "Punjab": { "Maharashtra": 4, "Gujarat": 3, "Rajasthan": 2, "Haryana": 1, "Punjab": 0, "Uttar Pradesh": 2, "Bihar": 3, "West Bengal": 4, "Assam": 5, "Andhra Pradesh": 4, "Tamil Nadu": 5 },
  "Uttar Pradesh": { "Maharashtra": 3, "Gujarat": 3, "Rajasthan": 2, "Haryana": 1, "Punjab": 2, "Uttar Pradesh": 0, "Bihar": 1, "West Bengal": 2, "Assam": 3, "Andhra Pradesh": 3, "Tamil Nadu": 4 },
  "Bihar": { "Maharashtra": 4, "Gujarat": 4, "Rajasthan": 3, "Haryana": 2, "Punjab": 3, "Uttar Pradesh": 1, "Bihar": 0, "West Bengal": 1, "Assam": 2, "Andhra Pradesh": 4, "Tamil Nadu": 5 },
  "West Bengal": { "Maharashtra": 5, "Gujarat": 5, "Rajasthan": 4, "Haryana": 3, "Punjab": 4, "Uttar Pradesh": 2, "Bihar": 1, "West Bengal": 0, "Assam": 1, "Andhra Pradesh": 4, "Tamil Nadu": 4 },
  "Assam": { "Maharashtra": 6, "Gujarat": 6, "Rajasthan": 5, "Haryana": 4, "Punjab": 5, "Uttar Pradesh": 3, "Bihar": 2, "West Bengal": 1, "Assam": 0, "Andhra Pradesh": 5, "Tamil Nadu": 5 },
  "Andhra Pradesh": { "Maharashtra": 2, "Gujarat": 2, "Rajasthan": 3, "Haryana": 3, "Punjab": 4, "Uttar Pradesh": 3, "Bihar": 4, "West Bengal": 4, "Assam": 5, "Andhra Pradesh": 0, "Tamil Nadu": 1 },
  "Tamil Nadu": { "Maharashtra": 3, "Gujarat": 3, "Rajasthan": 4, "Haryana": 4, "Punjab": 5, "Uttar Pradesh": 4, "Bihar": 5, "West Bengal": 4, "Assam": 5, "Andhra Pradesh": 1, "Tamil Nadu": 0 },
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
