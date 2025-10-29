import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.77.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface AcceptBidRequest {
  bidId: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Get user from auth header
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

    // Check if user is a farmer
    const { data: userRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (userRole?.role !== 'farmer') {
      return new Response(
        JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Only farmers can accept bids' } }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { bidId } = await req.json() as AcceptBidRequest

    console.log(`Accepting bid ${bidId} by farmer ${user.id}`)

    // Start transaction - fetch bid with crop details
    const { data: bid, error: bidError } = await supabase
      .from('bids')
      .select(`
        *,
        crop:crops(*)
      `)
      .eq('id', bidId)
      .single()

    if (bidError || !bid) {
      console.error('Bid fetch error:', bidError)
      return new Response(
        JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Bid not found' } }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify farmer owns the crop
    if (bid.crop.farmer_id !== user.id) {
      return new Response(
        JSON.stringify({ error: { code: 'FORBIDDEN', message: 'You can only accept bids on your own crops' } }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify bid status
    if (bid.status !== 'placed') {
      return new Response(
        JSON.stringify({ error: { code: 'BAD_REQUEST', message: `Bid is already ${bid.status}` } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check sufficient stock
    if (bid.crop.stock_quintal < bid.bid_quantity_quintal) {
      return new Response(
        JSON.stringify({ 
          error: { 
            code: 'INSUFFICIENT_STOCK', 
            message: 'Insufficient stock available',
            details: { available: bid.crop.stock_quintal, requested: bid.bid_quantity_quintal }
          } 
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Atomic operations: Update bid, create deal, update crop stock
    const { error: bidUpdateError } = await supabase
      .from('bids')
      .update({ status: 'accepted', hidden: false, updated_at: new Date().toISOString() })
      .eq('id', bidId)

    if (bidUpdateError) {
      console.error('Bid update error:', bidUpdateError)
      throw new Error('Failed to update bid status')
    }

    // Create deal/transaction
    const { data: deal, error: dealError } = await supabase
      .from('deals')
      .insert({
        crop_id: bid.crop_id,
        farmer_id: bid.crop.farmer_id,
        bidder_id: bid.bidder_id,
        agreed_price_per_quintal: bid.bid_amount_per_quintal,
        quantity_quintal: bid.bid_quantity_quintal,
        status: 'pending'
      })
      .select()
      .single()

    if (dealError) {
      console.error('Deal creation error:', dealError)
      // Rollback bid update
      await supabase.from('bids').update({ status: 'placed', hidden: true }).eq('id', bidId)
      throw new Error('Failed to create deal')
    }

    // Update crop stock
    const newStock = bid.crop.stock_quintal - bid.bid_quantity_quintal
    const newStatus = newStock <= 0 ? 'sold' : 'active'

    const { error: cropUpdateError } = await supabase
      .from('crops')
      .update({ 
        stock_quintal: newStock,
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', bid.crop_id)

    if (cropUpdateError) {
      console.error('Crop update error:', cropUpdateError)
      // Rollback previous operations
      await supabase.from('bids').update({ status: 'placed', hidden: true }).eq('id', bidId)
      await supabase.from('deals').delete().eq('id', deal.id)
      throw new Error('Failed to update crop stock')
    }

    console.log(`Bid ${bidId} accepted successfully. Deal ${deal.id} created.`)

    return new Response(
      JSON.stringify({ 
        success: true,
        data: {
          bid: { ...bid, status: 'accepted', hidden: false },
          deal,
          crop: { ...bid.crop, stock_quintal: newStock, status: newStatus }
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in accept-bid:', error)
    const message = error instanceof Error ? error.message : 'An unexpected error occurred'
    return new Response(
      JSON.stringify({ error: { code: 'INTERNAL_ERROR', message } }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
