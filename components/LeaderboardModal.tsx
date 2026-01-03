'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'

interface LeaderboardEntry {
  solve_time: number
  profiles: {
    username: string
  }
  created_at: string
}

interface LeaderboardModalProps {
  puzzleId: string
  puzzleTitle: string
  isOpen: boolean
  onClose: () => void
}

export default function LeaderboardModal({ puzzleId, puzzleTitle, isOpen, onClose }: LeaderboardModalProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isOpen) return

    const fetchLeaderboard = async () => {
      setLoading(true)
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
  }, [puzzleId, isOpen])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30
            }}
            className="bg-surface border border-borderLight rounded-apple-lg p-6 lg:p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-large"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline font-display font-semibold text-textPrimary">{puzzleTitle} Leaderboard</h2>
              <button
                onClick={onClose}
                className="text-textSecondary hover:text-textPrimary transition-colors text-body font-medium"
              >
                ✕
              </button>
            </div>
            {loading ? (
              <div className="text-body text-textSecondary">Loading...</div>
            ) : entries.length === 0 ? (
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
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

