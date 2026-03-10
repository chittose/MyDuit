-- =========================================================================
-- FIX SOFT DELETES (RLS BYPASS)
-- Run this script in Supabase SQL Editor.
-- These SECURITY DEFINER functions allow soft-deleting rows safely 
-- without triggering "new row violates row-level security policy" errors.
-- =========================================================================

-- 1. Soft Delete Wallet
CREATE OR REPLACE FUNCTION soft_delete_wallet(p_wallet_id UUID) RETURNS void AS $$
BEGIN
  -- Soft delete the wallet
  UPDATE wallets SET deleted_at = NOW() WHERE id = p_wallet_id AND user_id = auth.uid();
  -- Also soft delete all related transactions to prevent orphaned balances
  UPDATE transactions SET deleted_at = NOW() WHERE wallet_id = p_wallet_id AND user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 2. Soft Delete Transaction
CREATE OR REPLACE FUNCTION soft_delete_transaction(p_tx_id UUID) RETURNS void AS $$
BEGIN
  UPDATE transactions SET deleted_at = NOW() WHERE id = p_tx_id AND user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 3. Soft Delete Asset
CREATE OR REPLACE FUNCTION soft_delete_asset(p_asset_id UUID) RETURNS void AS $$
BEGIN
  UPDATE assets SET deleted_at = NOW() WHERE id = p_asset_id AND user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 4. Soft Delete Goal
CREATE OR REPLACE FUNCTION soft_delete_goal(p_goal_id UUID) RETURNS void AS $$
BEGIN
  UPDATE goals SET deleted_at = NOW() WHERE id = p_goal_id AND user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
