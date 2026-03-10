import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { wallet_id, type, category, amount, description } = body;

    if (!wallet_id || !type || !category || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // 1. Fetch current wallet balance
    const { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('balance')
      .eq('id', wallet_id)
      .eq('user_id', user.id)
      .single();

    if (walletError || !wallet) {
      return NextResponse.json({ error: 'Wallet not found' }, { status: 404 });
    }

    // 2. Calculate new balance
    const currentBalance = parseFloat(wallet.balance) || 0;
    let newBalance = currentBalance;
    
    if (type === 'IN') {
      newBalance += numericAmount;
    } else if (type === 'OUT') {
      newBalance -= numericAmount;
    }

    // 3. Insert transaction
    const { data: tx, error: txError } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        wallet_id,
        type,
        category,
        amount: numericAmount,
        description,
      })
      .select()
      .single();

    if (txError) throw txError;

    // 4. Update wallet balance
    const { error: updateError } = await supabase
      .from('wallets')
      .update({ balance: newBalance })
      .eq('id', wallet_id);

    if (updateError) {
      // Rollback transaction isn't straightforward here without RPC, 
      // but logging error for now is standard for basic MVP operations.
      console.error('Wallet balance update failed natively', updateError);
      throw updateError;
    }

    return NextResponse.json({ success: true, transaction: tx, new_balance: newBalance });
  } catch (error) {
    console.error('Transaction error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
