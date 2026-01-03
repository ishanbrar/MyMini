'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/puzzles')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-headline font-display font-semibold mb-3 text-textPrimary">Welcome back</h1>
          <p className="text-body text-textSecondary">Sign in to continue</p>
        </div>
        <div className="bg-surface border border-borderLight rounded-apple-lg p-8 lg:p-10 shadow-soft">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-surface border border-borderLight rounded-apple text-body text-textPrimary placeholder-textTertiary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
              />
            </div>
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-surface border border-borderLight rounded-apple text-body text-textPrimary placeholder-textTertiary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
              />
            </div>
            {error && (
              <div className="text-caption text-red-600 bg-red-50 border border-red-200 rounded-apple px-4 py-3">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-white py-3 px-6 rounded-apple text-body font-medium hover:bg-accentHover disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-98"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="mt-6 text-center text-body text-textSecondary">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-accent hover:text-accentHover font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
