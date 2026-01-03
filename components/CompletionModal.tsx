'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'

interface CompletionModalProps {
  solveTime: number
  puzzleId: string
  onClose: () => void
  onSubmitted: () => void
}

export default function CompletionModal({ solveTime, puzzleId, onClose, onSubmitted }: CompletionModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setError('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setError('You must be logged in to submit')
        setSubmitting(false)
        return
      }

      const { error: insertError } = await supabase
        .from('solves')
        .insert([{
          user_id: user.id,
          puzzle_id: puzzleId,
          solve_time: solveTime
        }])

      if (insertError) {
        setError(insertError.message)
        setSubmitting(false)
      } else {
        onSubmitted()
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit')
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 30
          }}
          className="bg-surface border border-borderLight rounded-apple-lg p-8 lg:p-10 max-w-md w-full shadow-large"
        >
          <h2 className="text-headline font-display font-semibold mb-4 text-textPrimary">Puzzle Complete!</h2>
          <p className="text-body text-textSecondary mb-8">
            You completed the puzzle in <span className="font-semibold text-textPrimary">{formatTime(solveTime)}</span>
          </p>
          {error && (
            <div className="text-caption text-red-600 bg-red-50 border border-red-200 rounded-apple px-4 py-3 mb-6">
              {error}
            </div>
          )}
          <div className="flex gap-4">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-accent text-white py-3 px-6 rounded-apple text-body font-medium hover:bg-accentHover disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-98"
            >
              {submitting ? 'Submitting...' : 'Submit to Leaderboard'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-surface border border-borderLight text-textPrimary py-3 px-6 rounded-apple text-body font-medium hover:bg-backgroundSection transition-all active:scale-98"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
