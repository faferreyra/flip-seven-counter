import {
  CheckCircle2,
  Crown,
  Flame,
  Hand,
  Pencil,
  Sparkles,
  ArrowRight,
  CircleDot,
} from 'lucide-react'
import {
  getPlayerTotals,
  type CompletedRound,
  type Player,
  type PlayerRoundStatus,
} from '../lib/flip7'

interface RoundScreenProps {
  roundNumber: number
  dealerIndex: number
  players: Player[]
  targetScore: number
  rounds: CompletedRound[]
  statuses: Record<string, PlayerRoundStatus>
  onSetPlayerStatus: (playerId: string, status: PlayerRoundStatus) => void
  onEndRound: () => void
  onEditLastRound: () => void
}

export function RoundScreen({
  roundNumber,
  dealerIndex,
  players,
  targetScore,
  rounds,
  statuses,
  onSetPlayerStatus,
  onEndRound,
  onEditLastRound,
}: RoundScreenProps) {
  const totals = getPlayerTotals(players, rounds)
  const dealer = players[dealerIndex] ?? players[0]
  const lastRound = rounds.length > 0 ? rounds[rounds.length - 1] : null

  const counts = players.reduce(
    (acc, p) => {
      const s = statuses[p.id] ?? 'playing'
      acc[s]++
      return acc
    },
    { playing: 0, passed: 0, busted: 0, flip7: 0 },
  )

  const flip7Player = players.find((p) => statuses[p.id] === 'flip7')
  const roundReadyToEnd = counts.playing === 0 || Boolean(flip7Player)

  const toggleStatus = (playerId: string, target: PlayerRoundStatus) => {
    const current = statuses[playerId] ?? 'playing'
    onSetPlayerStatus(playerId, current === target ? 'playing' : target)
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-32 pt-4 animate-pop-in">
      {/* Round Header Card */}
      <div className="mb-4 rounded-3xl bg-[#14213d] p-4 text-[#f6f1e7] card-elevated">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#ffb703]">
              Ronda en curso
            </span>
            <h1 className="text-2xl font-black tracking-tight">Ronda {roundNumber}</h1>
          </div>

          {dealer && (
            <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2 text-right">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                  Reparte
                </p>
                <p className="max-w-[120px] truncate text-sm font-bold text-white">{dealer.name}</p>
              </div>
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black text-white"
                style={{ backgroundColor: dealer.color }}
              >
                {dealer.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Status counters */}
        <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-white/8 px-2 py-1.5">
            <p className="font-mono text-base font-bold text-white tabular-nums">
              {counts.playing}
            </p>
            <p className="text-[11px] font-medium text-white/65">Jugando</p>
          </div>
          <div className="rounded-xl bg-[#2a9d8f]/25 px-2 py-1.5">
            <p className="font-mono text-base font-bold text-[#7ce5d8] tabular-nums">
              {counts.passed}
            </p>
            <p className="text-[11px] font-medium text-[#b5f2ea]">Pasaron</p>
          </div>
          <div className="rounded-xl bg-[#e63946]/25 px-2 py-1.5">
            <p className="font-mono text-base font-bold text-[#ff9aa2] tabular-nums">
              {counts.busted}
            </p>
            <p className="text-[11px] font-medium text-[#ffc2c7]">Volaron</p>
          </div>
        </div>
      </div>

      {/* Flip 7 instant notification banner */}
      {flip7Player && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-[#ffb703] bg-[#fff8e1] px-4 py-3 text-[#14213d] animate-pop-in">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 shrink-0 text-[#e76f51]" />
            <div className="text-sm leading-snug">
              <span className="font-extrabold">{flip7Player.name}</span> hizo{' '}
              <span className="font-black text-[#d97706]">¡FLIP 7!</span> La ronda termina ahora.
            </div>
          </div>
          <button
            type="button"
            onClick={onEndRound}
            className="shrink-0 rounded-xl bg-[#14213d] px-3 py-1.5 text-xs font-bold text-[#ffb703] active:scale-95"
          >
            Contar
          </button>
        </div>
      )}

      {/* Instructions hint + quick edit last round */}
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <p className="text-xs font-medium text-[#14213d]/55">
          Tocá <strong className="text-[#14213d]">Pasó</strong> si no pide más cartas, o{' '}
          <strong className="text-[#14213d]">Voló</strong> si sacó repetida.
        </p>
        {lastRound && (
          <button
            type="button"
            onClick={onEditLastRound}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-[11px] font-bold text-[#14213d]/70 ring-1 ring-[#14213d]/10 transition hover:text-[#14213d] active:scale-95"
          >
            <Pencil className="h-3 w-3" />
            <span>Editar R{lastRound.roundNumber}</span>
          </button>
        )}
      </div>

      {/* Player Cards */}
      <div className="space-y-3">
        {players.map((player, idx) => {
          const status = statuses[player.id] ?? 'playing'
          const total = totals[player.id] ?? 0
          const progress = Math.min(100, Math.round((total / targetScore) * 100))
          const isDealer = idx === dealerIndex

          const cardBg =
            status === 'passed'
              ? 'bg-[#eefaf7]'
              : status === 'busted'
                ? 'bg-[#fdf2f3] opacity-90'
                : status === 'flip7'
                  ? 'bg-[#fff9e6]'
                  : isDealer
                    ? 'bg-[#fffdf5]'
                    : 'bg-white'

          const cardBorder = isDealer
            ? 'border-2 border-[#f59e0b] shadow-[0_10px_28px_-10px_rgba(245,158,11,0.42)]'
            : status === 'passed'
              ? 'ring-2 ring-[#2a9d8f]/55 card-elevated'
              : status === 'busted'
                ? 'ring-1 ring-[#e63946]/30 card-elevated'
                : status === 'flip7'
                  ? 'ring-2 ring-[#ffb703] card-elevated'
                  : 'ring-1 ring-[#14213d]/10 card-elevated'

          return (
            <div
              key={player.id}
              className={`rounded-3xl p-4 transition-all ${cardBg} ${cardBorder}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black text-white shadow-xs ${
                      isDealer ? 'ring-2 ring-[#ffb703] ring-offset-2 ring-offset-[#fffdf5]' : ''
                    }`}
                    style={{ backgroundColor: player.color }}
                  >
                    {player.name.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="truncate text-lg font-extrabold text-[#14213d]">
                        {player.name}
                      </h2>
                      {isDealer && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ffb703] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#14213d] shadow-xs">
                          <Crown className="h-3 w-3 text-[#14213d]" />
                          Reparte
                        </span>
                      )}
                    </div>

                    {/* Status badge */}
                    <div className="mt-0.5 flex items-center gap-2">
                      {status === 'playing' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14213d]/55">
                          <CircleDot className="h-3 w-3 text-[#3a86ff]" />
                          En juego · puede pedir
                        </span>
                      )}
                      {status === 'passed' && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1b6e64]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2a9d8f]" />
                          Pasó · no pide más cartas
                        </span>
                      )}
                      {status === 'busted' && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#c1121f]">
                          <Flame className="h-3.5 w-3.5 text-[#e63946]" />
                          Voló · 0 puntos esta ronda
                        </span>
                      )}
                      {status === 'flip7' && (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#b45309]">
                          <Sparkles className="h-3.5 w-3.5 text-[#f59e0b]" />
                          ¡FLIP 7! (+15 bonus)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Accumulated score */}
                <div className="shrink-0 text-right">
                  <p className="font-mono text-2xl font-black leading-none text-[#14213d] tabular-nums">
                    {total}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#14213d]/45">
                    / {targetScore} pts
                  </p>
                  {lastRound?.results[player.id] && (
                    <p
                      className={`mt-0.5 font-mono text-[10px] font-extrabold tabular-nums ${
                        lastRound.results[player.id].breakdown.busted
                          ? 'text-[#e63946]'
                          : 'text-[#2a9d8f]'
                      }`}
                    >
                      R{lastRound.roundNumber}:{' '}
                      {lastRound.results[player.id].breakdown.busted
                        ? 'Voló'
                        : `+${lastRound.results[player.id].breakdown.total}`}
                    </p>
                  )}
                </div>
              </div>

              {/* Subtle progress bar */}
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#14213d]/8">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: player.color,
                  }}
                />
              </div>

              {/* Action buttons */}
              <div className="mt-3.5 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => toggleStatus(player.id, 'passed')}
                  className={`flex h-11 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold transition active:scale-95 ${
                    status === 'passed'
                      ? 'bg-[#2a9d8f] text-white shadow-sm'
                      : 'bg-[#f6f1e7] text-[#14213d] ring-1 ring-[#14213d]/10 hover:bg-[#e8f5f2]'
                  }`}
                >
                  <Hand className="h-4 w-4" />
                  <span>{status === 'passed' ? 'Pasó ✓' : 'Pasar'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleStatus(player.id, 'busted')}
                  className={`flex h-11 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold transition active:scale-95 ${
                    status === 'busted'
                      ? 'bg-[#e63946] text-white shadow-sm'
                      : 'bg-[#f6f1e7] text-[#14213d]/80 ring-1 ring-[#14213d]/10 hover:bg-[#fdebec]'
                  }`}
                >
                  <Flame className="h-4 w-4" />
                  <span>{status === 'busted' ? 'Voló ✓' : 'Voló'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleStatus(player.id, 'flip7')}
                  className={`flex h-11 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold transition active:scale-95 ${
                    status === 'flip7'
                      ? 'bg-[#ffb703] text-[#14213d] shadow-sm'
                      : 'bg-[#f6f1e7] text-[#14213d]/80 ring-1 ring-[#14213d]/10 hover:bg-[#fff5d6]'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Flip 7</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Sticky End Round Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#14213d]/10 bg-[#f6f1e7]/95 backdrop-blur-md safe-bottom">
        <div className="mx-auto max-w-xl px-4 pt-3">
          <button
            type="button"
            onClick={onEndRound}
            className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-base font-extrabold transition active:scale-[0.98] ${
              roundReadyToEnd
                ? 'bg-[#2a9d8f] text-white shadow-lg shadow-[#2a9d8f]/30 hover:bg-[#228579]'
                : 'bg-[#14213d] text-[#ffb703] shadow-lg shadow-[#14213d]/20 hover:bg-[#1d3557]'
            }`}
          >
            <span>
              {roundReadyToEnd
                ? 'Terminar ronda y contar cartas'
                : 'Terminar ronda ahora'}
            </span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
