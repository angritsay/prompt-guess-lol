import { useEffect, useMemo, useState } from 'react'
import type { GameState } from '../types'
import { getWeeklyActivity, totalScore } from '../engine'

interface Props {
  alreadyPlayed: boolean
  game: GameState | null
  onPlay: () => void
  onLeaderboard: () => void
  onSettings: () => void
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
    </svg>
  )
}

function getCountdownParts() {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  const diff = midnight.getTime() - now.getTime()
  const h = Math.floor(diff / 3_600_000)
  const m = Math.floor((diff % 3_600_000) / 60_000)
  const s = Math.floor((diff % 60_000) / 1000)
  return {
    hh: String(h).padStart(2, '0'),
    mm: String(m).padStart(2, '0'),
    ss: String(s).padStart(2, '0'),
  }
}

export default function HomeView({ alreadyPlayed, game, onPlay, onLeaderboard, onSettings }: Props) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const score = game ? totalScore(game.answers) : 0
  const countdown = getCountdownParts()
  const today = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const weekly = useMemo(() => getWeeklyActivity(), [now.toDateString()])

  return (
    <div className="flex flex-col min-h-full">
      <header className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-pg-border/60">
        <div className="flex items-center gap-2">
          <span className="font-black text-white tracking-wide text-base">RIFT PROMPT DAILY</span>
        </div>

        <button
          onClick={onSettings}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-pg-card border border-pg-border text-pg-secondary active:opacity-60 transition-opacity"
          aria-label="Profile / Settings"
        >
          <PersonIcon />
        </button>
      </header>

      <main className="flex-1 flex flex-col px-5 pt-6 gap-5">
        <div>
          <div className="text-white font-black text-3xl leading-tight">{today}</div>
          <p className="text-pg-secondary text-sm mt-2 leading-relaxed">
            5 rounds unlock once per day. Everyone gets the same puzzle set.
            Return tomorrow for a new one.
          </p>
        </div>

        <div className="moba-panel rounded-2xl px-5 py-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 moba-toprule" />
          <p className="text-[11px] uppercase tracking-[0.24em] text-pg-secondary font-semibold mb-2">
            Next unlock in
          </p>
          <div className="moba-gold-text text-[54px] leading-none font-black tabular-nums">
            {countdown.hh}:{countdown.mm}:{countdown.ss}
          </div>
          <p className="text-pg-secondary text-xs mt-3">
            Daily resets at midnight local time.
          </p>
        </div>

        {alreadyPlayed && game && (
          <div className="moba-panel rounded-2xl p-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-pg-secondary uppercase tracking-wider font-semibold mb-1">
                  Today's score
                </div>
                <div
                  className="text-3xl font-black tabular-nums"
                  style={{ color: '#C4973C' }}
                >
                  {score}
                  <span className="text-base font-semibold text-pg-secondary ml-1">pts</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-pg-secondary uppercase tracking-wider font-semibold mb-1">
                  Correct
                </div>
                <div className="text-3xl font-black text-white tabular-nums">
                  {game.answers.filter(a => a.isCorrect).length}
                  <span className="text-base font-semibold text-pg-secondary">/{game.rounds.length}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="shrink-0 flex items-end gap-2">
            <div className="text-white font-black leading-none text-[76px] tabular-nums">
              {weekly.activeCount}
            </div>
          </div>

          <div className="flex-1">
            <div className="grid grid-cols-7 gap-2">
              {weekly.days.map(day => (
                <div key={day.id} className="moba-subpanel rounded-xl py-2 text-center">
                  <div className="text-[10px] text-pg-secondary mb-1">{day.label}</div>
                  <div className={day.active ? 'text-[18px]' : 'text-[18px] opacity-35'}>
                    🔥
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-auto" />
      </main>

      <div className="px-5 pt-4 pb-6 safe-bottom flex flex-col gap-3">
        <button
          onClick={onPlay}
          className="w-full py-4 rounded-xl font-black text-base active:scale-95 transition-transform moba-cta"
        >
          {alreadyPlayed ? 'Open today\'s result' : 'Open today\'s puzzle'}
        </button>

        <button
          onClick={onLeaderboard}
          className="w-full py-3 rounded-xl font-semibold text-sm text-pg-secondary moba-subpanel active:opacity-60"
        >
          🏆 Leaderboard
        </button>
      </div>
    </div>
  )
}
