import { useEffect, useRef, useState } from "react"
import Phaser from "phaser"

interface AgarioGameProps {
    name: string
}

export const AgarioGame = ({ name }: AgarioGameProps) => {
    const hostRef = useRef<HTMLDivElement>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [scoreBoard, setScoreBoard] = useState<{ name: string; score: number }[]>([])

    useEffect(() => {
        let cancelled = false
        let game: Phaser.Game | null = null

        const boot = async () => {
            try {
                const { createGame } = await import('../game/create-game')
                if (cancelled || !hostRef.current) return
                game = createGame(hostRef.current, name)
                game.events.on('scoreboardUpdate', (newScoreBoard: { name: string; score: number }[]) => {
                    console.log('Scoreboard update received:', newScoreBoard)
                    if (!cancelled) {
                        const _scoreBoard = newScoreBoard.sort((a, b) => b.score - a.score).slice(0, 10)
                        setScoreBoard(_scoreBoard)
                    }
                })
            } catch (error) {
                if (!cancelled) {
                    console.log('Error al cargar el juego:', error)
                    setError('Error al cargar el juego. Por favor, inténtalo de nuevo más tarde.')
                }
            }
            finally {
                if (!cancelled) setLoading(false)
            }
        }

        void boot()

        return () => {
            cancelled = true
            if (game) {
                game.events.removeAllListeners()
                game.destroy(true)
            }
        }

    }, [name])

    return <main className="absolute w-screen h-screen inset-0 z-0 bg-white">
        <div ref={hostRef} className="w-full h-full inset-0"></div>
        {scoreBoard.length > 0 && <div className="absolute  top-4 right-4 z-10 bg-background/80 p-2 rounded-md">
            <h2 className="text-foreground font-bold mb-2">Tabla de puntuaciones</h2>
            <ul>
                {scoreBoard.map((entry, index) => (
                    <li key={index} className="text-foreground">
                        {entry.name}: {entry.score.toFixed(2)}
                    </li>
                ))}
            </ul>
        </div>}
        {loading && <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
            <span className="text-foreground text-lg">Cargando...</span>
        </div>}
        {error && <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
            <span className="text-foreground text-lg">{error}</span>
        </div>}
    </main>
}