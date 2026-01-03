import AuthGuard from '@/components/AuthGuard'
import PuzzleGame from '@/components/PuzzleGame'

export default function PuzzlePage({ params }: { params: { puzzleId: string } }) {
  return (
    <AuthGuard>
      <PuzzleGame puzzleId={params.puzzleId} />
    </AuthGuard>
  )
}

