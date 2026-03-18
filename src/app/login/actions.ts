'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { headers } from 'next/headers'

export async function login(formData: FormData) {
  const supabase = createClient()
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)
  if (error) {
    redirect('/login?error=Invalid login credentials')
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function signup(formData: FormData) {
  const supabase = createClient()
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('full_name') as string

  const { data: signUpData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      }
    }
  })

  if (error) {
    let errorMessage = error.message
    // Intercept Supabase's default message for duplicate emails
    if (error.message === 'Could not create user account. Email might be in use.') {
      errorMessage = 'Email sudah terdaftar. Silakan Sign In.'
    } else if (error.status === 429) {
      errorMessage = 'Terlalu banyak permintaan pembuatan akun. Silakan coba lagi nanti.'
    }
    redirect(`/register?error=${encodeURIComponent(errorMessage)}`)
  }

  // Supabase returns a user with empty identities when email confirmation
  // is enabled and the email is already registered
  if (signUpData?.user?.identities?.length === 0) {
    redirect('/register?error=' + encodeURIComponent('Email sudah terdaftar. Silakan login.'))
  }

  // Jika Supabase diset membutuhkan konfirmasi email (session = null)
  if (!signUpData?.session) {
    redirect('/register?message=' + encodeURIComponent('Registrasi berhasil! Silakan cek email Anda untuk verifikasi. (Cek juga folder Spam)'))
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function signInWithGoogle() {
  const supabase = createClient()
  const origin = headers().get('origin')

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    return redirect(`/login?error=${encodeURIComponent(error.message)}`)
  }

  if (data?.url) {
    redirect(data.url) // Arahkan pengguna ke halaman OAuth Google
  }
}
