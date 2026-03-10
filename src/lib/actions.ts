'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'

// ============ WALLETS ============
export async function createWallet(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.from('wallets').insert({
    user_id: user.id,
    name: formData.get('name') as string,
    type: formData.get('type') as string,
    balance: parseFloat(formData.get('balance') as string) || 0,
    color_hex: formData.get('color_hex') as string || '#3b82f6',
  })

  if (error) return { error: error.message }
  revalidatePath('/')
  revalidatePath('/wallets')
  return { success: true }
}

// ============ TRANSACTIONS ============
export async function createTransaction(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const walletId = formData.get('wallet_id') as string
  const type = formData.get('type') as string
  const amount = parseFloat(formData.get('amount') as string) || 0

  const { error: txError } = await supabase.from('transactions').insert({
    user_id: user.id,
    wallet_id: walletId,
    type,
    category: formData.get('category') as string,
    amount,
    description: formData.get('description') as string,
  })

  if (txError) return { error: txError.message }

  const { data: wallet } = await supabase.from('wallets').select('balance').eq('id', walletId).single()
  if (wallet) {
    const currentBalance = parseFloat(wallet.balance) || 0
    const newBalance = type === 'IN' ? currentBalance + amount : currentBalance - amount
    await supabase.from('wallets').update({ balance: newBalance }).eq('id', walletId)
  }

  revalidatePath('/')
  revalidatePath('/wallets')
  revalidatePath('/transactions')
  return { success: true }
}

// ============ ASSETS ============
export async function createAsset(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const category = formData.get('category') as string
  const ticker = (formData.get('ticker') as string).toUpperCase()
  let unitLabel = ticker
  if (category === 'STOCK_IDX') unitLabel = 'lot'
  else if (category === 'STOCK_US') unitLabel = 'shares'
  else if (category === 'GOLD_GLOBAL') unitLabel = 'troy oz'
  else if (category === 'GOLD_LOCAL') unitLabel = 'gram'

  const { error } = await supabase.from('assets').insert({
    user_id: user.id,
    category,
    ticker,
    name: formData.get('name') as string,
    units: parseFloat(formData.get('units') as string) || 0,
    unit_label: unitLabel,
    avg_buy_price: parseFloat(formData.get('avg_buy_price') as string) || 0,
  })

  if (error) return { error: error.message }
  revalidatePath('/')
  revalidatePath('/portfolio')
  return { success: true }
}

export async function updateAsset(assetId: string, updates: { units?: number; avg_buy_price?: number }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('assets')
    .update(updates)
    .eq('id', assetId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/')
  revalidatePath('/portfolio')
  return { success: true }
}

export async function deleteAsset(assetId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.rpc('soft_delete_asset', { p_asset_id: assetId })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  revalidatePath('/portfolio')
  return { success: true }
}

// ============ GOALS ============
export async function createGoal(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const deadline = formData.get('deadline') as string

  const { error } = await supabase.from('goals').insert({
    user_id: user.id,
    name: formData.get('name') as string,
    target_amount: parseFloat(formData.get('target_amount') as string) || 0,
    current_amount: parseFloat(formData.get('current_amount') as string) || 0,
    emoji: formData.get('emoji') as string || '🎯',
    deadline: deadline ? new Date(deadline).toISOString() : null,
  })

  if (error) return { error: error.message }
  revalidatePath('/')
  revalidatePath('/goals')
  return { success: true }
}

export async function deleteWallet(walletId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.rpc('soft_delete_wallet', { p_wallet_id: walletId })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  revalidatePath('/wallets')
  revalidatePath('/transactions')
  
  return { success: true }
}

export async function editGoal(goalId: string, formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const deadline = formData.get('deadline') as string

  const { error } = await supabase.from('goals').update({
    name: formData.get('name') as string,
    target_amount: parseFloat(formData.get('target_amount') as string) || 0,
    current_amount: parseFloat(formData.get('current_amount') as string) || 0,
    emoji: formData.get('emoji') as string || '🎯',
    deadline: deadline ? new Date(deadline).toISOString() : null,
  }).eq('id', goalId).eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/')
  revalidatePath('/goals')
  return { success: true }
}

export async function deleteGoal(goalId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.rpc('soft_delete_goal', { p_goal_id: goalId })
  if (error) return { error: error.message }

  revalidatePath('/')
  revalidatePath('/goals')
  return { success: true }
}

export async function editTransaction(txId: string, formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.from('transactions').update({
    wallet_id: formData.get('wallet_id') as string,
    type: formData.get('type') as string,
    category: formData.get('category') as string,
    amount: parseFloat(formData.get('amount') as string) || 0,
    description: formData.get('description') as string,
  }).eq('id', txId).eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/')
  revalidatePath('/transactions')
  return { success: true }
}

export async function deleteTransaction(txId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.rpc('soft_delete_transaction', { p_tx_id: txId })
  if (error) return { error: error.message }

  revalidatePath('/')
  revalidatePath('/transactions')
  return { success: true }
}
