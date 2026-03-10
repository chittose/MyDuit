import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { walletId } = await request.json()
  if (!walletId) return NextResponse.json({ error: 'Missing walletId' }, { status: 400 })

  // Since RLS for DELETE might be missing and silently fail, we directly do soft-delete
  const { error: softError } = await supabase
    .from('wallets')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', walletId)
    .eq('user_id', user.id)

  if (softError) {
    return NextResponse.json({ error: softError.message }, { status: 500 })
  }

  revalidatePath('/')
  revalidatePath('/wallets')
  return NextResponse.json({ success: true })
}
