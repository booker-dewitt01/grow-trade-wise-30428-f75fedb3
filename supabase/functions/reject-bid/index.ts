import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.77.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RejectBidRequest {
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

    const { data: userRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (userRole?.role !== 'farmer') {
      return new Response(
        JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Only farmers can reject bids' } }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { bidId } = await req.json() as RejectBidRequest

    console.log(`Rejecting bid ${bidId} by farmer ${user.id}`)

    const { data: bid, error: bidError } = await supabase
      .from('bids')
      .select(`
        *,
        crop:crops(farmer_id)
      `)
      .eq('id', bidId)
      .single()

    if (bidError || !bid) {
      return new Response(
        JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Bid not found' } }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (bid.crop.farmer_id !== user.id) {
      return new Response(
        JSON.stringify({ error: { code: 'FORBIDDEN', message: 'You can only reject bids on your own crops' } }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (bid.status !== 'placed') {
      return new Response(
        JSON.stringify({ error: { code: 'BAD_REQUEST', message: `Bid is already ${bid.status}` } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { error: updateError } = await supabase
      .from('bids')
      .update({ status: 'rejected', updated_at: new Date().toISOString() })
      .eq('id', bidId)

    if (updateError) {
      console.error('Bid update error:', updateError)
      throw new Error('Failed to reject bid')
    }

    console.log(`Bid ${bidId} rejected successfully`)

    return new Response(
      JSON.stringify({ success: true, message: 'Bid rejected successfully' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in reject-bid:', error)
    const message = error instanceof Error ? error.message : 'An unexpected error occurred'
    return new Response(
      JSON.stringify({ error: { code: 'INTERNAL_ERROR', message } }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
