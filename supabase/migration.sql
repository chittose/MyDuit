-- ============================================
-- MyDuit Migration: Add missing columns
-- Run this in Supabase SQL Editor
-- ============================================

-- Add 'name' column to assets (for full asset name like "Bitcoin", "Bank Central Asia")
ALTER TABLE assets ADD COLUMN IF NOT EXISTS name TEXT;

-- Add 'unit_label' column to assets (crypto=BTC, stock=lot, gold=gram)
ALTER TABLE assets ADD COLUMN IF NOT EXISTS unit_label TEXT DEFAULT 'unit';

-- Add 'emoji' column to goals
ALTER TABLE goals ADD COLUMN IF NOT EXISTS emoji TEXT DEFAULT '🎯';

-- Update asset_category_enum to include GOLD_GLOBAL and GOLD_LOCAL
-- (PostgreSQL doesn't support IF NOT EXISTS for enum values, so we use a safe approach)
DO $$
BEGIN
  ALTER TYPE asset_category_enum ADD VALUE IF NOT EXISTS 'GOLD_GLOBAL';
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$
BEGIN
  ALTER TYPE asset_category_enum ADD VALUE IF NOT EXISTS 'GOLD_LOCAL';
EXCEPTION WHEN duplicate_object THEN null;
END $$;
