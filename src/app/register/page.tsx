import { signup, signInWithGoogle } from '../login/actions'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, UserPlus } from 'lucide-react'
import Link from 'next/link'

export default function RegisterPage({
  searchParams,
}: {
  searchParams: { error?: string; message?: string }
}) {
  return (
    <div className="flex bg-[#09090b] text-white min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="h-12 w-12 bg-white rounded-xl shadow-lg flex items-center justify-center mb-6">
            <TrendingUp className="text-black" size={24} />
          </div>
          <h1 className="text-xl font-medium tracking-tight">Create an Account</h1>
          <p className="text-sm text-zinc-400 mt-2">
            Start tracking your financial future today.
          </p>
        </div>

        <Card className="border-white/5 bg-[#18181b] shadow-2xl rounded-2xl">
          <CardContent className="pt-6 space-y-4">
            {searchParams?.error && (
              <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-md border border-red-500/20 text-center">
                {decodeURIComponent(searchParams.error)}
              </div>
            )}
            {searchParams?.message && (
              <div className="bg-emerald-500/10 text-emerald-400 text-sm p-3 rounded-md border border-emerald-500/20 text-center">
                {decodeURIComponent(searchParams.message)}
              </div>
            )}

            {/* Google OAuth - Form terpisah tanpa field required */}
            <form>
              <button
                formAction={signInWithGoogle}
                type="submit"
                className="w-full h-11 rounded-lg border border-white/10 bg-[#111] text-zinc-300 font-medium text-sm hover:bg-white/5 hover:text-white transition-colors inline-flex items-center justify-center"
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Sign up with Google
              </button>
            </form>

            <div className="relative py-1 flex items-center">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-xs text-zinc-500">OR</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            {/* Email/Password Register - Form terpisah */}
            <form className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300" htmlFor="full_name">Full Name</label>
                <Input id="full_name" name="full_name" type="text" placeholder="John Doe" required className="bg-[#111] border-white/5 focus-visible:ring-1 focus-visible:ring-white/20 h-11" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300" htmlFor="email">Email</label>
                <Input id="email" name="email" type="email" placeholder="m@example.com" required className="bg-[#111] border-white/5 focus-visible:ring-1 focus-visible:ring-white/20 h-11" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300" htmlFor="password">Password</label>
                <Input id="password" name="password" type="password" required className="bg-[#111] border-white/5 focus-visible:ring-1 focus-visible:ring-white/20 h-11" />
              </div>

              <button
                formAction={signup}
                type="submit"
                className="w-full h-11 rounded-lg bg-white text-black font-medium text-sm hover:bg-zinc-200 transition-colors inline-flex items-center justify-center"
              >
                <UserPlus className="mr-2 h-4 w-4" /> Create Account
              </button>
            </form>

            <div className="text-center text-sm pt-2">
              <span className="text-zinc-500">Already have an account? </span>
              <Link href="/login" className="text-white hover:underline transition-all">Sign in</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
