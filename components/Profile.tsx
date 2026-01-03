'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function Profile() {
  const [username, setUsername] = useState('')
  const [originalUsername, setOriginalUsername] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [stats, setStats] = useState({
    totalPuzzlesSolved: 0,
    averageSolveTime: 0
  })
  const router = useRouter()

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push('/login')
          return
        }

        setUserId(user.id)

        // Fetch profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', user.id)
          .single()

        if (profileError) {
          console.error('Error fetching profile:', profileError)
          setError('Failed to load profile')
        } else if (profile) {
          setUsername(profile.username || '')
          setOriginalUsername(profile.username || '')
        }

        // Fetch user's solve statistics
        const { data: solves, error: solvesError } = await supabase
          .from('solves')
          .select('puzzle_id, solve_time')
          .eq('user_id', user.id)

        if (!solvesError && solves && solves.length > 0) {
          const uniquePuzzles = new Set(solves.map((s: any) => s.puzzle_id))
          const totalPuzzlesSolved = uniquePuzzles.size
          const totalTime = solves.reduce((sum: number, solve: any) => sum + solve.solve_time, 0)
          const averageSolveTime = Math.round(totalTime / solves.length)

          setStats({
            totalPuzzlesSolved,
            averageSolveTime
          })
        }
      } catch (err) {
        console.error('Error:', err)
        setError('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [router])

  const handleSave = async () => {
    if (!userId) return

    setSaving(true)
    setError('')
    setSuccess('')

    // Validate username
    const trimmedUsername = username.trim()
    if (!trimmedUsername) {
      setError('Username cannot be empty')
      setSaving(false)
      return
    }

    if (trimmedUsername === originalUsername) {
      setSaving(false)
      return
    }

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ username: trimmedUsername })
        .eq('id', userId)

      if (updateError) {
        setError(updateError.message || 'Failed to update username')
      } else {
        setOriginalUsername(trimmedUsername)
        setSuccess('Username updated successfully!')
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update username')
    } finally {
      setSaving(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-headline font-display font-semibold mb-12 text-textPrimary">Profile</h1>
          <div className="text-body text-textSecondary">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-16 px-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-headline font-display font-semibold mb-12 text-textPrimary">Profile</h1>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-surface border border-borderLight rounded-apple-lg p-6 shadow-soft">
            <h2 className="text-title font-display font-semibold mb-4 text-textPrimary">Total Puzzles Solved</h2>
            <p className="text-headline font-display font-bold text-accent">{stats.totalPuzzlesSolved}</p>
          </div>
          <div className="bg-surface border border-borderLight rounded-apple-lg p-6 shadow-soft">
            <h2 className="text-title font-display font-semibold mb-4 text-textPrimary">Average Solve Time</h2>
            <p className="text-headline font-display font-bold text-accent">
              {stats.averageSolveTime > 0 ? formatTime(stats.averageSolveTime) : 'N/A'}
            </p>
          </div>
        </div>

        {/* Username Editor */}
        <div className="bg-surface border border-borderLight rounded-apple-lg p-6 lg:p-8 shadow-soft">
          <h2 className="text-title font-display font-semibold mb-6 text-textPrimary">Edit Username</h2>
          
          {error && (
            <div className="mb-4 text-caption text-red-600 bg-red-50 border border-red-200 rounded-apple px-4 py-3">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-4 text-caption text-green-600 bg-green-50 border border-green-200 rounded-apple px-4 py-3">
              {success}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-body font-medium text-textPrimary mb-2">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-surface border border-borderLight rounded-apple text-body text-textPrimary placeholder-textTertiary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                placeholder="Enter your username"
              />
            </div>
            <button
              onClick={handleSave}
              disabled={saving || username.trim() === originalUsername}
              className="px-6 py-3 bg-accent text-white rounded-apple text-body font-medium hover:bg-accentHover disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-98"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

