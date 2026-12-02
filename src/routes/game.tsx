import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from 'cn'
import { playerSchema } from '#/lib/player-schema'
import { AgarioGame } from '#/components/agario-game'

export const Route = createFileRoute('/game')({
  validateSearch: playerSchema,
  component: Game,
  ssr: false
})

function Game() {
  const { name } = Route.useSearch()

  return (
    <main className="relative min-h-screen bg-background">
      <AgarioGame name={name} />

      <Link
        to="/"
        aria-label="Volver"
        className={cn(
          buttonVariants({ variant: 'outline', size: 'icon' }),
          "absolute top-4 left-4 z-10"
        )}
      >
        <ArrowLeft />
      </Link>
    </main>
  )
}
