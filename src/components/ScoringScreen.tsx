import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eraser,
  Flame,
  Keyboard,
  Sparkles,
} from 'lucide-react'
import {
  ADDITIVE_MODIFIERS,
  FLIP_SEVEN_BONUS,
  FLIP_SEVEN_COUNT,
  NUMBER_CARDS,
  calculateHandScore,
  createEmptyHand,
  getPlayerTotals,
  toggleAdditiveModifier,
  toggleMultiplier,
  toggleNumberCard,
  type CompletedRound,
  type NumberCard,
  type Player,
  type PlayerHandDraft,
  type PlayerRoundStatus,
} from '../lib/flip7'

interface ScoringScreenProps {
  roundNumber: number
  isEditing: boolean
  players: Player[]
  targetScore: number
  rounds: CompletedRound[]
  roundStatuses: Record<string, PlayerRoundStatus>
  drafts: Record<string, PlayerHandDraft>
  activeIndex: number
  onSelectPlayerIndex: (index: number) => void
  onUpdateDraft: (playerId: string, hand: PlayerHandDraft) => void
  onCancel: () => void
  onConfirmRound: () => void
}

function getCardColorClass(n: NumberCard, selected: boolean): string {
  if (!selected) {
    return 'bg-white text-[#14213d] ring-1 ring-[#14213d]/15 hover:bg-[#faf7f2]'
  }
  if (n === 0) return 'bg-[#475569] text-white ring-2 ring-[#14213d]'
  if (n <= 3) return 'bg-[#0891b2] text-white ring-2 ring-[#14213d]'
  if (n <= 6) return 'bg-[#2a9d8f] text-white ring-2 ring-[#14213d]'
  if (n === 7) return 'bg-[#ffb703] text-[#14213d] ring-2 ring-[#14213d]'
  if (n <= 10) return 'bg-[#e76f51] text-white ring-2 ring-[#14213d]'
  return 'bg-[#e63946] text-white ring-2 ring-[#14213d]'
}

export function ScoringScreen({
  roundNumber,
  isEditing,
  players,
  targetScore,
  rounds,
  roundStatuses,
  drafts,
  activeIndex,
  onSelectPlayerIndex,
  onUpdateDraft,
  onCancel,
  onConfirmRound,
}: ScoringScreenProps) {
  const [manualMode, setManualMode] = useState(false)

  // Exclude the round currently being edited from previous totals
  const previousRounds = isEditing
    ? rounds.filter((r) => r.roundNumber !== roundNumber)
    : rounds
  const prevTotals = getPlayerTotals(players, previousRounds)

  const currentPlayer = players[activeIndex] ?? players[0]
  const currentHand = drafts[currentPlayer.id] ?? createEmptyHand(false)
  const breakdown = calculateHandScore(currentHand)
  const prevTotal = prevTotals[currentPlayer.id] ?? 0
  const projectedTotal = prevTotal + breakdown.total
  const isLastPlayer = activeIndex === players.length - 1
  const wasMarkedFlip7 = !isEditing && roundStatuses[currentPlayer.id] === 'flip7'

  const handleToggleBust = () => {
    setManualMode(false)
    if (currentHand.busted) {
      onUpdateDraft(currentPlayer.id, { ...currentHand, busted: false })
    } else {
      onUpdateDraft(currentPlayer.id, createEmptyHand(true))
    }
  }

  const handleClear = () => {
    setManualMode(false)
    onUpdateDraft(currentPlayer.id, createEmptyHand(false))
  }

  const handleManualChange = (raw: string) => {
    if (raw.trim() === '') {
      onUpdateDraft(currentPlayer.id, {
        ...currentHand,
        busted: false,
        manualOverride: 0,
      })
      return
    }
    const parsed = Number.parseInt(raw, 10)
    if (Number.isNaN(parsed)) return
    onUpdateDraft(currentPlayer.id, {
      ...currentHand,
      busted: false,
      manualOverride: Math.max(0, Math.min(999, parsed)),
    })
  }

  const switchToIndex = (idx: number) => {
    setManualMode(false)
    onSelectPlayerIndex(idx)
  }

  const showManual = manualMode || breakdown.isManual

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-32 pt-3 animate-pop-in">
      {/* Top Progress & Player Switcher Strip */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#e76f51]">
            {isEditing ? `Editando Ronda ${roundNumber}` : `Conteo · Ronda ${roundNumber}`}
          </span>
          <p className="text-xs font-semibold text-[#14213d]/60">
            Jugador {activeIndex + 1} de {players.length}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#14213d]/60 hover:bg-[#14213d]/8 hover:text-[#14213d]"
        >
          {isEditing ? 'Cancelar edición' : 'Volver a ronda'}
        </button>
      </div>

      {/* Horizontal Player Pills */}
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {players.map((p, idx) => {
          const pHand = drafts[p.id] ?? createEmptyHand(false)
          const pScore = calculateHandScore(pHand)
          const active = idx === activeIndex
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => switchToIndex(idx)}
              className={`flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-[#14213d] text-white shadow-sm'
                  : 'bg-white text-[#14213d] ring-1 ring-[#14213d]/10 hover:bg-[#faf7f2]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              <span className="max-w-[90px] truncate">{p.name}</span>
              <span
                className={`rounded-lg px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                  pScore.busted
                    ? active
                      ? 'bg-[#e63946] text-white'
                      : 'bg-[#e63946]/15 text-[#c1121f]'
                    : pScore.isFlip7
                      ? 'bg-[#ffb703] text-[#14213d]'
                      : active
                        ? 'bg-white/15 text-[#ffb703]'
                        : 'bg-[#14213d]/8 text-[#14213d]/75'
                }`}
              >
                {pScore.busted ? 'Voló' : `+${pScore.total}`}
              </span>
            </button>
          )
        })}
      </div>

      {/* Active Player Card */}
      <section className="rounded-3xl bg-white p-4 ring-1 ring-[#14213d]/10 card-elevated">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-black text-white shadow-xs"
              style={{ backgroundColor: currentPlayer.color }}
            >
              {currentPlayer.name.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-black text-[#14213d]">
                {currentPlayer.name}
              </h1>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#14213d]/60">
                <span className="font-mono tabular-nums">Acumulado: {prevTotal}</span>
                <span>→</span>
                <span
                  className={`font-mono font-extrabold tabular-nums ${
                    projectedTotal >= targetScore ? 'text-[#2a9d8f]' : 'text-[#14213d]'
                  }`}
                >
                  {projectedTotal} pts
                </span>
                {projectedTotal >= targetScore && (
                  <span className="rounded-full bg-[#2a9d8f]/15 px-1.5 py-0.5 text-[10px] font-extrabold text-[#1b6e64]">
                    ¡Meta!
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p
              className={`font-mono text-3xl font-black leading-none tabular-nums ${
                breakdown.busted
                  ? 'text-[#e63946]'
                  : breakdown.isFlip7
                    ? 'text-[#d97706]'
                    : 'text-[#14213d]'
              }`}
            >
              +{breakdown.total}
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#14213d]/45">
              esta ronda
            </p>
          </div>
        </div>

        {/* Quick Controls Row */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-y border-[#14213d]/8 py-2.5">
          <button
            type="button"
            onClick={handleToggleBust}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition active:scale-95 ${
              currentHand.busted
                ? 'bg-[#e63946] text-white shadow-xs'
                : 'bg-[#fdf2f3] text-[#c1121f] ring-1 ring-[#e63946]/25'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>{currentHand.busted ? 'Voló (0 pts) ✓' : 'Marcar Voló (0)'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (showManual) {
                setManualMode(false)
                onUpdateDraft(currentPlayer.id, { ...currentHand, manualOverride: null })
              } else {
                setManualMode(true)
                onUpdateDraft(currentPlayer.id, {
                  ...currentHand,
                  busted: false,
                  manualOverride: breakdown.total,
                })
              }
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition active:scale-95 ${
              showManual
                ? 'bg-[#14213d] text-white'
                : 'bg-[#faf7f2] text-[#14213d]/75 ring-1 ring-[#14213d]/10'
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
            <span>Manual</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="ml-auto inline-flex h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-[#14213d]/55 hover:bg-[#14213d]/8 hover:text-[#14213d]"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Limpiar</span>
          </button>
        </div>

        {wasMarkedFlip7 && !breakdown.isFlip7 && !currentHand.busted && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-[#fff8e1] px-3 py-2 text-xs font-semibold text-[#92400e] ring-1 ring-[#ffb703]/50">
            <Sparkles className="h-4 w-4 shrink-0 text-[#d97706]" />
            <span>
              Este jugador fue marcado con <strong>Flip 7</strong>: seleccioná sus 7 cartas
              numéricas para sumar el bonus de +{FLIP_SEVEN_BONUS}.
            </span>
          </div>
        )}

        {/* Main Content: Busted / Manual / Card Picker */}
        {currentHand.busted ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-[#e63946]/30 bg-[#fdf2f3] px-4 py-8 text-center">
            <Flame className="mx-auto h-9 w-9 text-[#e63946]" />
            <p className="mt-2 text-base font-extrabold text-[#14213d]">
              {currentPlayer.name} voló esta ronda
            </p>
            <p className="mt-1 text-xs text-[#14213d]/60">
              Suma 0 puntos. Tocá &ldquo;Voló (0 pts) ✓&rdquo; arriba si fue un error.
            </p>
          </div>
        ) : showManual ? (
          <div className="mt-4 rounded-2xl bg-[#faf7f2] p-4 ring-1 ring-[#14213d]/10">
            <label
              htmlFor="manual-score-input"
              className="block text-xs font-extrabold uppercase tracking-wider text-[#14213d]/65"
            >
              Puntaje manual para {currentPlayer.name}
            </label>
            <input
              id="manual-score-input"
              type="number"
              inputMode="numeric"
              min={0}
              max={999}
              value={currentHand.manualOverride ?? 0}
              onChange={(e) => handleManualChange(e.target.value)}
              className="mt-2 h-14 w-full rounded-2xl border-2 border-[#14213d]/15 bg-white px-4 font-mono text-2xl font-black text-[#14213d] focus:border-[#2a9d8f] focus:outline-none"
            />
            <p className="mt-2 text-xs text-[#14213d]/55">
              Tocá &ldquo;Manual&rdquo; nuevamente para volver al selector carta por carta.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Number Cards 0-12 */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#14213d]/65">
                  Cartas numéricas (0 – 12)
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                    breakdown.isFlip7
                      ? 'bg-[#ffb703] text-[#14213d]'
                      : 'bg-[#14213d]/8 text-[#14213d]/70'
                  }`}
                >
                  {breakdown.isFlip7 && <Sparkles className="h-3.5 w-3.5" />}
                  {currentHand.numbers.length} / {FLIP_SEVEN_COUNT}
                  {breakdown.isFlip7 ? ` · ¡FLIP 7! +${FLIP_SEVEN_BONUS}` : ''}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                {NUMBER_CARDS.map((card) => {
                  const selected = currentHand.numbers.includes(card)
                  const disabled = !selected && currentHand.numbers.length >= FLIP_SEVEN_COUNT
                  return (
                    <button
                      key={card}
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        onUpdateDraft(currentPlayer.id, toggleNumberCard(currentHand, card))
                      }
                      className={`playing-card relative flex h-14 flex-col items-center justify-center rounded-2xl font-mono text-xl font-black tabular-nums ${getCardColorClass(
                        card,
                        selected,
                      )} disabled:opacity-35 disabled:shadow-none`}
                    >
                      <span>{card}</span>
                      {selected && (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white/90 text-[#14213d]">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Modifier Cards */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#14213d]/65">
                  Modificadores y Multiplicador
                </span>
                <span className="text-[11px] font-medium text-[#14213d]/50">
                  ×2 duplica solo los números
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {ADDITIVE_MODIFIERS.map((mod) => {
                  const selected = currentHand.modifiers.includes(mod)
                  return (
                    <button
                      key={mod}
                      type="button"
                      onClick={() =>
                        onUpdateDraft(currentPlayer.id, toggleAdditiveModifier(currentHand, mod))
                      }
                      className={`playing-card flex h-12 items-center justify-center rounded-2xl font-mono text-base font-black tabular-nums ${
                        selected
                          ? 'bg-[#1d3557] text-[#ffb703] ring-2 ring-[#ffb703]'
                          : 'bg-[#faf7f2] text-[#14213d] ring-1 ring-[#14213d]/12 hover:bg-[#f0e8da]'
                      }`}
                    >
                      +{mod}
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft(currentPlayer.id, toggleMultiplier(currentHand))
                  }
                  className={`playing-card flex h-12 items-center justify-center rounded-2xl font-mono text-base font-black ${
                    currentHand.hasMultiplier
                      ? 'bg-[#ffb703] text-[#14213d] ring-2 ring-[#14213d]'
                      : 'bg-[#fff8e1] text-[#b45309] ring-1 ring-[#ffb703]/60 hover:bg-[#ffefc2]'
                  }`}
                >
                  ×2
                </button>
              </div>
            </div>

            {/* Live Formula Breakdown */}
            <div className="rounded-2xl bg-[#14213d] px-4 py-3 text-[#f6f1e7]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-white/80 tabular-nums">
                  <span>Números: {breakdown.numberSum}</span>
                  {currentHand.hasMultiplier && (
                    <span className="rounded bg-[#ffb703] px-1.5 py-0.5 font-bold text-[#14213d]">
                      ×2 = {breakdown.multipliedNumberSum}
                    </span>
                  )}
                  {breakdown.modifierSum > 0 && (
                    <span className="rounded bg-white/15 px-1.5 py-0.5 font-bold text-white">
                      +{breakdown.modifierSum} mod
                    </span>
                  )}
                  {breakdown.isFlip7 && (
                    <span className="rounded bg-[#2a9d8f] px-1.5 py-0.5 font-bold text-white">
                      +{FLIP_SEVEN_BONUS} Flip 7
                    </span>
                  )}
                </div>
                <span className="font-mono text-base font-black text-[#ffb703] tabular-nums">
                  = {breakdown.total} pts
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Sticky Step Navigation */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#14213d]/10 bg-[#f6f1e7]/95 backdrop-blur-md safe-bottom">
        <div className="mx-auto flex max-w-xl items-center gap-2.5 px-4 pt-3">
          <button
            type="button"
            onClick={() => {
              if (activeIndex === 0) {
                onCancel()
              } else {
                switchToIndex(activeIndex - 1)
              }
            }}
            className="flex h-14 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-white px-4 text-sm font-bold text-[#14213d] ring-1 ring-[#14213d]/15 transition active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{activeIndex === 0 ? 'Volver' : 'Anterior'}</span>
          </button>

          {!isLastPlayer ? (
            <button
              type="button"
              onClick={() => switchToIndex(activeIndex + 1)}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#14213d] px-5 text-base font-extrabold text-white shadow-lg shadow-[#14213d]/20 transition hover:bg-[#1d3557] active:scale-[0.98]"
            >
              <span className="truncate">
                Siguiente: {players[activeIndex + 1]?.name}
              </span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onConfirmRound}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#2a9d8f] px-5 text-base font-extrabold text-white shadow-lg shadow-[#2a9d8f]/30 transition hover:bg-[#228579] active:scale-[0.98]"
            >
              <Check className="h-5 w-5 stroke-[2.5]" />
              <span>{isEditing ? 'Guardar cambios' : 'Confirmar ronda'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
