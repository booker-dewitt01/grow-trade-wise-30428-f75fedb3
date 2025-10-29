# AgriConnect Database Schema

Complete PostgreSQL database schema for the AgriConnect agricultural marketplace platform.

## 📋 Overview

AgriConnect uses a secure, role-based database architecture with the following key features:
- **Separate role management** (critical for security - roles stored in dedicated `user_roles` table)
- **Row Level Security (RLS)** on all tables
- **Automated triggers** for timestamp updates
- **Comprehensive indexes** for query performance
- **Proper foreign key constraints** with cascading deletes

---

## 🗂️ Database Schema

### 1️⃣ **Profiles Table** (`public.profiles`)
Stores user profile information linked to auth system.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, FK → auth.users | User ID from auth system |
| `name` | TEXT | NOT NULL | User's full name |
| `email` | TEXT | UNIQUE, NOT NULL | User's email address |
| `photo_url` | TEXT | NULLABLE | Profile photo URL |
| `contact_number` | TEXT | NOT NULL | Contact phone number |
| `location_state` | TEXT | NOT NULL | Indian state location |
| `recommendation_rating` | NUMERIC | DEFAULT 5.0, CHECK (0-5) | User rating (1-5 scale) |
| `penalty_score` | INTEGER | DEFAULT 0, CHECK (≥0) | Penalty points for violations |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Account creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**RLS Policies:**
- ✅ Anyone can view all profiles
- ✅ Users can update their own profile
- ✅ Users can insert their own profile

---

### 2️⃣ **User Roles Table** (`public.user_roles`)
Stores user role assignments (CRITICAL: separate table for security).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique role assignment ID |
| `user_id` | UUID | FK → profiles.id, NOT NULL | User reference |
| `role` | ENUM | NOT NULL | Role: 'farmer', 'bidder', 'admin' |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Role assignment timestamp |

**Unique Constraint:** `(user_id, role)` - prevents duplicate role assignments

**RLS Policies:**
- ✅ Users can view their own roles
- ✅ Admins can manage all roles

---

### 3️⃣ **Crops Table** (`public.crops`)
Stores crop listings created by farmers.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique crop listing ID |
| `farmer_id` | UUID | FK → profiles.id, NOT NULL | Farmer who listed the crop |
| `name` | TEXT | NOT NULL | Crop name (e.g., "Rice", "Wheat") |
| `type` | TEXT | NOT NULL | Crop variety (e.g., "Basmati") |
| `quality_details` | JSONB | NULLABLE | JSON object with quality specs |
| `stock_quintal` | NUMERIC | NOT NULL, CHECK (>0) | Available stock in quintals |
| `expected_price_per_quintal` | NUMERIC | NOT NULL, CHECK (>0) | Expected price per quintal |
| `min_sale_quantity_quintal` | NUMERIC | DEFAULT 0.4, CHECK (>0) | Minimum sale quantity (default 40kg) |
| `location_state` | TEXT | NOT NULL | State where crop is located |
| `status` | ENUM | DEFAULT 'active' | Status: 'active', 'sold', 'cancelled' |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Listing creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_crops_farmer_id` on `farmer_id`
- `idx_crops_name_location_type` on `(name, location_state, type)`
- `idx_crops_status` on `status` WHERE status = 'active'

**RLS Policies:**
- ✅ Anyone can view active crops
- ✅ Farmers can insert/update/delete their own crops
- ✅ Admins can view all crops

---

### 4️⃣ **Bids Table** (`public.bids`)
Stores bids placed by bidders on crops.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique bid ID |
| `crop_id` | UUID | FK → crops.id, NOT NULL | Crop being bid on |
| `bidder_id` | UUID | FK → profiles.id, NOT NULL | Bidder placing the bid |
| `bid_amount_per_quintal` | NUMERIC | NOT NULL, CHECK (>0) | Bid price per quintal |
| `bid_quantity_quintal` | NUMERIC | NOT NULL, CHECK (>0) | Quantity being bid for |
| `hidden` | BOOLEAN | DEFAULT TRUE | Hidden until farmer accepts |
| `status` | ENUM | DEFAULT 'placed' | Status: 'placed', 'accepted', 'rejected', 'cancelled', 'completed' |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Bid creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_bids_crop_id` on `crop_id`
- `idx_bids_bidder_id` on `bidder_id`
- `idx_bids_placed` on `status` WHERE status = 'placed'

**RLS Policies:**
- ✅ Bidders can view their own bids
- ✅ Farmers can view bids on their crops
- ✅ Bidders can insert/update their own bids
- ✅ Farmers can update bids on their crops
- ✅ Admins can view all bids

---

### 5️⃣ **Deals/Transactions Table** (`public.deals`)
Stores completed transactions between farmers and bidders.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique deal ID |
| `crop_id` | UUID | FK → crops.id, SET NULL | Related crop listing |
| `farmer_id` | UUID | FK → profiles.id, NOT NULL | Farmer in the deal |
| `bidder_id` | UUID | FK → profiles.id, NOT NULL | Bidder in the deal |
| `agreed_price_per_quintal` | NUMERIC | NOT NULL, CHECK (>0) | Final agreed price |
| `quantity_quintal` | NUMERIC | NOT NULL, CHECK (>0) | Transaction quantity |
| `farmer_cancelled` | BOOLEAN | DEFAULT FALSE | Farmer cancellation flag |
| `bidder_cancelled` | BOOLEAN | DEFAULT FALSE | Bidder cancellation flag |
| `penalty_applied_to` | TEXT | CHECK ('farmer'/'bidder') | Who received penalty |
| `penalty_amount` | NUMERIC | DEFAULT 0, CHECK (≥0) | Penalty amount |
| `status` | ENUM | DEFAULT 'pending' | Status: 'pending', 'completed', 'cancelled' |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Deal creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_deals_farmer_id` on `farmer_id`
- `idx_deals_bidder_id` on `bidder_id`

**RLS Policies:**
- ✅ Users can view their own deals
- ✅ Users can insert deals they're part of
- ✅ Users can update their own deals
- ✅ Admins can view all deals

---

### 6️⃣ **Reviews Table** (`public.reviews`)
Stores user reviews and ratings.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique review ID |
| `reviewer_id` | UUID | FK → profiles.id, NOT NULL | User giving review |
| `reviewee_id` | UUID | FK → profiles.id, NOT NULL | User being reviewed |
| `rating` | INTEGER | NOT NULL, CHECK (1-5) | Rating (1-5 stars) |
| `comment` | TEXT | NULLABLE | Review comment |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Review timestamp |

**Check Constraint:** `reviewer_id != reviewee_id` (can't review yourself)

**Index:**
- `idx_reviews_reviewee_id` on `reviewee_id`

**RLS Policies:**
- ✅ Anyone can view reviews
- ✅ Users can insert their own reviews
- ✅ Users can update their own reviews

---

### 7️⃣ **Policies Table** (`public.policies`)
Stores platform policy documents.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique policy ID |
| `title` | TEXT | NOT NULL | Policy title |
| `content_html` | TEXT | NOT NULL | Policy content in HTML |
| `effective_date` | DATE | NOT NULL | Date policy takes effect |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Policy creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**RLS Policies:**
- ✅ Anyone can view policies
- ✅ Admins can manage policies

---

## 🔐 Security Features

### Role-Based Access Control
- **Separate user_roles table** prevents privilege escalation attacks
- **Security definer function** `has_role()` prevents RLS recursion
- **Proper RLS policies** on all tables

### Function: `has_role(user_id, role)`
```sql
CREATE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;
```

### Automated Profile Creation
When a user signs up, their profile is automatically created:
```sql
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

---

## ⚙️ Database Functions & Triggers

### 1. `update_updated_at_column()`
Automatically updates `updated_at` timestamp on row updates.

**Applied to tables:**
- profiles
- crops
- bids
- deals
- policies

### 2. `handle_new_user()`
Automatically creates profile when user signs up through auth system.

---

## 📊 Enums

### `app_role`
- `'farmer'` - Can list crops for sale
- `'bidder'` - Can place bids on crops
- `'admin'` - Platform administrator

### `crop_status`
- `'active'` - Available for bidding
- `'sold'` - Successfully sold
- `'cancelled'` - Listing cancelled

### `bid_status`
- `'placed'` - Initial bid placement
- `'accepted'` - Farmer accepted bid
- `'rejected'` - Farmer rejected bid
- `'cancelled'` - Bidder cancelled
- `'completed'` - Transaction completed

### `deal_status`
- `'pending'` - Deal in progress
- `'completed'` - Transaction completed
- `'cancelled'` - Deal cancelled

---

## 🔍 Sample Queries

### Get all farmers with their active crops:
```sql
SELECT 
  p.name as farmer_name,
  p.location_state,
  c.name as crop_name,
  c.type,
  c.stock_quintal,
  c.expected_price_per_quintal
FROM profiles p
JOIN user_roles ur ON p.id = ur.user_id
JOIN crops c ON p.id = c.farmer_id
WHERE ur.role = 'farmer' AND c.status = 'active';
```

### Get bids on a specific crop:
```sql
SELECT 
  b.id,
  p.name as bidder_name,
  b.bid_amount_per_quintal,
  b.bid_quantity_quintal,
  b.status
FROM bids b
JOIN profiles p ON b.bidder_id = p.id
WHERE b.crop_id = '<crop-id>'
ORDER BY b.bid_amount_per_quintal DESC;
```

### Get user rating from reviews:
```sql
SELECT 
  p.id,
  p.name,
  AVG(r.rating) as avg_rating,
  COUNT(r.id) as review_count
FROM profiles p
LEFT JOIN reviews r ON p.id = r.reviewee_id
GROUP BY p.id, p.name;
```

---

## 📝 Migration Files

All migrations are located in `supabase/migrations/` directory:
- Schema creation (tables, enums, indexes)
- RLS policies
- Functions and triggers
- Security fixes

Seed data examples are in `supabase/seed.sql`

---

## 🚀 Getting Started

1. **Enable Lovable Cloud** (already done)
2. **Run migrations** (already applied)
3. **Create users** through signup flow in app
4. **Assign roles** via user_roles table
5. **Add seed data** as needed

---

## 📖 Additional Resources

- [Lovable Cloud Documentation](https://docs.lovable.dev/features/cloud)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)

---

**Last Updated:** 2025-10-29  
**Database Version:** PostgreSQL 13+  
**Project:** AgriConnect
