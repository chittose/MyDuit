'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function updateProfileAction(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const full_name = formData.get('full_name') as string
  const currency_preference = formData.get('currency_preference') as string

  await supabase
    .from('profiles')
    .update({ full_name, currency_preference })
    .eq('id', user.id)

  revalidatePath('/', 'layout')
  revalidatePath('/wallets')
  revalidatePath('/portfolio')
  revalidatePath('/transactions')
  revalidatePath('/goals')
  revalidatePath('/settings')
  redirect('/settings?success=Profile updated successfully')
}
