'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function Header() {
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-borderLight">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/puzzles" className="text-title font-display font-semibold text-textPrimary hover:opacity-80 transition-opacity">
          MINI
        </Link>
        <nav className="flex items-center gap-8">
          {user ? (
            <>
              <Link href="/puzzles" className="text-body text-textSecondary hover:text-textPrimary transition-colors">
                Puzzles
              </Link>
              <Link href="/profile" className="text-body text-textSecondary hover:text-textPrimary transition-colors">
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="text-body text-textSecondary hover:text-textPrimary transition-colors"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-body text-textSecondary hover:text-textPrimary transition-colors">
                Sign In
              </Link>
              <Link 
                href="/signup" 
                className="px-5 py-2 bg-accent text-white rounded-apple text-body font-medium hover:bg-accentHover transition-all active:scale-98"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
