import { useState } from 'react'
import type { GameState, UserPrefs } from './types'
import {
  todayISO, loadGameState, initGameState, saveGameState,
  loadPrefs, savePrefs, recordLeaderboardEntry, updateBestStreak,
  clearTodayLeaderboardEntries, clearTodayGameState,
} from './engine'
import { submitScoreOnline } from './onlineLeaderboard'
import HomeView from './components/HomeView'
import GameView from './components/GameView'
import ResultsView from './components/ResultsView'
import LeaderboardView from './components/LeaderboardView'
import SettingsView from './components/SettingsView'
import NamePromptModal from './components/NamePromptModal'

type View = 'home' | 'game' | 'results' | 'leaderboard' | 'settings'

export default function App() {
  const [prefs, setPrefs] = useState<UserPrefs>(() => loadPrefs())
  const [game, setGame] = useState<GameState | null>(() => loadGameState())
  const [view, setView] = useState<View>('home')
  const [pendingNameForGame, setPendingNameForGame] = useState<GameState | null>(null)

  const today = todayISO()
  const alreadyPlayed = game?.dailyId === today && game?.completed === true

  function handleStartGame() {
    if (alreadyPlayed) {
      setView('results')
      return
    }
    const existing = loadGameState()
    if (existing && !existing.completed) {
      setGame(existing)
    } else {
      const fresh = initGameState(today)
      setGame(fresh)
      saveGameState(fresh)
    }
    setView('game')
  }

  function handleGameUpdate(next: GameState) {
    setGame(next)
    if (next.completed) {
      const updatedPrefs = updateBestStreak(prefs, next.answers)
      if (updatedPrefs !== prefs) setPrefs(updatedPrefs)

      if (!updatedPrefs.hasNamed) {
        // First-time player — defer leaderboard write until they've claimed a handle
        setPendingNameForGame(next)
        setView('results')
      } else {
        recordLeaderboardEntry(next, updatedPrefs)
        void submitScoreOnline(next, updatedPrefs)
        setView('results')
      }
    }
  }

  function handleNameConfirm(handle: string) {
    const trimmed = handle.trim()
    const updated: UserPrefs = {
      ...prefs,
      handle: trimmed === prefs.generatedHandle ? '' : trimmed,
      hasNamed: true,
    }
    setPrefs(updated)
    savePrefs(updated)
    if (pendingNameForGame) {
      recordLeaderboardEntry(pendingNameForGame, updated)
      void submitScoreOnline(pendingNameForGame, updated)
      setPendingNameForGame(null)
    }
  }

  function handleUpdatePrefs(next: UserPrefs) {
    setPrefs(next)
    savePrefs(next)
  }

  function handleReplayToday() {
    clearTodayLeaderboardEntries()
    clearTodayGameState()
    const fresh = initGameState(today)
    saveGameState(fresh)
    setGame(fresh)
    setView('game')
  }

  function renderView() {
    switch (view) {
      case 'home':
        return (
          <HomeView
            alreadyPlayed={alreadyPlayed}
            game={alreadyPlayed ? game : null}
            onPlay={handleStartGame}
            onLeaderboard={() => setView('leaderboard')}
            onSettings={() => setView('settings')}
          />
        )
      case 'game':
        return game ? (
          <GameView
            game={game}
            onUpdate={handleGameUpdate}
            onBack={() => setView('home')}
          />
        ) : null
      case 'results':
        return game ? (
          <ResultsView
            game={game}
            prefs={prefs}
            onHome={() => setView('home')}
            onLeaderboard={() => setView('leaderboard')}
          />
        ) : null
      case 'leaderboard':
        return <LeaderboardView onBack={() => setView('home')} />
      case 'settings':
        return (
          <SettingsView
            prefs={prefs}
            onUpdate={handleUpdatePrefs}
            onReplayToday={handleReplayToday}
            onBack={() => setView('home')}
          />
        )
    }
  }

  return (
    <div className="min-h-full max-w-md mx-auto flex flex-col safe-top">
      {renderView()}
      {pendingNameForGame && (
        <NamePromptModal
          generatedHandle={prefs.generatedHandle}
          onConfirm={handleNameConfirm}
        />
      )}
    </div>
  )
}
