-- Add 'expired' to deal_status enum
ALTER TYPE deal_status ADD VALUE IF NOT EXISTS 'expired';