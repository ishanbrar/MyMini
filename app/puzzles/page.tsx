import AuthGuard from '@/components/AuthGuard'
import PuzzlesList from '@/components/PuzzlesList'

export default function PuzzlesPage() {
  return (
    <AuthGuard>
      <PuzzlesList />
    </AuthGuard>
  )
}
