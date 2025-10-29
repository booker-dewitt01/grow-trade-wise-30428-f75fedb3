import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.77.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CancelDealRequest {
  dealId: string
  reason?: string
}

// Penalty configuration (could be moved to database)
const PENALTY_PERCENTAGE = 0.1 // 10% of transaction value
const PENALTY_RATING_DEDUCTION = 0.5
const PENALTY_SCORE_INCREMENT = 1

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

    const { dealId, reason } = await req.json() as CancelDealRequest

    console.log(`User ${user.id} attempting to cancel deal ${dealId}`)

    // Fetch deal with related data
    const { data: deal, error: dealError } = await supabase
      .from('deals')
      .select(`
        *,
        crop:crops(*)
      `)
      .eq('id', dealId)
      .single()

    if (dealError || !deal) {
      return new Response(
        JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Deal not found' } }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify user is part of this deal
    const isFarmer = deal.farmer_id === user.id
    const isBidder = deal.bidder_id === user.id

    if (!isFarmer && !isBidder) {
      return new Response(
        JSON.stringify({ error: { code: 'FORBIDDEN', message: 'You are not part of this deal' } }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (deal.status === 'cancelled') {
      return new Response(
        JSON.stringify({ error: { code: 'BAD_REQUEST', message: 'Deal is already cancelled' } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (deal.status === 'completed') {
      return new Response(
        JSON.stringify({ error: { code: 'BAD_REQUEST', message: 'Cannot cancel a completed deal' } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Calculate penalty if deal is already in progress (status = 'pending' after acceptance)
    let penaltyAmount = 0
    let penaltyAppliedTo = null

    if (deal.status === 'pending') {
      // This means bid was accepted, apply penalty
      const transactionValue = deal.agreed_price_per_quintal * deal.quantity_quintal
      penaltyAmount = transactionValue * PENALTY_PERCENTAGE
      penaltyAppliedTo = isFarmer ? 'farmer' : 'bidder'

      console.log(`Applying penalty of ₹${penaltyAmount} to ${penaltyAppliedTo}`)

      // Apply penalty to user's rating using the formula: new_rating = old_rating * (n - 1) / n
      const { data: profile } = await supabase
        .from('profiles')
        .select('penalty_score, recommendation_rating, completed_deals_count')
        .eq('id', user.id)
        .single()

      if (profile) {
        const oldRating = profile.recommendation_rating || 4.0
        const n = profile.completed_deals_count || 1
        const newRating = oldRating * ((n - 1) / n)
        
        await supabase
          .from('profiles')
          .update({
            penalty_score: profile.penalty_score + PENALTY_SCORE_INCREMENT,
            recommendation_rating: newRating,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id)
      }
    }

    // Mark deal as expired (cancelled) with penalty
    const { error: updateError } = await supabase
      .from('deals')
      .update({
        status: 'expired',
        penalty_amount: penaltyAmount,
        penalty_applied_to: penaltyAppliedTo,
        farmer_cancelled: isFarmer,
        bidder_cancelled: isBidder,
        updated_at: new Date().toISOString()
      })
      .eq('id', dealId)

    if (updateError) {
      console.error('Deal update error:', updateError)
      throw new Error('Failed to cancel deal')
    }

    // Restore crop stock if deal was in progress
    if (deal.status === 'pending') {
      const newStock = deal.crop.stock_quintal + deal.quantity_quintal
      const newStatus = newStock > 0 ? 'active' : deal.crop.status

      await supabase
        .from('crops')
        .update({
          stock_quintal: newStock,
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', deal.crop_id)
    }

    // Update related bid status
    const { data: bid } = await supabase
      .from('bids')
      .select('id')
      .eq('crop_id', deal.crop_id)
      .eq('bidder_id', deal.bidder_id)
      .eq('bid_amount_per_quintal', deal.agreed_price_per_quintal)
      .eq('bid_quantity_quintal', deal.quantity_quintal)
      .single()

    if (bid) {
      await supabase
        .from('bids')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', bid.id)
    }

    console.log(`Deal ${dealId} cancelled successfully`)

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          dealId,
          status: 'expired',
          penaltyAmount,
          penaltyAppliedTo,
          message: penaltyAmount > 0 
            ? `Deal cancelled with penalty of ₹${penaltyAmount.toFixed(2)}`
            : 'Deal cancelled successfully'
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in cancel-deal:', error)
    const message = error instanceof Error ? error.message : 'An unexpected error occurred'
    return new Response(
      JSON.stringify({ error: { code: 'INTERNAL_ERROR', message } }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
