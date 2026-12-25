import { useState } from 'react'
import { GameOverScreen } from './components/GameOverScreen'
import { Header } from './components/Header'
import { RoundScreen } from './components/RoundScreen'
import { ScoreboardModal } from './components/ScoreboardModal'
import { ScoringScreen } from './components/ScoringScreen'
import { SetupScreen } from './components/SetupScreen'
import { usePersistentGame } from './hooks/usePersistentGame'
import { usePwaInstall } from './hooks/usePwaInstall'
import {
  beginEditRound,
  beginRoundScoring,
  commitRoundScoring,
  getWinners,
  restartWithSamePlayers,
  startGame,
  startNextRound,
  type PlayerHandDraft,
  type PlayerRoundStatus,
} from './lib/flip7'

export function App() {
  const { state, setState, resetAll } = usePersistentGame()
  const { canInstall, promptInstall } = usePwaInstall()
  const [scoreboardOpen, setScoreboardOpen] = useState(false)
  const [confirmResetOpen, setConfirmResetOpen] = useState(false)

  const handleStartGame = (playerNames: string[], targetScore: number) => {
    setState(startGame(playerNames, targetScore))
  }

  const handleSetPlayerStatus = (playerId: string, status: PlayerRoundStatus) => {
    setState((prev) => ({
      ...prev,
      roundStatuses: {
        ...prev.roundStatuses,
        [playerId]: status,
      },
    }))
  }

  const handleEndRound = () => {
    setState((prev) => beginRoundScoring(prev))
  }

  const handleUpdateDraft = (playerId: string, hand: PlayerHandDraft) => {
    setState((prev) => ({
      ...prev,
      scoringDrafts: {
        ...prev.scoringDrafts,
        [playerId]: hand,
      },
    }))
  }

  const handleCancelScoring = () => {
    setState((prev) => {
      if (prev.editingRoundNumber !== null) {
        const hasWinner = getWinners(prev.players, prev.rounds, prev.targetScore).length > 0
        return {
          ...prev,
          phase: hasWinner ? 'game-over' : 'round',
          editingRoundNumber: null,
          scoringDrafts: {},
          scoringPlayerIndex: 0,
        }
      }
      return {
        ...prev,
        phase: 'round',
        scoringDrafts: {},
        scoringPlayerIndex: 0,
      }
    })
  }

  const handleConfirmRound = () => {
    setState((prev) => commitRoundScoring(prev))
  }

  const handleStartNextRound = () => {
    setState((prev) => startNextRound(prev))
  }

  const handleEditRound = (roundNumber: number) => {
    setState((prev) => beginEditRound(prev, roundNumber))
  }

  const handleRematch = () => {
    setState((prev) => restartWithSamePlayers(prev))
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header
        phase={state.phase}
        roundNumber={state.currentRoundNumber}
        targetScore={state.targetScore}
        canInstall={canInstall}
        onInstall={promptInstall}
        onOpenScoreboard={() => setScoreboardOpen(true)}
        onRequestNewGame={() => setConfirmResetOpen(true)}
      />

      <main className="flex flex-1 flex-col">
        {state.phase === 'setup' && <SetupScreen onStartGame={handleStartGame} />}

        {state.phase === 'round' && (
          <RoundScreen
            roundNumber={state.currentRoundNumber}
            dealerIndex={state.dealerIndex}
            players={state.players}
            targetScore={state.targetScore}
            rounds={state.rounds}
            statuses={state.roundStatuses}
            onSetPlayerStatus={handleSetPlayerStatus}
            onEndRound={handleEndRound}
            onEditLastRound={() => {
              const last = state.rounds[state.rounds.length - 1]
              if (last) handleEditRound(last.roundNumber)
            }}
          />
        )}

        {state.phase === 'scoring' && (
          <ScoringScreen
            roundNumber={state.editingRoundNumber ?? state.currentRoundNumber}
            isEditing={state.editingRoundNumber !== null}
            players={state.players}
            targetScore={state.targetScore}
            rounds={state.rounds}
            roundStatuses={state.roundStatuses}
            drafts={state.scoringDrafts}
            activeIndex={state.scoringPlayerIndex}
            onSelectPlayerIndex={(idx) =>
              setState((prev) => ({ ...prev, scoringPlayerIndex: idx }))
            }
            onUpdateDraft={handleUpdateDraft}
            onCancel={handleCancelScoring}
            onConfirmRound={handleConfirmRound}
          />
        )}

        {state.phase === 'game-over' && (
          <GameOverScreen
            players={state.players}
            rounds={state.rounds}
            targetScore={state.targetScore}
            onRematch={handleRematch}
            onNewGame={resetAll}
            onPlayTiebreaker={handleStartNextRound}
            onEditRound={handleEditRound}
          />
        )}
      </main>

      <ScoreboardModal
        open={scoreboardOpen}
        players={state.players}
        rounds={state.rounds}
        targetScore={state.targetScore}
        onClose={() => setScoreboardOpen(false)}
        onEditRound={handleEditRound}
      />

      {/* Confirm Reset Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213d]/55 p-4 backdrop-blur-xs"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-black text-[#14213d]">¿Reiniciar partida?</h2>
            <p className="mt-1.5 text-sm text-[#14213d]/65">
              Podés empezar de cero con los mismos jugadores o crear una partida con jugadores
              nuevos.
            </p>
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={() => {
                  handleRematch()
                  setConfirmResetOpen(false)
                }}
                className="flex h-11 w-full items-center justify-center rounded-2xl bg-[#14213d] text-sm font-bold text-white active:scale-95"
              >
                Reiniciar con mismos jugadores
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAll()
                  setConfirmResetOpen(false)
                }}
                className="flex h-11 w-full items-center justify-center rounded-2xl bg-[#e63946] text-sm font-bold text-white active:scale-95"
              >
                Nueva partida (cambiar jugadores)
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-2xl bg-[#f6f1e7] text-sm font-bold text-[#14213d]/75 active:scale-95"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
