import { describe, expect, it } from 'vitest'
import {
  beginEditRound,
  beginRoundScoring,
  calculateHandScore,
  commitRoundScoring,
  createEmptyHand,
  getPlayerTotals,
  getStandings,
  getWinners,
  startGame,
  toggleAdditiveModifier,
  toggleMultiplier,
  toggleNumberCard,
} from './flip7'

describe('Flip 7 scoring engine', () => {
  it('sums unique number cards correctly', () => {
    let hand = createEmptyHand()
    hand = toggleNumberCard(hand, 0)
    hand = toggleNumberCard(hand, 5)
    hand = toggleNumberCard(hand, 12)

    const breakdown = calculateHandScore(hand)
    expect(breakdown.numberSum).toBe(17)
    expect(breakdown.multipliedNumberSum).toBe(17)
    expect(breakdown.modifierSum).toBe(0)
    expect(breakdown.flip7Bonus).toBe(0)
    expect(breakdown.isFlip7).toBe(false)
    expect(breakdown.total).toBe(17)
  })

  it('applies x2 multiplier ONLY to number cards, not additive modifiers or Flip 7 bonus', () => {
    let hand = createEmptyHand()
    for (const n of [1, 2, 3, 4, 5, 6, 7] as const) {
      hand = toggleNumberCard(hand, n)
    }
    hand = toggleAdditiveModifier(hand, 4)
    hand = toggleAdditiveModifier(hand, 6)
    hand = toggleMultiplier(hand)

    // Number sum = 28 -> x2 = 56; modifiers = +10; Flip 7 = +15 -> total = 81
    const breakdown = calculateHandScore(hand)
    expect(breakdown.numberSum).toBe(28)
    expect(breakdown.multipliedNumberSum).toBe(56)
    expect(breakdown.modifierSum).toBe(10)
    expect(breakdown.isFlip7).toBe(true)
    expect(breakdown.flip7Bonus).toBe(15)
    expect(breakdown.total).toBe(81)
  })

  it('prevents selecting more than 7 unique number cards', () => {
    let hand = createEmptyHand()
    for (const n of [0, 1, 2, 3, 4, 5, 6] as const) {
      hand = toggleNumberCard(hand, n)
    }
    hand = toggleNumberCard(hand, 12)
    expect(hand.numbers).toHaveLength(7)
    expect(hand.numbers).not.toContain(12)
  })

  it('scores 0 when busted regardless of selected cards', () => {
    const hand = {
      ...createEmptyHand(true),
      numbers: [10, 11, 12] as (0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12)[],
      modifiers: [10] as (2 | 4 | 6 | 8 | 10)[],
      hasMultiplier: true,
      busted: true,
    }
    const breakdown = calculateHandScore(hand)
    expect(breakdown.busted).toBe(true)
    expect(breakdown.total).toBe(0)
  })

  it('allows scoring modifier-only hands (e.g. frozen before drawing a number card)', () => {
    let hand = createEmptyHand()
    hand = toggleAdditiveModifier(hand, 8)
    hand = toggleMultiplier(hand)
    const breakdown = calculateHandScore(hand)
    expect(breakdown.numberSum).toBe(0)
    expect(breakdown.modifierSum).toBe(8)
    expect(breakdown.total).toBe(8)
  })

  it('runs a full multi-round game, rotates dealer, detects winners at target score, and supports editing past rounds', () => {
    let state = startGame(['Ana', 'Beto', 'Cami'], 50)
    expect(state.phase).toBe('round')
    expect(state.dealerIndex).toBe(0)

    // Beto busts during round 1
    state = {
      ...state,
      roundStatuses: {
        ...state.roundStatuses,
        [state.players[0].id]: 'passed',
        [state.players[1].id]: 'busted',
        [state.players[2].id]: 'passed',
      },
    }

    state = beginRoundScoring(state)
    expect(state.phase).toBe('scoring')
    expect(state.scoringDrafts[state.players[1].id].busted).toBe(true)

    // Ana scores 12 + 11 = 23, Cami scores 10 + 9 + (+4) = 23
    state = {
      ...state,
      scoringDrafts: {
        ...state.scoringDrafts,
        [state.players[0].id]: {
          ...createEmptyHand(),
          numbers: [11, 12],
        },
        [state.players[2].id]: {
          ...createEmptyHand(),
          numbers: [9, 10],
          modifiers: [4],
        },
      },
    }

    state = commitRoundScoring(state)
    expect(state.phase).toBe('round')
    expect(state.currentRoundNumber).toBe(2)
    expect(state.dealerIndex).toBe(1)
    expect(state.roundStatuses[state.players[0].id]).toBe('playing')
    expect(state.roundStatuses[state.players[1].id]).toBe('playing')
    expect(state.roundStatuses[state.players[2].id]).toBe('playing')

    const totalsAfterR1 = getPlayerTotals(state.players, state.rounds)
    expect(totalsAfterR1[state.players[0].id]).toBe(23)
    expect(totalsAfterR1[state.players[1].id]).toBe(0)
    expect(totalsAfterR1[state.players[2].id]).toBe(23)

    // Round 2 starts automatically: Ana crosses 50 and Cami crosses 50 higher -> Cami wins
    state = beginRoundScoring(state)
    state = {
      ...state,
      scoringDrafts: {
        ...state.scoringDrafts,
        [state.players[0].id]: {
          ...createEmptyHand(),
          numbers: [10, 11, 12], // 33 -> total 56
        },
        [state.players[1].id]: createEmptyHand(true),
        [state.players[2].id]: {
          ...createEmptyHand(),
          numbers: [10, 11, 12],
          modifiers: [10], // 43 -> total 66
        },
      },
    }
    state = commitRoundScoring(state)
    expect(state.phase).toBe('game-over')

    const winners = getWinners(state.players, state.rounds, state.targetScore)
    expect(winners).toHaveLength(1)
    expect(winners[0].player.name).toBe('Cami')
    expect(winners[0].total).toBe(66)

    // Edit round 1 so Ana had +10 more -> tie at 66!
    state = beginEditRound(state, 1)
    state = {
      ...state,
      scoringDrafts: {
        ...state.scoringDrafts,
        [state.players[0].id]: {
          ...state.scoringDrafts[state.players[0].id],
          modifiers: [10],
        },
      },
    }
    state = commitRoundScoring(state)
    const tiedWinners = getWinners(state.players, state.rounds, state.targetScore)
    expect(tiedWinners).toHaveLength(2)
    const standings = getStandings(state.players, state.rounds)
    expect(standings[0].rank).toBe(1)
    expect(standings[1].rank).toBe(1)
    expect(standings[2].rank).toBe(3)
  })
})
