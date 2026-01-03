'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence } from 'framer-motion'
import { Crossword, CrosswordImperative } from '@jaredreisinger/react-crossword'
import { supabase } from '@/lib/supabase'
import CompletionModal from './CompletionModal'
import Leaderboard from './Leaderboard'

interface PuzzleGameProps {
  puzzleId: string
}

export default function PuzzleGame({ puzzleId }: PuzzleGameProps) {
  const [puzzleData, setPuzzleData] = useState<any>(null)
  const [crosswordData, setCrosswordData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [solveTime, setSolveTime] = useState<number | null>(null)
  const [showCompletionModal, setShowCompletionModal] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [timer, setTimer] = useState(0)
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const completionCheckedRef = useRef(false)
  const crosswordRef = useRef<CrosswordImperative>(null)
  const router = useRouter()

  useEffect(() => {
    fetch(`/api/puzzle/${puzzleId}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          console.error('Error:', data.error)
          router.push('/puzzles')
          return
        }
        setPuzzleData(data)
        setCrosswordData(data.crosswordData)
        setLoading(false)
        completionCheckedRef.current = false
      })
      .catch(err => {
        console.error('Error fetching puzzle:', err)
        router.push('/puzzles')
      })
  }, [puzzleId, router])

  useEffect(() => {
    if (startTime !== null && !timerIntervalRef.current) {
      timerIntervalRef.current = setInterval(() => {
        setTimer(Math.floor((Date.now() - startTime) / 1000))
      }, 100)
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
    }
  }, [startTime])

  // Handle keyboard navigation like NYT Games
  useEffect(() => {
    if (!crosswordData) return

    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle if crossword input is focused
      const activeElement = document.activeElement as HTMLElement
      if (!activeElement || !activeElement.classList.contains('react-crossword-cell-input')) {
        return
      }

      const grid = document.querySelector('.react-crossword-grid')
      if (!grid) return

      // Get all input cells in order
      const allCells = Array.from(grid.querySelectorAll('.react-crossword-cell-input')) as HTMLInputElement[]
      const currentIndex = allCells.indexOf(activeElement as HTMLInputElement)
      
      if (currentIndex === -1) return

      const size = crosswordData.size?.cols || 5
      const rows = crosswordData.size?.rows || 5

      if (e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        
        // Move to next row (same column) - ENTER goes down
        const currentRow = Math.floor(currentIndex / size)
        const currentCol = currentIndex % size
        let nextRow = currentRow + 1
        
        // Find next valid cell in the same column
        while (nextRow < rows) {
          const nextIndex = nextRow * size + currentCol
          if (nextIndex < allCells.length && allCells[nextIndex] && !allCells[nextIndex].disabled) {
            allCells[nextIndex].focus()
            allCells[nextIndex].select()
            return
          }
          nextRow++
        }
        // If we reached the bottom, wrap to top
        nextRow = 0
        while (nextRow <= currentRow) {
          const nextIndex = nextRow * size + currentCol
          if (nextIndex < allCells.length && allCells[nextIndex] && !allCells[nextIndex].disabled) {
            allCells[nextIndex].focus()
            allCells[nextIndex].select()
            return
          }
          nextRow++
        }
      } else if (e.key === 'Tab') {
        e.preventDefault()
        e.stopPropagation()
        
        // Move to next column (same row) - TAB goes right
        const currentRow = Math.floor(currentIndex / size)
        const currentCol = currentIndex % size
        let nextCol = currentCol + 1
        
        // Find next valid cell in the same row
        while (nextCol < size) {
          const nextIndex = currentRow * size + nextCol
          if (nextIndex < allCells.length && allCells[nextIndex] && !allCells[nextIndex].disabled) {
            allCells[nextIndex].focus()
            allCells[nextIndex].select()
            return
          }
          nextCol++
        }
        // If we reached the end, wrap to start
        nextCol = 0
        while (nextCol <= currentCol) {
          const nextIndex = currentRow * size + nextCol
          if (nextIndex < allCells.length && allCells[nextIndex] && !allCells[nextIndex].disabled) {
            allCells[nextIndex].focus()
            allCells[nextIndex].select()
            return
          }
          nextCol++
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [crosswordData])

  const handleCellChange = () => {
    if (startTime === null) {
      setStartTime(Date.now())
    }
  }

  const handleCrosswordCorrect = (isCorrect: boolean) => {
    if (isCorrect && startTime !== null && !solveTime && !completionCheckedRef.current) {
      completionCheckedRef.current = true
      const endTime = Date.now()
      const timeInSeconds = Math.floor((endTime - startTime) / 1000)
      setSolveTime(timeInSeconds)
      setShowCompletionModal(true)
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
    } else if (!isCorrect) {
      completionCheckedRef.current = false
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
        <div className="max-w-7xl mx-auto">
          <div className="text-body text-textSecondary">Loading puzzle...</div>
        </div>
      </div>
    )
  }

  if (!crosswordData) {
    return (
      <div className="min-h-screen bg-background py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-body text-red-600">Puzzle not found</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-headline font-display font-semibold mb-2 text-textPrimary">{puzzleData.title}</h1>
          <p className="text-body text-textSecondary">By {puzzleData.author}</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-borderLight">
          <button
            onClick={() => setShowLeaderboard(false)}
            className={`px-6 py-3 text-body font-medium relative ${
              !showLeaderboard 
                ? 'text-textPrimary' 
                : 'text-textSecondary hover:text-textPrimary'
            } transition-colors`}
          >
            Play
            {!showLeaderboard && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-textPrimary" />
            )}
          </button>
          <button
            onClick={() => setShowLeaderboard(true)}
            className={`px-6 py-3 text-body font-medium relative ${
              showLeaderboard 
                ? 'text-textPrimary' 
                : 'text-textSecondary hover:text-textPrimary'
            } transition-colors`}
          >
            Leaderboard
            {showLeaderboard && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-textPrimary" />
            )}
          </button>
        </div>

        {!showLeaderboard ? (
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Crossword Grid */}
            <div className="flex-1 flex justify-center">
              <div className="bg-surface border border-borderLight rounded-apple-lg p-8 lg:p-12 shadow-soft max-w-2xl w-full">
                <div className="mb-6 flex justify-between items-center">
                  <div className="text-body font-medium text-textPrimary">
                    Time: <span className="font-semibold">{formatTime(timer)}</span>
                  </div>
                </div>
                <div className="flex justify-center">
                  <Crossword
                    ref={crosswordRef}
                    data={crosswordData}
                    onCellChange={handleCellChange}
                    onCrosswordCorrect={handleCrosswordCorrect}
                    theme={{
                      gridBackground: '#FFFFFF',
                      cellBackground: '#FFFFFF',
                      cellBorder: '#E8E8ED',
                      textColor: '#1D1D1F',
                      numberColor: '#86868B',
                      focusBackground: '#0066CC',
                      highlightBackground: '#E8F2FF',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Clues */}
            <div className="w-full lg:w-96">
              <div className="bg-surface border border-borderLight rounded-apple-lg p-6 lg:p-8 sticky top-24 shadow-soft">
                <h2 className="text-title font-display font-semibold mb-6 text-textPrimary">Across</h2>
                <div className="space-y-4 mb-10 max-h-64 overflow-y-auto custom-scrollbar-hidden">
                  {Object.entries(crosswordData.across || {})
                    .sort(([a], [b]) => parseInt(a) - parseInt(b))
                    .map(([num, clue]: [string, any]) => (
                      <div key={num} className="text-body text-textPrimary">
                        <span className="font-semibold text-textSecondary">{num}.</span>{' '}
                        <span className="font-light">{clue.clue}</span>
                      </div>
                    ))}
                </div>
                <h2 className="text-title font-display font-semibold mb-6 text-textPrimary">Down</h2>
                <div className="space-y-4 max-h-64 overflow-y-auto custom-scrollbar-hidden">
                  {Object.entries(crosswordData.down || {})
                    .sort(([a], [b]) => parseInt(a) - parseInt(b))
                    .map(([num, clue]: [string, any]) => (
                      <div key={num} className="text-body text-textPrimary">
                        <span className="font-semibold text-textSecondary">{num}.</span>{' '}
                        <span className="font-light">{clue.clue}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <Leaderboard puzzleId={puzzleId} />
        )}

        <AnimatePresence>
          {showCompletionModal && solveTime !== null && (
            <CompletionModal
              solveTime={solveTime}
              puzzleId={puzzleId}
              onClose={() => setShowCompletionModal(false)}
              onSubmitted={() => {
                setShowCompletionModal(false)
                setShowLeaderboard(true)
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
