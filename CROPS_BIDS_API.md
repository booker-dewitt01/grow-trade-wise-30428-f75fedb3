# AgriConnect — Crops & Bids API Documentation

## Overview
This document describes the backend logic and API endpoints for managing crops and bids in AgriConnect. The system uses Supabase for database operations and Edge Functions for complex business logic.

## Units & Quantities
- **All quantities are stored in quintals** (1 quintal = 100 kg)
- **Minimum crop stock**: 0.5 quintal (50 kg)
- **Minimum bid quantity**: 0.4 quintal (40 kg)

## Database Schema

### Tables
- **crops**: Crop listings by farmers
- **bids**: Bids placed by bidders (hidden by default)
- **deals**: Transactions/deals when bids are accepted
- **profiles**: User profiles with penalty_score and recommendation_rating
- **user_roles**: Role assignments (farmer, bidder, admin)

## Edge Functions (Complex Operations)

### 1. Accept Bid
**Endpoint**: `/functions/v1/accept-bid`  
**Method**: POST  
**Auth**: Required (Farmer only)

**Request Body**:
```json
{
  "bidId": "uuid"
}
```

**Atomic Operations**:
1. Validates bid status is 'placed'
2. Verifies farmer owns the crop
3. Checks sufficient stock available
4. Updates bid status to 'accepted', sets hidden=false
5. Creates deal record with agreed price and quantity
6. Deducts stock from crop (updates status to 'sold' if stock reaches zero)

**Response**:
```json
{
  "success": true,
  "data": {
    "bid": { "id": "...", "status": "accepted", "hidden": false },
    "deal": { "id": "...", "status": "pending", "agreed_price_per_quintal": 2500 },
    "crop": { "id": "...", "stock_quintal": 5.5, "status": "active" }
  }
}
```

**Error Codes**:
- `401 UNAUTHORIZED`: Missing or invalid auth
- `403 FORBIDDEN`: Not a farmer or not crop owner
- `404 NOT_FOUND`: Bid not found
- `400 BAD_REQUEST`: Bid already processed
- `409 INSUFFICIENT_STOCK`: Not enough stock available

**Example Usage**:
```typescript
import { supabase } from "@/integrations/supabase/client";

const acceptBid = async (bidId: string) => {
  const { data: { session } } = await supabase.auth.getSession();
  
  const { data, error } = await supabase.functions.invoke('accept-bid', {
    body: { bidId },
    headers: {
      Authorization: `Bearer ${session?.access_token}`
    }
  });
  
  return { data, error };
};
```

---

### 2. Reject Bid
**Endpoint**: `/functions/v1/reject-bid`  
**Method**: POST  
**Auth**: Required (Farmer only)

**Request Body**:
```json
{
  "bidId": "uuid"
}
```

**Operations**:
1. Validates farmer owns the crop
2. Updates bid status to 'rejected'
3. No stock changes or deal creation

**Response**:
```json
{
  "success": true,
  "message": "Bid rejected successfully"
}
```

---

### 3. Cancel Deal
**Endpoint**: `/functions/v1/cancel-deal`  
**Method**: POST  
**Auth**: Required (Farmer or Bidder)

**Request Body**:
```json
{
  "dealId": "uuid",
  "reason": "optional reason"
}
```

**Penalty Logic**:
- **Before acceptance**: No penalty
- **After acceptance (status='pending')**:
  - Penalty = 10% of transaction value
  - Deduct 0.5 from recommendation_rating
  - Increment penalty_score by 1
  - Applied to the cancelling party

**Operations**:
1. Verifies user is part of deal
2. Calculates penalty if deal status is 'pending'
3. Updates deal status to 'cancelled'
4. Restores crop stock
5. Updates cancelling user's penalty_score and recommendation_rating
6. Updates related bid status to 'cancelled'

**Response**:
```json
{
  "success": true,
  "data": {
    "dealId": "...",
    "status": "cancelled",
    "penaltyAmount": 250.50,
    "penaltyAppliedTo": "bidder",
    "message": "Deal cancelled with penalty of ₹250.50"
  }
}
```

---

### 4. Complete Deal
**Endpoint**: `/functions/v1/complete-deal`  
**Method**: POST  
**Auth**: Required (Farmer or Bidder)

**Request Body**:
```json
{
  "dealId": "uuid"
}
```

**Operations**:
1. Verifies user is part of deal
2. Updates deal status to 'completed'
3. Updates related bid status to 'completed'

**Response**:
```json
{
  "success": true,
  "data": {
    "dealId": "...",
    "status": "completed",
    "message": "Deal completed successfully"
  }
}
```

---

## Direct Supabase Operations (Client-Side)

### Create Crop (Farmer)
```typescript
const { data, error } = await supabase
  .from('crops')
  .insert({
    name: 'Wheat',
    type: 'grain',
    quality_details: { grade: 'A', organic: true },
    stock_quintal: 10.5,
    expected_price_per_quintal: 2500,
    min_sale_quantity_quintal: 0.5,
    location_state: 'Maharashtra',
    farmer_id: user.id,
    status: 'active'
  })
  .select()
  .single();
```

### List Crops (Public)
```typescript
const { data: crops, error } = await supabase
  .from('crops')
  .select(`
    *,
    farmer:profiles!crops_farmer_id_fkey(name, contact_number, location_state, recommendation_rating)
  `)
  .eq('status', 'active')
  .gte('stock_quintal', minStock)
  .lte('expected_price_per_quintal', maxPrice)
  .order('created_at', { ascending: false })
  .range(page * limit, (page + 1) * limit - 1);
```

### Place Bid (Bidder)
```typescript
const { data, error } = await supabase
  .from('bids')
  .insert({
    crop_id: cropId,
    bidder_id: user.id,
    bid_amount_per_quintal: 2400,
    bid_quantity_quintal: 2.0,
    hidden: true,
    status: 'placed'
  })
  .select()
  .single();
```

### Get Bids for Crop (Farmer)
```typescript
const { data: bids, error } = await supabase
  .from('bids')
  .select(`
    *,
    bidder:profiles!bids_bidder_id_fkey(id, name, contact_number, location_state, recommendation_rating)
  `)
  .eq('crop_id', cropId)
  .order('created_at', { ascending: false });
```

### Get My Bids (Bidder)
```typescript
const { data: myBids, error } = await supabase
  .from('bids')
  .select(`
    *,
    crop:crops(name, type, location_state, farmer_id)
  `)
  .eq('bidder_id', user.id)
  .order('created_at', { ascending: false });
```

### Get My Deals (Farmer or Bidder)
```typescript
const { data: deals, error } = await supabase
  .from('deals')
  .select(`
    *,
    crop:crops(name, type),
    farmer:profiles!deals_farmer_id_fkey(name, contact_number),
    bidder:profiles!deals_bidder_id_fkey(name, contact_number)
  `)
  .or(`farmer_id.eq.${user.id},bidder_id.eq.${user.id}`)
  .order('created_at', { ascending: false });
```

---

## Row Level Security (RLS) Policies

### Crops
- **SELECT**: Anyone can view active crops; farmers can view their own; admins can view all
- **INSERT**: Farmers can create their own crops
- **UPDATE**: Farmers can update their own crops
- **DELETE**: Farmers can delete their own crops

### Bids
- **SELECT**: Bidders see their own bids; farmers see bids on their crops; admins see all
- **INSERT**: Bidders can create their own bids
- **UPDATE**: Bidders can update their own bids; farmers can update bids on their crops (for accept/reject)
- **DELETE**: Not allowed

### Deals
- **SELECT**: Users see deals they're part of; admins see all
- **INSERT**: Users can create deals they're part of
- **UPDATE**: Users can update deals they're part of
- **DELETE**: Not allowed

---

## Error Handling

All endpoints return structured errors:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": { /* optional additional context */ }
  }
}
```

**Standard HTTP Status Codes**:
- `200`: Success
- `400`: Bad request / validation error
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not found
- `409`: Conflict (e.g., insufficient stock)
- `500`: Internal server error

---

## Testing Locally

1. **Sign up as Farmer**:
```bash
# Use the Auth page at /auth
# Select role: farmer
```

2. **Create Crop**:
```typescript
// In farmer dashboard
await supabase.from('crops').insert({ ... });
```

3. **Sign up as Bidder**:
```bash
# Use the Auth page at /auth with different email
# Select role: bidder
```

4. **Place Bid**:
```typescript
// In bidder dashboard
await supabase.from('bids').insert({ ... });
```

5. **Accept Bid** (as Farmer):
```typescript
const { data } = await supabase.functions.invoke('accept-bid', {
  body: { bidId: 'bid-uuid' }
});
```

6. **Cancel Deal** (Farmer or Bidder):
```typescript
const { data } = await supabase.functions.invoke('cancel-deal', {
  body: { dealId: 'deal-uuid' }
});
```

---

## Penalty Configuration

Current settings (can be made configurable in database):
- **Penalty percentage**: 10% of transaction value
- **Rating deduction**: 0.5 points
- **Penalty score increment**: 1 point

---

## Future Enhancements
- Notification system (email/push) for bid events
- Bid history/audit log table
- Admin panel for viewing penalties and disputes
- Configurable penalty rules via database
- Real-time notifications using Supabase Realtime
