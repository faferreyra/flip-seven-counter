import { useEffect, useState } from 'react'
import { createInitialGameState, createRoundStatuses, type GameState } from '../lib/flip7'

const STORAGE_KEY = 'flip7-counter-state:v1'

function loadSavedState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialGameState()
    const parsed = JSON.parse(raw) as Partial<GameState> & { phase?: string }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.players)) {
      return createInitialGameState()
    }
    const merged: GameState = {
      ...createInitialGameState(),
      ...(parsed as Partial<GameState>),
    }
    if ((parsed.phase as string) === 'round-summary') {
      return {
        ...merged,
        phase: 'round',
        roundStatuses: createRoundStatuses(merged.players),
      }
    }
    return merged
  } catch {
    return createInitialGameState()
  }
}

export function usePersistentGame() {
  const [state, setState] = useState<GameState>(() => loadSavedState())

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state])

  const resetAll = () => {
    const fresh = createInitialGameState()
    setState(fresh)
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore
    }
  }

  return { state, setState, resetAll }
}
