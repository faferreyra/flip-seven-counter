import { useState } from 'react'
import { BookOpen, Crown, History, Pencil, Trophy, X } from 'lucide-react'
import {
  FLIP_SEVEN_BONUS,
  getStandings,
  type CompletedRound,
  type Player,
} from '../lib/flip7'

interface ScoreboardModalProps {
  open: boolean
  players: Player[]
  rounds: CompletedRound[]
  targetScore: number
  onClose: () => void
  onEditRound: (roundNumber: number) => void
}

type Tab = 'standings' | 'history' | 'rules'

export function ScoreboardModal({
  open,
  players,
  rounds,
  targetScore,
  onClose,
  onEditRound,
}: ScoreboardModalProps) {
  const [tab, setTab] = useState<Tab>('standings')

  if (!open) return null

  const standings = getStandings(players, rounds)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#14213d]/55 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-[#f6f1e7] shadow-2xl sm:rounded-3xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#14213d]/10 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#e76f51]" />
            <h2 className="text-lg font-black text-[#14213d]">Tabla de partida</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f6f1e7] text-[#14213d] active:scale-95"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-[#14213d]/10 bg-white px-4 pb-3 pt-2">
          <button
            type="button"
            onClick={() => setTab('standings')}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              tab === 'standings'
                ? 'bg-[#14213d] text-[#ffb703]'
                : 'bg-[#f6f1e7] text-[#14213d]/70'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Posiciones</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              tab === 'history'
                ? 'bg-[#14213d] text-[#ffb703]'
                : 'bg-[#f6f1e7] text-[#14213d]/70'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Rondas ({rounds.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('rules')}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              tab === 'rules'
                ? 'bg-[#14213d] text-[#ffb703]'
                : 'bg-[#f6f1e7] text-[#14213d]/70'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Reglas</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 safe-bottom">
          {tab === 'standings' && (
            <div className="space-y-2.5">
              {standings.map((item) => {
                const progress = Math.min(100, Math.round((item.total / targetScore) * 100))
                return (
                  <div
                    key={item.player.id}
                    className="rounded-2xl bg-white p-3.5 ring-1 ring-[#14213d]/8"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex w-6 justify-center font-mono text-sm font-black text-[#14213d]/50">
                          {item.rank === 1 && item.total > 0 ? (
                            <Crown className="h-4 w-4 text-[#e76f51]" />
                          ) : (
                            `#${item.rank}`
                          )}
                        </span>
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black text-white"
                          style={{ backgroundColor: item.player.color }}
                        >
                          {item.player.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-[#14213d]">
                            {item.player.name}
                          </p>
                          <p className="text-[11px] text-[#14213d]/55">
                            Mejor ronda: {item.bestRound} · Flip 7: {item.flip7Count}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xl font-black text-[#14213d] tabular-nums">
                          {item.total}
                        </p>
                        <p className="text-[10px] font-bold text-[#14213d]/45">
                          / {targetScore}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#14213d]/8">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${progress}%`, backgroundColor: item.player.color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'history' && (
            <div>
              {rounds.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center text-sm text-[#14213d]/55">
                  Todavía no hay rondas completadas.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl bg-white p-3 ring-1 ring-[#14213d]/8">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#14213d]/10 text-[#14213d]/55">
                        <th className="py-2 pr-2 font-bold">Ronda</th>
                        {players.map((p) => (
                          <th key={p.id} className="px-2 py-2 text-right font-bold">
                            <span className="inline-block max-w-[64px] truncate">{p.name}</span>
                          </th>
                        ))}
                        <th className="w-8 py-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#14213d]/6">
                      {rounds.map((r) => (
                        <tr key={r.roundNumber}>
                          <td className="py-2.5 pr-2 font-mono font-bold text-[#14213d]/65">
                            R{r.roundNumber}
                          </td>
                          {players.map((p) => {
                            const res = r.results[p.id]
                            return (
                              <td
                                key={p.id}
                                className="px-2 py-2.5 text-right font-mono font-bold tabular-nums"
                              >
                                {res?.breakdown.busted ? (
                                  <span className="text-[#e63946]">0</span>
                                ) : (
                                  <span className="text-[#14213d]">
                                    {res?.breakdown.total ?? 0}
                                    {res?.breakdown.isFlip7 ? '★' : ''}
                                  </span>
                                )}
                              </td>
                            )
                          })}
                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                onClose()
                                onEditRound(r.roundNumber)
                              }}
                              className="rounded-lg p-1.5 text-[#14213d]/50 hover:bg-[#14213d]/8 hover:text-[#14213d]"
                              title={`Editar ronda ${r.roundNumber}`}
                              aria-label={`Editar ronda ${r.roundNumber}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'rules' && (
            <div className="space-y-3 rounded-2xl bg-white p-4 text-sm text-[#14213d]/80 ring-1 ring-[#14213d]/8">
              <div>
                <h3 className="font-extrabold text-[#14213d]">Objetivo ({targetScore} pts)</h3>
                <p className="mt-0.5 text-xs leading-relaxed">
                  Al finalizar una ronda, si uno o más jugadores llegan a {targetScore} puntos o
                  más, gana quien tenga el puntaje más alto.
                </p>
              </div>
              <div>
                <h3 className="font-extrabold text-[#14213d]">Cartas numéricas (0 a 12)</h3>
                <p className="mt-0.5 text-xs leading-relaxed">
                  Cada carta suma su valor. Si sacás una carta numérica repetida (sin Segunda
                  Oportunidad), volás y sumás <strong>0 puntos</strong> en esa ronda.
                </p>
              </div>
              <div>
                <h3 className="font-extrabold text-[#14213d]">Modificadores (+2 a +10 y ×2)</h3>
                <p className="mt-0.5 text-xs leading-relaxed">
                  La carta <strong>×2</strong> duplica <strong>únicamente</strong> la suma de tus
                  cartas numéricas. Luego se suman los modificadores (+2, +4, +6, +8, +10).
                </p>
              </div>
              <div>
                <h3 className="font-extrabold text-[#14213d]">
                  Bonus Flip 7 (+{FLIP_SEVEN_BONUS} pts)
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed">
                  Si juntás <strong>7 cartas numéricas diferentes</strong>, la ronda termina de
                  inmediato para todos y recibís un bonus extra de{' '}
                  <strong>+{FLIP_SEVEN_BONUS} puntos</strong>.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
