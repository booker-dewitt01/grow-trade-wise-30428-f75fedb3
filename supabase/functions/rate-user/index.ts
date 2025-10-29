import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.77.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RateUserRequest {
  dealId: string
  rating: number
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Missing authorization header' } }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Invalid token' } }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { dealId, rating } = await req.json() as RateUserRequest

    if (rating < 1 || rating > 5) {
      return new Response(
        JSON.stringify({ error: { code: 'BAD_REQUEST', message: 'Rating must be between 1 and 5' } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`User ${user.id} attempting to rate deal ${dealId} with ${rating} stars`)

    // Get deal details
    const { data: deal, error: dealError } = await supabase
      .from('deals')
      .select('*')
      .eq('id', dealId)
      .single()

    if (dealError || !deal) {
      return new Response(
        JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Deal not found' } }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const isFarmer = deal.farmer_id === user.id
    const isBidder = deal.bidder_id === user.id

    if (!isFarmer && !isBidder) {
      return new Response(
        JSON.stringify({ error: { code: 'FORBIDDEN', message: 'You are not part of this deal' } }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (deal.status !== 'expired' || !deal.farmer_sealed || !deal.bidder_sealed) {
      return new Response(
        JSON.stringify({ error: { code: 'BAD_REQUEST', message: 'Deal must be sealed by both parties before rating' } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check if user has already rated
    if ((isFarmer && deal.farmer_rated) || (isBidder && deal.bidder_rated)) {
      return new Response(
        JSON.stringify({ error: { code: 'BAD_REQUEST', message: 'You have already rated this deal' } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Determine who to rate
    const ratedUserId = isFarmer ? deal.bidder_id : deal.farmer_id

    // Get the rated user's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('recommendation_rating, completed_deals_count')
      .eq('id', ratedUserId)
      .single()

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({ error: { code: 'NOT_FOUND', message: 'User profile not found' } }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const oldRating = profile.recommendation_rating || 4.0
    const n = profile.completed_deals_count || 1

    // Calculate new rating: new_rating = (old_rating * (n - 1) / n) + (new_rating_given / n)
    const newRating = ((oldRating * (n - 1)) / n) + (rating / n)

    // Update the rated user's profile
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        recommendation_rating: newRating,
        completed_deals_count: n + 1,
        updated_at: new Date().toISOString()
      })
      .eq('id', ratedUserId)

    if (updateError) {
      console.error('Profile update error:', updateError)
      throw new Error('Failed to update rating')
    }

    // Insert review record
    await supabase
      .from('reviews')
      .insert({
        reviewer_id: user.id,
        reviewee_id: ratedUserId,
        rating,
        comment: `Deal rating for deal ${dealId}`
      })

    // Mark that this user has rated
    const ratingField = isFarmer ? 'farmer_rated' : 'bidder_rated'
    await supabase
      .from('deals')
      .update({ [ratingField]: true })
      .eq('id', dealId)

    console.log(`Rating updated for user ${ratedUserId}: ${oldRating} -> ${newRating}`)

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          oldRating,
          newRating,
          message: 'Rating submitted successfully!'
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in rate-user:', error)
    const message = error instanceof Error ? error.message : 'An unexpected error occurred'
    return new Response(
      JSON.stringify({ error: { code: 'INTERNAL_ERROR', message } }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
