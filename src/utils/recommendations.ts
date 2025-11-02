import { supabase } from "@/integrations/supabase/client";

/**
 * Orders crop recommendations for a bidder
 * @param bidderId - The ID of the bidder
 * @param isSearchUsed - Whether the user searched or is viewing general recommendations
 * @returns Array of recommended crops (max 25)
 */
export async function orderRecommendations(
  bidderId: string,
  isSearchUsed: boolean = false
): Promise<any[]> {
  try {
    // For now, returns crops in database order
    // Future: Can implement personalized ranking based on bidder preferences, history, etc.
    const { data: crops, error } = await supabase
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
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(25);

    if (error) {
      console.error('Error fetching recommendations:', error);
      return [];
    }

    return crops || [];
  } catch (error) {
    console.error('Error in orderRecommendations:', error);
    return [];
  }
}
