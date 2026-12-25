import { Download, RotateCcw, Trophy } from 'lucide-react'
import type { GamePhase } from '../lib/flip7'

interface HeaderProps {
  phase: GamePhase
  roundNumber: number
  targetScore: number
  canInstall: boolean
  onInstall: () => void
  onOpenScoreboard: () => void
  onRequestNewGame: () => void
}

export function Header({
  phase,
  roundNumber,
  targetScore,
  canInstall,
  onInstall,
  onOpenScoreboard,
  onRequestNewGame,
}: HeaderProps) {
  const isPlaying = phase !== 'setup'

  return (
    <header className="sticky top-0 z-30 border-b border-[#14213d]/10 bg-[#f6f1e7]/90 backdrop-blur-md safe-top">
      <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#14213d] font-black text-[#ffb703] shadow-sm">
            <span className="text-lg leading-none">7</span>
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#e63946] ring-2 ring-[#f6f1e7]" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-[#14213d]">
                Flip 7
              </span>
              {isPlaying && (
                <span className="rounded-full bg-[#14213d]/8 px-2 py-0.5 text-[11px] font-bold text-[#14213d]/75">
                  Meta {targetScore}
                </span>
              )}
            </div>
            {isPlaying && (
              <p className="text-xs font-medium text-[#14213d]/60">
                {phase === 'round' && `Ronda ${roundNumber} en juego`}
                {phase === 'scoring' && `Conteo de cartas`}
                {phase === 'game-over' && `Partida terminada`}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {canInstall && (
            <button
              type="button"
              onClick={onInstall}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#2a9d8f]/15 px-3 text-xs font-bold text-[#1b6e64] transition active:scale-95"
              title="Instalar app"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Instalar</span>
            </button>
          )}

          {isPlaying && (
            <>
              <button
                type="button"
                onClick={onOpenScoreboard}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-[#14213d] ring-1 ring-[#14213d]/12 transition hover:bg-[#14213d]/5 active:scale-95"
              >
                <Trophy className="h-3.5 w-3.5 text-[#e76f51]" />
                <span>Tabla</span>
              </button>

              <button
                type="button"
                onClick={onRequestNewGame}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#14213d]/70 ring-1 ring-[#14213d]/12 transition hover:text-[#e63946] active:scale-95"
                title="Nueva partida"
                aria-label="Nueva partida"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
