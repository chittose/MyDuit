import { createClient } from '@/utils/supabase/server'

// ============ PROFILE ============
export async function getProfile(userId: string) {
  const supabase = createClient()
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  return data
}

export async function updateProfile(userId: string, updates: { full_name?: string; currency_preference?: string }) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  return { data, error }
}

// ============ WALLETS ============
export async function getWallets(userId: string) {
  const supabase = createClient()
  const { data } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
  return data || []
}

// ============ TRANSACTIONS ============
export async function getTransactions(userId: string, limit?: number) {
  const supabase = createClient()
  let query = supabase
    .from('transactions')
    .select('*, wallets(name)')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (limit) {
    query = query.limit(limit)
  }

  const { data } = await query
  return data || []
}

// ============ STATS ============
export async function getMonthlyStats(userId: string) {
  const supabase = createClient()
  const now = new Date()
  
  // Current month bounds
  const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  
  // Previous month bounds
  const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString()
  const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59).toISOString()

  // Fetch all transactions from start of previous month to now
  const { data, error } = await supabase
    .from('transactions')
    .select('type, amount, created_at')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .gte('created_at', startOfPreviousMonth)

  const stats = {
    currentIncome: 0,
    currentExpense: 0,
    previousIncome: 0,
    previousExpense: 0,
  }

  if (error || !data) return stats

  data.forEach(tx => {
    const isCurrent = tx.created_at >= startOfCurrentMonth
    const amount = parseFloat(tx.amount) || 0
    
    if (isCurrent) {
      if (tx.type === 'IN') stats.currentIncome += amount
      else if (tx.type === 'OUT') stats.currentExpense += amount
    } else if (tx.created_at <= endOfPreviousMonth) {
      if (tx.type === 'IN') stats.previousIncome += amount
      else if (tx.type === 'OUT') stats.previousExpense += amount
    }
  })

  return stats
}

// ============ ASSETS ============
export async function getAssets(userId: string) {
  const supabase = createClient()
  const { data } = await supabase
    .from('assets')
    .select('*')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
  return data || []
}

// ============ GOALS ============
export async function getGoals(userId: string) {
  const supabase = createClient()
  const { data } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
  return data || []
}

// ============ HELPERS ============
export function formatCurrency(n: number, currency: string = 'IDR') {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(n)
}

export function getUnitLabel(category: string): string {
  switch (category) {
    case 'CRYPTO': return 'coin'
    case 'STOCK_IDX': return 'lot'
    case 'STOCK_US': return 'shares'
    case 'GOLD_GLOBAL': return 'troy oz'
    case 'GOLD_LOCAL': return 'gram'
    default: return 'unit'
  }
}

export function getCategoryBadge(category: string): { bg: string; text: string; label: string } {
  switch (category) {
    case 'CRYPTO': return { bg: 'bg-indigo-500/10', text: 'text-indigo-400', label: 'Crypto' }
    case 'STOCK_IDX': return { bg: 'bg-blue-500/10', text: 'text-blue-400', label: 'IDX Stock' }
    case 'STOCK_US': return { bg: 'bg-cyan-500/10', text: 'text-cyan-400', label: 'US Stock' }
    case 'GOLD_GLOBAL': return { bg: 'bg-amber-500/10', text: 'text-amber-400', label: 'Gold (Global)' }
    case 'GOLD_LOCAL': return { bg: 'bg-yellow-500/10', text: 'text-yellow-400', label: 'Gold (IDR)' }
    default: return { bg: 'bg-zinc-500/10', text: 'text-zinc-400', label: category }
  }
}

export function getWalletIcon(type: string): string {
  switch (type) {
    case 'BANK': return '🏦'
    case 'EWALLET': return '📱'
    case 'CASH': return '💵'
    case 'INVESTMENT': return '📊'
    default: return '💰'
  }
}
