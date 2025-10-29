import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.77.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CompleteDealRequest {
  dealId: string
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

    const { dealId } = await req.json() as CompleteDealRequest

    console.log(`User ${user.id} attempting to complete deal ${dealId}`)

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

    if (deal.status !== 'pending') {
      return new Response(
        JSON.stringify({ error: { code: 'BAD_REQUEST', message: `Deal status is ${deal.status}, cannot complete` } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Mark deal as expired (both sealed = completed)
    const { error: updateError } = await supabase
      .from('deals')
      .update({
        status: 'expired',
        updated_at: new Date().toISOString()
      })
      .eq('id', dealId)

    if (updateError) {
      console.error('Deal update error:', updateError)
      throw new Error('Failed to complete deal')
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
        .update({ status: 'completed', updated_at: new Date().toISOString() })
        .eq('id', bid.id)
    }

    console.log(`Deal ${dealId} completed successfully`)

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          dealId,
          status: 'completed',
          message: 'Deal completed successfully'
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in complete-deal:', error)
    const message = error instanceof Error ? error.message : 'An unexpected error occurred'
    return new Response(
      JSON.stringify({ error: { code: 'INTERNAL_ERROR', message } }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
