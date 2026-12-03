import { useEffect, useRef, useState } from "react"
import Phaser from "phaser"

interface AgarioGameProps {
    name: string
}

export const AgarioGame = ({ name }: AgarioGameProps) => {
    const hostRef = useRef<HTMLDivElement>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        let game: Phaser.Game | null = null

        const boot = async () => {
            try {
                const { createGame } = await import('../game/create-game')
                if (cancelled || !hostRef.current) return
                game = createGame(hostRef.current, name)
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
                game.destroy(true)
            }
        }

    }, [name])

    return <main className="absolute w-screen h-screen inset-0 z-0 bg-white">
        <div ref={hostRef} className="w-full h-full inset-0"></div>
        {loading && <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
            <span className="text-foreground text-lg">Cargando...</span>
        </div>}
        {error && <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
            <span className="text-foreground text-lg">{error}</span>
        </div>}
    </main>
}