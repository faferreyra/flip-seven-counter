import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Play, Plus, Sparkles, Trash2, Users } from 'lucide-react'
import { DEFAULT_TARGET_SCORE, PLAYER_COLORS } from '../lib/flip7'

interface SetupScreenProps {
  onStartGame: (playerNames: string[], targetScore: number) => void
}

const TARGET_PRESETS = [100, 150, 200, 300]

export function SetupScreen({ onStartGame }: SetupScreenProps) {
  const [players, setPlayers] = useState<string[]>([])
  const [inputValue, setInputValue] = useState('')
  const [targetScore, setTargetScore] = useState(DEFAULT_TARGET_SCORE)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleAddPlayer = () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return
    if (players.some((p) => p.toLowerCase() === trimmed.toLowerCase())) {
      setError('Ese jugador ya está en la lista')
      return
    }
    setPlayers((prev) => [...prev, trimmed])
    setInputValue('')
    setError(null)
    inputRef.current?.focus()
  }

  const handleRemove = (index: number) => {
    setPlayers((prev) => prev.filter((_, i) => i !== index))
    setError(null)
  }

  const handleMove = (index: number, direction: -1 | 1) => {
    const next = index + direction
    if (next < 0 || next >= players.length) return
    setPlayers((prev) => {
      const copy = [...prev]
      ;[copy[index], copy[next]] = [copy[next], copy[index]]
      return copy
    })
  }

  const handleStart = () => {
    const trimmedPending = inputValue.trim()
    const finalPlayers =
      trimmedPending && !players.some((p) => p.toLowerCase() === trimmedPending.toLowerCase())
        ? [...players, trimmedPending]
        : players

    if (finalPlayers.length < 2) {
      setError('Agrega al menos 2 jugadores para empezar')
      inputRef.current?.focus()
      return
    }

    onStartGame(finalPlayers, targetScore)
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-28 pt-6 animate-pop-in">
      {/* Hero Banner */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-[#14213d] p-6 text-[#f6f1e7] card-elevated">
        <div className="pointer-events-none absolute -right-6 -top-8 flex gap-2 opacity-20">
          <div className="h-28 w-20 -rotate-12 rounded-2xl bg-[#e63946]" />
          <div className="h-28 w-20 rotate-6 rounded-2xl bg-[#ffb703]" />
          <div className="h-28 w-20 rotate-12 rounded-2xl bg-[#2a9d8f]" />
        </div>
        <div className="relative">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-[#ffb703]">
            <Sparkles className="h-3.5 w-3.5" />
            CONTADOR OFICIAL DE MESA
          </div>
          <h1 className="text-3xl font-black tracking-tight">Nueva partida de Flip 7</h1>
          <p className="mt-1.5 text-sm text-[#f6f1e7]/75">
            Ingresá los nombres en orden de mesa. Llevá el estado de cada ronda y contá las cartas
            jugador por jugador.
          </p>
        </div>
      </div>

      {/* Add Player Form */}
      <section className="rounded-3xl bg-white p-5 ring-1 ring-[#14213d]/8 card-elevated">
        <div className="mb-3 flex items-center justify-between">
          <label
            htmlFor="player-name-input"
            className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#14213d]/70"
          >
            <Users className="h-4 w-4 text-[#2a9d8f]" />
            Jugadores ({players.length})
          </label>
          {players.length > 0 && (
            <span className="text-xs font-medium text-[#14213d]/50">Orden de turno</span>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleAddPlayer()
          }}
          className="flex gap-2"
        >
          <input
            ref={inputRef}
            id="player-name-input"
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value)
              if (error) setError(null)
            }}
            placeholder="Nombre del jugador..."
            maxLength={24}
            autoComplete="off"
            className="h-12 flex-1 rounded-2xl border-2 border-[#14213d]/12 bg-[#faf7f2] px-4 text-base font-semibold text-[#14213d] placeholder:font-normal placeholder:text-[#14213d]/35 focus:border-[#2a9d8f] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[#14213d] px-4 text-sm font-bold text-white transition hover:bg-[#1d3557] active:scale-95 disabled:opacity-35"
          >
            <Plus className="h-5 w-5" />
            <span>Agregar</span>
          </button>
        </form>

        {error && (
          <p className="mt-2.5 text-xs font-semibold text-[#e63946]" role="alert">
            {error}
          </p>
        )}

        {/* Player list */}
        {players.length === 0 ? (
          <div className="mt-5 rounded-2xl border-2 border-dashed border-[#14213d]/12 bg-[#faf7f2]/60 px-4 py-7 text-center">
            <p className="text-sm font-semibold text-[#14213d]/60">
              Todavía no agregaste jugadores
            </p>
            <p className="mt-1 text-xs text-[#14213d]/45">
              Escribí un nombre arriba y tocá &ldquo;Agregar&rdquo; (mínimo 2 jugadores)
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
            {players.map((name, index) => {
              const color = PLAYER_COLORS[index % PLAYER_COLORS.length]
              return (
                <li
                  key={`${name}-${index}`}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-[#faf7f2] px-3 py-2.5 ring-1 ring-[#14213d]/8 animate-pop-in"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white shadow-xs"
                      style={{ backgroundColor: color }}
                    >
                      {name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-[#14213d]">{name}</p>
                      {index === 0 && (
                        <span className="text-[11px] font-semibold text-[#2a9d8f]">
                          Reparte en Ronda 1
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMove(index, -1)}
                      disabled={index === 0}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#14213d]/55 hover:bg-white hover:text-[#14213d] disabled:opacity-25"
                      aria-label={`Subir a ${name}`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(index, 1)}
                      disabled={index === players.length - 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#14213d]/55 hover:bg-white hover:text-[#14213d] disabled:opacity-25"
                      aria-label={`Bajar a ${name}`}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(index)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#14213d]/45 hover:bg-[#e63946]/10 hover:text-[#e63946]"
                      aria-label={`Quitar a ${name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Target Score */}
      <section className="mt-4 rounded-3xl bg-white p-5 ring-1 ring-[#14213d]/8 card-elevated">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-extrabold uppercase tracking-wider text-[#14213d]/70">
            Puntaje para ganar
          </span>
          <span className="font-mono text-sm font-bold text-[#14213d] tabular-nums">
            {targetScore} pts
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {TARGET_PRESETS.map((preset) => {
            const active = targetScore === preset
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setTargetScore(preset)}
                className={`h-11 rounded-2xl font-mono text-sm font-bold transition active:scale-95 ${
                  active
                    ? 'bg-[#14213d] text-[#ffb703] shadow-sm'
                    : 'bg-[#faf7f2] text-[#14213d]/70 ring-1 ring-[#14213d]/10 hover:bg-[#f1eadc]'
                }`}
              >
                {preset}
              </button>
            )
          })}
        </div>
      </section>

      {/* Sticky Start CTA */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#14213d]/10 bg-[#f6f1e7]/95 backdrop-blur-md safe-bottom">
        <div className="mx-auto max-w-xl px-4 pt-3">
          <button
            type="button"
            onClick={handleStart}
            disabled={players.length + (inputValue.trim() ? 1 : 0) < 2}
            className="flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#e63946] text-base font-extrabold text-white shadow-lg shadow-[#e63946]/25 transition hover:bg-[#d62839] active:scale-[0.98] disabled:bg-[#14213d]/20 disabled:text-[#14213d]/45 disabled:shadow-none"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Comenzar partida</span>
          </button>
        </div>
      </div>
    </div>
  )
}
