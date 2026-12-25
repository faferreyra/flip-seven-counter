export const NUMBER_CARDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const
export type NumberCard = (typeof NUMBER_CARDS)[number]

export const ADDITIVE_MODIFIERS = [2, 4, 6, 8, 10] as const
export type AdditiveModifier = (typeof ADDITIVE_MODIFIERS)[number]

export const FLIP_SEVEN_COUNT = 7
export const FLIP_SEVEN_BONUS = 15
export const DEFAULT_TARGET_SCORE = 200

export type PlayerRoundStatus = 'playing' | 'passed' | 'busted' | 'flip7'

export interface Player {
  id: string
  name: string
  color: string
}

export interface PlayerHandDraft {
  numbers: NumberCard[]
  modifiers: AdditiveModifier[]
  hasMultiplier: boolean
  busted: boolean
  manualOverride?: number | null
}

export interface ScoreBreakdown {
  numberSum: number
  multipliedNumberSum: number
  modifierSum: number
  flip7Bonus: number
  isFlip7: boolean
  busted: boolean
  total: number
  isManual: boolean
}

export interface PlayerRoundResult {
  playerId: string
  hand: PlayerHandDraft
  breakdown: ScoreBreakdown
}

export interface CompletedRound {
  roundNumber: number
  dealerIndex: number
  results: Record<string, PlayerRoundResult>
  completedAt: number
}

export type GamePhase = 'setup' | 'round' | 'scoring' | 'game-over'

export interface GameState {
  phase: GamePhase
  players: Player[]
  targetScore: number
  currentRoundNumber: number
  dealerIndex: number
  roundStatuses: Record<string, PlayerRoundStatus>
  scoringDrafts: Record<string, PlayerHandDraft>
  scoringPlayerIndex: number
  rounds: CompletedRound[]
  editingRoundNumber: number | null
}

export const PLAYER_COLORS = [
  '#e63946', // coral red
  '#2a9d8f', // teal
  '#e76f51', // terracotta
  '#3a86ff', // cobalt
  '#8338ec', // violet
  '#d97706', // amber
  '#0891b2', // cyan
  '#db2777', // magenta
  '#4d7c0f', // olive
  '#4338ca', // indigo
  '#be123c', // crimson
  '#0f766e', // deep teal
] as const

export function createEmptyHand(busted = false): PlayerHandDraft {
  return {
    numbers: [],
    modifiers: [],
    hasMultiplier: false,
    busted,
    manualOverride: null,
  }
}

export function calculateHandScore(hand: PlayerHandDraft): ScoreBreakdown {
  if (hand.busted) {
    return {
      numberSum: 0,
      multipliedNumberSum: 0,
      modifierSum: 0,
      flip7Bonus: 0,
      isFlip7: false,
      busted: true,
      total: 0,
      isManual: false,
    }
  }

  if (typeof hand.manualOverride === 'number' && Number.isFinite(hand.manualOverride)) {
    const safeManual = Math.max(0, Math.round(hand.manualOverride))
    return {
      numberSum: 0,
      multipliedNumberSum: 0,
      modifierSum: 0,
      flip7Bonus: 0,
      isFlip7: false,
      busted: false,
      total: safeManual,
      isManual: true,
    }
  }

  // Deduplicate number cards (in Flip 7 a valid hand never has duplicate numbers)
  const uniqueNumbers = Array.from(new Set(hand.numbers))
  const numberSum = uniqueNumbers.reduce<number>((acc, n) => acc + n, 0)
  // Official rule: ×2 doubles ONLY the sum of number cards, not modifiers or Flip 7 bonus
  const multipliedNumberSum = hand.hasMultiplier ? numberSum * 2 : numberSum
  const uniqueModifiers = Array.from(new Set(hand.modifiers))
  const modifierSum = uniqueModifiers.reduce<number>((acc, m) => acc + m, 0)
  const isFlip7 = uniqueNumbers.length >= FLIP_SEVEN_COUNT
  const flip7Bonus = isFlip7 ? FLIP_SEVEN_BONUS : 0
  const total = multipliedNumberSum + modifierSum + flip7Bonus

  return {
    numberSum,
    multipliedNumberSum,
    modifierSum,
    flip7Bonus,
    isFlip7,
    busted: false,
    total,
    isManual: false,
  }
}

export function toggleNumberCard(hand: PlayerHandDraft, card: NumberCard): PlayerHandDraft {
  const exists = hand.numbers.includes(card)
  if (exists) {
    return {
      ...hand,
      busted: false,
      manualOverride: null,
      numbers: hand.numbers.filter((n) => n !== card),
    }
  }
  // In Flip 7, once you reach 7 unique numbers the round ends immediately
  if (hand.numbers.length >= FLIP_SEVEN_COUNT) {
    return hand
  }
  return {
    ...hand,
    busted: false,
    manualOverride: null,
    numbers: [...hand.numbers, card].sort((a, b) => a - b),
  }
}

export function toggleAdditiveModifier(
  hand: PlayerHandDraft,
  modifier: AdditiveModifier,
): PlayerHandDraft {
  const exists = hand.modifiers.includes(modifier)
  return {
    ...hand,
    busted: false,
    manualOverride: null,
    modifiers: exists
      ? hand.modifiers.filter((m) => m !== modifier)
      : [...hand.modifiers, modifier].sort((a, b) => a - b),
  }
}

export function toggleMultiplier(hand: PlayerHandDraft): PlayerHandDraft {
  return {
    ...hand,
    busted: false,
    manualOverride: null,
    hasMultiplier: !hand.hasMultiplier,
  }
}

export function getPlayerTotals(
  players: Player[],
  rounds: CompletedRound[],
): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const player of players) {
    totals[player.id] = 0
  }
  for (const round of rounds) {
    for (const player of players) {
      const result = round.results[player.id]
      if (result) {
        totals[player.id] += result.breakdown.total
      }
    }
  }
  return totals
}

export interface PlayerStanding {
  player: Player
  total: number
  rank: number
  lastRoundScore: number | null
  flip7Count: number
  bustCount: number
  bestRound: number
}

export function getStandings(players: Player[], rounds: CompletedRound[]): PlayerStanding[] {
  const totals = getPlayerTotals(players, rounds)
  const lastRound = rounds.length > 0 ? rounds[rounds.length - 1] : null

  const raw = players.map((player) => {
    let flip7Count = 0
    let bustCount = 0
    let bestRound = 0

    for (const round of rounds) {
      const res = round.results[player.id]
      if (!res) continue
      if (res.breakdown.isFlip7) flip7Count++
      if (res.breakdown.busted) bustCount++
      if (res.breakdown.total > bestRound) bestRound = res.breakdown.total
    }

    return {
      player,
      total: totals[player.id] ?? 0,
      rank: 1,
      lastRoundScore: lastRound?.results[player.id]?.breakdown.total ?? null,
      flip7Count,
      bustCount,
      bestRound,
    }
  })

  raw.sort((a, b) => b.total - a.total)

  // Competition ranking (1, 1, 3 on ties)
  for (let i = 0; i < raw.length; i++) {
    if (i > 0 && raw[i].total === raw[i - 1].total) {
      raw[i].rank = raw[i - 1].rank
    } else {
      raw[i].rank = i + 1
    }
  }

  return raw
}

export function getWinners(
  players: Player[],
  rounds: CompletedRound[],
  targetScore: number,
): PlayerStanding[] {
  const standings = getStandings(players, rounds)
  const reachedTarget = standings.filter((s) => s.total >= targetScore)
  if (reachedTarget.length === 0) return []
  const topScore = reachedTarget[0].total
  return reachedTarget.filter((s) => s.total === topScore)
}

export function createInitialGameState(): GameState {
  return {
    phase: 'setup',
    players: [],
    targetScore: DEFAULT_TARGET_SCORE,
    currentRoundNumber: 1,
    dealerIndex: 0,
    roundStatuses: {},
    scoringDrafts: {},
    scoringPlayerIndex: 0,
    rounds: [],
    editingRoundNumber: null,
  }
}

export function createRoundStatuses(players: Player[]): Record<string, PlayerRoundStatus> {
  const map: Record<string, PlayerRoundStatus> = {}
  for (const p of players) {
    map[p.id] = 'playing'
  }
  return map
}

export function startGame(
  playerNames: string[],
  targetScore = DEFAULT_TARGET_SCORE,
): GameState {
  const cleaned = playerNames.map((n) => n.trim()).filter((n) => n.length > 0)
  const players: Player[] = cleaned.map((name, index) => ({
    id: `p_${index + 1}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    color: PLAYER_COLORS[index % PLAYER_COLORS.length],
  }))

  return {
    phase: 'round',
    players,
    targetScore,
    currentRoundNumber: 1,
    dealerIndex: 0,
    roundStatuses: createRoundStatuses(players),
    scoringDrafts: {},
    scoringPlayerIndex: 0,
    rounds: [],
    editingRoundNumber: null,
  }
}

export function beginRoundScoring(state: GameState): GameState {
  const drafts: Record<string, PlayerHandDraft> = {}
  for (const player of state.players) {
    const status = state.roundStatuses[player.id] ?? 'playing'
    drafts[player.id] = createEmptyHand(status === 'busted')
  }

  // Start on the first player who did not bust, or 0 if everyone busted
  const firstActiveIndex = state.players.findIndex(
    (p) => (state.roundStatuses[p.id] ?? 'playing') !== 'busted',
  )

  return {
    ...state,
    phase: 'scoring',
    scoringDrafts: drafts,
    scoringPlayerIndex: firstActiveIndex >= 0 ? firstActiveIndex : 0,
    editingRoundNumber: null,
  }
}

export function beginEditRound(state: GameState, roundNumber: number): GameState {
  const targetRound = state.rounds.find((r) => r.roundNumber === roundNumber)
  if (!targetRound) return state

  const drafts: Record<string, PlayerHandDraft> = {}
  for (const player of state.players) {
    const existing = targetRound.results[player.id]
    drafts[player.id] = existing
      ? {
          numbers: [...existing.hand.numbers],
          modifiers: [...existing.hand.modifiers],
          hasMultiplier: existing.hand.hasMultiplier,
          busted: existing.hand.busted,
          manualOverride: existing.hand.manualOverride ?? null,
        }
      : createEmptyHand(false)
  }

  return {
    ...state,
    phase: 'scoring',
    scoringDrafts: drafts,
    scoringPlayerIndex: 0,
    editingRoundNumber: roundNumber,
  }
}

export function commitRoundScoring(state: GameState): GameState {
  const results: Record<string, PlayerRoundResult> = {}
  for (const player of state.players) {
    const hand = state.scoringDrafts[player.id] ?? createEmptyHand(false)
    results[player.id] = {
      playerId: player.id,
      hand,
      breakdown: calculateHandScore(hand),
    }
  }

  let updatedRounds: CompletedRound[]
  let nextRoundNumber = state.currentRoundNumber
  let nextDealerIndex = state.dealerIndex

  if (state.editingRoundNumber !== null) {
    updatedRounds = state.rounds.map((r) =>
      r.roundNumber === state.editingRoundNumber
        ? { ...r, results, completedAt: Date.now() }
        : r,
    )
  } else {
    const completed: CompletedRound = {
      roundNumber: state.currentRoundNumber,
      dealerIndex: state.dealerIndex,
      results,
      completedAt: Date.now(),
    }
    updatedRounds = [...state.rounds, completed]
    nextRoundNumber = state.currentRoundNumber + 1
    nextDealerIndex =
      state.players.length > 0 ? (state.dealerIndex + 1) % state.players.length : 0
  }

  const winners = getWinners(state.players, updatedRounds, state.targetScore)
  const isGameOver = winners.length > 0
  const isEditing = state.editingRoundNumber !== null

  return {
    ...state,
    phase: isGameOver ? 'game-over' : 'round',
    rounds: updatedRounds,
    currentRoundNumber: nextRoundNumber,
    dealerIndex: nextDealerIndex,
    roundStatuses:
      isGameOver || isEditing ? state.roundStatuses : createRoundStatuses(state.players),
    scoringDrafts: {},
    scoringPlayerIndex: 0,
    editingRoundNumber: null,
  }
}

export function startNextRound(state: GameState): GameState {
  return {
    ...state,
    phase: 'round',
    roundStatuses: createRoundStatuses(state.players),
    scoringDrafts: {},
    scoringPlayerIndex: 0,
    editingRoundNumber: null,
  }
}

export function restartWithSamePlayers(state: GameState): GameState {
  return {
    ...state,
    phase: 'round',
    currentRoundNumber: 1,
    dealerIndex: 0,
    roundStatuses: createRoundStatuses(state.players),
    scoringDrafts: {},
    scoringPlayerIndex: 0,
    rounds: [],
    editingRoundNumber: null,
  }
}
