import { useState } from 'react'
import type { UserPrefs } from '../types'
import { generateSafeHandle, savePrefs } from '../engine'

interface Props {
  prefs: UserPrefs
  onUpdate: (next: UserPrefs) => void
  onReplayToday: () => void
  onBack: () => void
}

export default function SettingsView({ prefs, onUpdate, onReplayToday, onBack }: Props) {
  const [handle, setHandle] = useState(prefs.handle)
  const [saved, setSaved] = useState(false)
  const [confirmReplay, setConfirmReplay] = useState(false)

  function handleReplay() {
    if (!confirmReplay) {
      setConfirmReplay(true)
      setTimeout(() => setConfirmReplay(false), 4000)
      return
    }
    onReplayToday()
  }

  function handleSave() {
    const next = { ...prefs, handle: handle.trim() }
    savePrefs(next)
    onUpdate(next)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  function handleRegenerate() {
    const next = { ...prefs, generatedHandle: generateSafeHandle(), handle: '' }
    setHandle('')
    savePrefs(next)
    onUpdate(next)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="flex flex-col min-h-full px-5">
      {/* header */}
      <div className="flex items-center gap-3 pt-4 pb-6 border-b border-pg-border/50">
        <button onClick={onBack} className="text-pg-secondary text-sm font-medium active:opacity-60">
          ← Back
        </button>
        <h1 className="text-lg font-black text-white flex-1 text-center">Profile & Training</h1>
        <div className="w-12" />
      </div>

      {/* handle */}
      <div className="moba-panel rounded-2xl p-5 mb-4 mt-4">
        <label className="text-xs font-bold text-pg-secondary uppercase tracking-wider">
          Summoner Handle
        </label>
        <input
          type="text"
          value={handle}
          onChange={e => setHandle(e.target.value)}
          placeholder={prefs.generatedHandle}
          maxLength={30}
          className="w-full mt-3 bg-transparent text-white text-base font-semibold outline-none border-b border-pg-border pb-2 placeholder:text-pg-muted"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-pg-secondary text-xs leading-snug">
            Auto-handle ready
          </p>
          <button
            onClick={handleRegenerate}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg moba-subpanel text-pg-secondary whitespace-nowrap"
          >
            Regenerate
          </button>
        </div>
      </div>

      {/* stats */}
      <div className="moba-subpanel rounded-2xl p-5 mb-6">
        <div className="text-xs font-bold text-pg-secondary uppercase tracking-wider mb-4">Stats</div>
        <div className="flex items-center justify-between">
          <span className="text-pg-secondary text-sm">Best streak</span>
          <span className="text-white font-black text-lg">🔥 {prefs.bestStreak}</span>
        </div>
      </div>

      {/* today's run */}
      <div className="moba-subpanel rounded-2xl p-5 mb-6">
        <div className="text-xs font-bold text-pg-secondary uppercase tracking-wider mb-3">
          Today's Run
        </div>
        <p className="text-pg-secondary text-sm leading-snug mb-4">
          Restart today's puzzle from round 1. Your current score for today is wiped from the leaderboard.
        </p>
        <button
          onClick={handleReplay}
          className={`w-full py-3 rounded-xl font-semibold text-sm border transition-colors ${
            confirmReplay
              ? 'border-pg-wrong text-pg-wrong bg-pg-wrong/10'
              : 'border-pg-gold/60 text-pg-gold active:opacity-70'
          }`}
        >
          {confirmReplay ? 'Tap again to confirm — wipes today' : '↻ Replay today'}
        </button>
      </div>

      {/* about */}
      <div className="moba-subpanel rounded-2xl p-5 mb-6">
        <div className="text-xs font-bold text-pg-secondary uppercase tracking-wider mb-3">About</div>
        <p className="text-pg-secondary text-sm leading-relaxed">
          <strong className="text-white">Prompt Guess · LoL Edition</strong><br />
          Daily macro-style puzzle: inspect an AI answer and identify the likely player prompt. One shared challenge per day, five rounds.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-pg-secondary">
          <span className="px-2 py-1 bg-pg-border rounded-lg">🟩 Correct</span>
          <span className="px-2 py-1 bg-pg-border rounded-lg">🟥 Wrong</span>
          <span className="px-2 py-1 bg-pg-border rounded-lg">🟨 Correct (50/50 used)</span>
        </div>
      </div>

      <div className="mt-auto pb-8 safe-bottom">
        <button
          onClick={handleSave}
          className="w-full py-4 rounded-2xl font-bold text-base active:scale-95 transition-transform moba-cta"
        >
          {saved ? '✓ Saved!' : 'Save'}
        </button>
      </div>
    </div>
  )
}
