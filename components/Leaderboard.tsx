'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

interface LeaderboardEntry {
  solve_time: number
  profiles: {
    username: string
  }
  created_at: string
}

interface LeaderboardProps {
  puzzleId: string
}

export default function Leaderboard({ puzzleId }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data, error } = await supabase
          .from('solves')
          .select(`
            solve_time,
            created_at,
            profiles!inner(username)
          `)
          .eq('puzzle_id', puzzleId)
          .order('solve_time', { ascending: true })
          .limit(50)

        if (error) {
          console.error('Error fetching leaderboard:', error)
        } else {
          // Transform data to match our interface (profiles is an array but we need the first item)
          const transformedData = (data || []).map((entry: any) => ({
            solve_time: entry.solve_time,
            created_at: entry.created_at,
            profiles: Array.isArray(entry.profiles) ? entry.profiles[0] : entry.profiles
          }))
          setEntries(transformedData as LeaderboardEntry[])
        }
      } catch (err) {
        console.error('Error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [puzzleId])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="bg-surface border border-borderLight rounded-apple-lg p-8 shadow-soft">
        <h2 className="text-title font-display font-semibold mb-6 text-textPrimary">Leaderboard</h2>
        <div className="text-body text-textSecondary">Loading...</div>
      </div>
    )
  }

  return (
    <div className="bg-surface border border-borderLight rounded-apple-lg p-6 lg:p-8 shadow-soft">
      <h2 className="text-title font-display font-semibold mb-8 text-textPrimary">Leaderboard</h2>
      {entries.length === 0 ? (
        <p className="text-body text-textSecondary">No times yet. Be the first to complete this puzzle!</p>
      ) : (
        <div className="space-y-1">
          <div className="grid grid-cols-3 gap-4 pb-4 mb-4 border-b border-borderLight text-body font-semibold text-textSecondary">
            <div>Rank</div>
            <div>Username</div>
            <div>Time</div>
          </div>
          {entries.map((entry, index) => (
            <div key={index} className="grid grid-cols-3 gap-4 py-3 text-body text-textPrimary hover:bg-backgroundSection rounded-apple px-2 -mx-2 transition-colors">
              <div className="font-medium text-textSecondary">#{index + 1}</div>
              <div>{entry.profiles.username}</div>
              <div className="font-semibold">{formatTime(entry.solve_time)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
