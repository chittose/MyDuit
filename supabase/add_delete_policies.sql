-- ============================================
-- MyDuit Migration: Add DELETE policies for assets and goals
-- Run this in Supabase SQL Editor
-- ============================================

-- Add DELETE policy for assets
DO $$ BEGIN
  CREATE POLICY "Users can delete own assets" ON assets FOR DELETE USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Add DELETE policy for goals
DO $$ BEGIN
  CREATE POLICY "Users can delete own goals" ON goals FOR DELETE USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Add DELETE policy for wallets
DO $$ BEGIN
  CREATE POLICY "Users can delete own wallets" ON wallets FOR DELETE USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Add DELETE policy for transactions
DO $$ BEGIN
  CREATE POLICY "Users can delete own transactions" ON transactions FOR DELETE USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN null; END $$;
