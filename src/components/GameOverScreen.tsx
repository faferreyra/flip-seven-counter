import { Flame, Pencil, Play, RotateCcw, Sparkles, Trophy, Users } from 'lucide-react'
import { getStandings, getWinners, type CompletedRound, type Player } from '../lib/flip7'

interface GameOverScreenProps {
  players: Player[]
  rounds: CompletedRound[]
  targetScore: number
  onRematch: () => void
  onNewGame: () => void
  onPlayTiebreaker: () => void
  onEditRound: (roundNumber: number) => void
}

export function GameOverScreen({
  players,
  rounds,
  targetScore,
  onRematch,
  onNewGame,
  onPlayTiebreaker,
  onEditRound,
}: GameOverScreenProps) {
  const standings = getStandings(players, rounds)
  const winners = getWinners(players, rounds, targetScore)
  const isTie = winners.length > 1

  const bestRoundStanding = [...standings].sort((a, b) => b.bestRound - a.bestRound)[0]
  const totalFlip7s = standings.reduce((acc, s) => acc + s.flip7Count, 0)
  const mostBusts = [...standings].sort((a, b) => b.bustCount - a.bustCount)[0]

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-36 pt-4 animate-pop-in">
      {/* Winner Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-[#14213d] p-6 text-center text-[#f6f1e7] card-elevated">
        <div className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-[#ffb703]/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-[#2a9d8f]/25 blur-2xl" />

        <div className="relative">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#ffb703] text-[#14213d] shadow-lg shadow-[#ffb703]/30">
            <Trophy className="h-9 w-9" />
          </div>

          <p className="mt-3 text-xs font-extrabold uppercase tracking-widest text-[#ffb703]">
            {isTie ? '¡Empate en la cima!' : '¡Tenemos ganador!'}
          </p>

          <h1 className="mt-1 text-3xl font-black tracking-tight">
            {winners.map((w) => w.player.name).join(' & ')}
          </h1>

          <p className="mt-1.5 font-mono text-xl font-extrabold text-[#7ce5d8] tabular-nums">
            {winners[0]?.total ?? 0} puntos{' '}
            <span className="font-sans text-xs font-medium text-white/65">
              en {rounds.length} {rounds.length === 1 ? 'ronda' : 'rondas'}
            </span>
          </p>

          {isTie && (
            <button
              type="button"
              onClick={onPlayTiebreaker}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-2xl bg-[#ffb703] px-4 text-xs font-extrabold text-[#14213d] transition active:scale-95"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Jugar ronda de desempate</span>
            </button>
          )}
        </div>
      </div>

      {/* Fun Highlights */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-white p-3 text-center ring-1 ring-[#14213d]/8 card-elevated">
          <Sparkles className="mx-auto h-4 w-4 text-[#d97706]" />
          <p className="mt-1 font-mono text-lg font-black text-[#14213d] tabular-nums">
            {bestRoundStanding?.bestRound ?? 0}
          </p>
          <p className="truncate text-[11px] font-semibold text-[#14213d]/55">
            Mejor ronda ({bestRoundStanding?.player.name})
          </p>
        </div>

        <div className="rounded-2xl bg-white p-3 text-center ring-1 ring-[#14213d]/8 card-elevated">
          <Trophy className="mx-auto h-4 w-4 text-[#2a9d8f]" />
          <p className="mt-1 font-mono text-lg font-black text-[#14213d] tabular-nums">
            {totalFlip7s}
          </p>
          <p className="text-[11px] font-semibold text-[#14213d]/55">Flip 7 totales</p>
        </div>

        <div className="rounded-2xl bg-white p-3 text-center ring-1 ring-[#14213d]/8 card-elevated">
          <Flame className="mx-auto h-4 w-4 text-[#e63946]" />
          <p className="mt-1 font-mono text-lg font-black text-[#14213d] tabular-nums">
            {mostBusts?.bustCount ?? 0}
          </p>
          <p className="truncate text-[11px] font-semibold text-[#14213d]/55">
            Más voló ({mostBusts?.bustCount ? mostBusts.player.name : '—'})
          </p>
        </div>
      </div>

      {/* Final Standings */}
      <section className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-[#14213d]/8 card-elevated">
        <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#14213d]/60">
          Posiciones finales
        </h2>
        <div className="space-y-2.5">
          {standings.map((item) => (
            <div
              key={item.player.id}
              className={`flex items-center justify-between rounded-2xl px-3 py-2.5 ${
                item.rank === 1
                  ? 'bg-[#fff8e1] ring-1 ring-[#ffb703]/60'
                  : 'bg-[#faf7f2]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-6 text-center font-mono text-sm font-black text-[#14213d]/60">
                  #{item.rank}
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
                    Mejor: {item.bestRound} · Flip 7: {item.flip7Count}
                  </p>
                </div>
              </div>

              <span className="font-mono text-xl font-black text-[#14213d] tabular-nums">
                {item.total}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Round History */}
      <section className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-[#14213d]/8 card-elevated">
        <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#14213d]/60">
          Historial por ronda
        </h2>
        <div className="overflow-x-auto">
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
                  <td className="py-2 pr-2 font-mono font-bold text-[#14213d]/65">
                    R{r.roundNumber}
                  </td>
                  {players.map((p) => {
                    const res = r.results[p.id]
                    return (
                      <td
                        key={p.id}
                        className="px-2 py-2 text-right font-mono font-bold tabular-nums"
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
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() => onEditRound(r.roundNumber)}
                      className="rounded-lg p-1 text-[#14213d]/45 hover:bg-[#14213d]/8 hover:text-[#14213d]"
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
      </section>

      {/* Sticky Actions */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#14213d]/10 bg-[#f6f1e7]/95 backdrop-blur-md safe-bottom">
        <div className="mx-auto grid max-w-xl grid-cols-2 gap-2.5 px-4 pt-3">
          <button
            type="button"
            onClick={onNewGame}
            className="flex h-13 items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-[#14213d] ring-1 ring-[#14213d]/15 transition active:scale-95"
          >
            <Users className="h-4 w-4" />
            <span>Nuevos jugadores</span>
          </button>

          <button
            type="button"
            onClick={onRematch}
            className="flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#e63946] text-sm font-extrabold text-white shadow-lg shadow-[#e63946]/25 transition hover:bg-[#d62839] active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Revancha</span>
          </button>
        </div>
      </div>
    </div>
  )
}
