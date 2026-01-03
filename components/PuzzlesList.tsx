'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import LeaderboardModal from './LeaderboardModal'

interface PuzzleSolve {
  puzzle_id: string
  solve_time: number
  created_at: string
}

interface PuzzleStats {
  averageTime: number | null
  solveCount: number
}

export default function PuzzlesList() {
  const [puzzles, setPuzzles] = useState<string[]>([])
  const [solves, setSolves] = useState<Record<string, PuzzleSolve>>({})
  const [puzzleStats, setPuzzleStats] = useState<Record<string, PuzzleStats>>({})
  const [loading, setLoading] = useState(true)
  const [selectedPuzzleId, setSelectedPuzzleId] = useState<string | null>(null)
  const [selectedPuzzleTitle, setSelectedPuzzleTitle] = useState<string>('')

  useEffect(() => {
    // Fetch list of puzzles from API route
    fetch('/api/puzzles')
      .then(res => res.json())
      .then(async (data) => {
        const puzzleList = data.puzzles || []
        setPuzzles(puzzleList)
        
        // Fetch statistics for all puzzles
        const statsMap: Record<string, PuzzleStats> = {}
        for (const puzzle of puzzleList) {
          const puzzleId = puzzle.replace('.puz', '')
          const { data: solvesData, error } = await supabase
            .from('solves')
            .select('solve_time')
            .eq('puzzle_id', puzzleId)
          
          if (!error && solvesData && solvesData.length > 0) {
            const totalTime = solvesData.reduce((sum: number, solve: any) => sum + solve.solve_time, 0)
            const averageTime = Math.round(totalTime / solvesData.length)
            statsMap[puzzleId] = {
              averageTime,
              solveCount: solvesData.length
            }
          } else {
            statsMap[puzzleId] = {
              averageTime: null,
              solveCount: 0
            }
          }
        }
        setPuzzleStats(statsMap)
        
        // Fetch user's solves
        return supabase.auth.getUser()
      })
      .then(async (userResult) => {
        if (userResult.data.user) {
          // Fetch all solves for this user
          const { data: solvesData } = await supabase
            .from('solves')
            .select('puzzle_id, solve_time, created_at')
            .eq('user_id', userResult.data.user.id)
            .order('created_at', { ascending: false })
          
          if (solvesData) {
            // Create a map of puzzle_id to solve (keep only the best/first solve per puzzle)
            const solvesMap: Record<string, PuzzleSolve> = {}
            solvesData.forEach((solve: PuzzleSolve) => {
              if (!solvesMap[solve.puzzle_id] || solve.solve_time < solvesMap[solve.puzzle_id].solve_time) {
                solvesMap[solve.puzzle_id] = solve
              }
            })
            setSolves(solvesMap)
          }
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching puzzles:', err)
        setLoading(false)
      })
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleLeaderboardClick = (e: React.MouseEvent, puzzleId: string, puzzleTitle: string) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedPuzzleId(puzzleId)
    setSelectedPuzzleTitle(puzzleTitle)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-headline font-display font-semibold mb-12 text-textPrimary">Puzzles</h1>
          <div className="text-body text-textSecondary">Loading puzzles...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-headline font-display font-semibold mb-12 text-textPrimary">Puzzles</h1>
        {puzzles.length === 0 ? (
          <div className="bg-surface border border-borderLight rounded-apple-lg p-12 text-center shadow-soft">
            <p className="text-body text-textSecondary">No puzzles available. Add .puz files to the /public/puzzles/ directory.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {puzzles.map((puzzle) => {
              const puzzleId = puzzle.replace('.puz', '')
              const solve = solves[puzzleId]
              const isSolved = !!solve
              const stats = puzzleStats[puzzleId] || { averageTime: null, solveCount: 0 }
              const puzzleTitle = puzzleId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
              
              return (
                <div
                  key={puzzle}
                  className="group bg-surface border border-borderLight rounded-apple-lg p-6 hover:shadow-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-98 flex flex-col"
                >
                  <Link href={`/puzzles/${puzzleId}`} className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <h2 className="text-title font-display font-semibold text-textPrimary group-hover:text-accent transition-colors">
                        {puzzleTitle}
                      </h2>
                      {isSolved && (
                        <span className="text-xl ml-3 flex-shrink-0">✅</span>
                      )}
                    </div>
                    {isSolved ? (
                      <div className="flex items-center gap-2 text-caption font-medium text-textSecondary mb-4">
                        <span>Your time: {formatTime(solve.solve_time)}</span>
                      </div>
                    ) : (
                      <p className="text-body text-textSecondary mb-4">Click to play</p>
                    )}
                    {stats.averageTime !== null && (
                      <div className="text-caption font-medium text-textSecondary mb-4">
                        Avg time: {formatTime(stats.averageTime)} ({stats.solveCount} {stats.solveCount === 1 ? 'solve' : 'solves'})
                      </div>
                    )}
                  </Link>
                  <button
                    onClick={(e) => handleLeaderboardClick(e, puzzleId, puzzleTitle)}
                    className="mt-4 w-full text-body font-medium text-accent hover:text-accentHover transition-colors py-2 border-t border-borderLight pt-4"
                  >
                    View Leaderboard
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
      {selectedPuzzleId && (
        <LeaderboardModal
          puzzleId={selectedPuzzleId}
          puzzleTitle={selectedPuzzleTitle}
          isOpen={!!selectedPuzzleId}
          onClose={() => setSelectedPuzzleId(null)}
        />
      )}
    </div>
  )
}
