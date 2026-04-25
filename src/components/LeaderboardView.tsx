import { useEffect, useState } from 'react'
import type { LeaderboardEntry, LeaderboardPeriod } from '../types'
import { getLeaderboard } from '../engine'
import { fetchOnlineLeaderboard } from '../onlineLeaderboard'
import { isOnline } from '../supabase'

const PERIODS: { id: LeaderboardPeriod; label: string }[] = [
  { id: 'today',   label: 'Today' },
  { id: 'week',    label: 'Week' },
  { id: 'month',   label: 'Month' },
  { id: 'allTime', label: 'All Time' },
]

interface Props {
  onBack: () => void
}

export default function LeaderboardView({ onBack }: Props) {
  const [period, setPeriod] = useState<LeaderboardPeriod>('today')
  const [entries, setEntries] = useState<LeaderboardEntry[]>(() => getLeaderboard(period))
  const [loading, setLoading] = useState(isOnline)
  const [source, setSource] = useState<'global' | 'local'>(isOnline ? 'global' : 'local')

  useEffect(() => {
    let cancelled = false
    if (!isOnline) {
      setEntries(getLeaderboard(period))
      setSource('local')
      setLoading(false)
      return
    }
    setLoading(true)
    fetchOnlineLeaderboard(period)
      .then(remote => {
        if (cancelled) return
        if (remote.length > 0) {
          setEntries(remote)
          setSource('global')
        } else {
          // Empty global response — fall back to local so the user still sees their own runs
          setEntries(getLeaderboard(period))
          setSource('local')
        }
        setLoading(false)
      })
      .catch(() => {
        if (cancelled) return
        setEntries(getLeaderboard(period))
        setSource('local')
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [period])

  function rankBg(rank: number): string {
    if (rank === 1) return 'from-yellow-500 to-orange-400'
    if (rank === 2) return 'from-slate-400 to-slate-500'
    if (rank === 3) return 'from-amber-700 to-amber-600'
    return 'from-pg-border to-pg-border'
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* header */}
      <div className="flex items-center gap-3 px-5 pt-4 pb-3 border-b border-pg-border/50">
        <button onClick={onBack} className="text-pg-secondary text-sm font-medium active:opacity-60">
          ← Back
        </button>
        <h1 className="text-lg font-black text-white flex-1 text-center">Training Ladder</h1>
        <div className="w-12 text-right">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider ${
              loading ? 'text-pg-secondary'
                : source === 'global' ? 'text-pg-gold'
                : 'text-pg-secondary'
            }`}
          >
            {loading ? '…' : source === 'global' ? 'Global' : 'Local'}
          </span>
        </div>
      </div>

      {/* period picker */}
      <div className="px-5 mb-4">
        <div className="flex moba-subpanel rounded-xl overflow-hidden">
          {PERIODS.map(p => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              className={`flex-1 py-2.5 text-xs font-semibold transition-all ${
                period === p.id
                  ? 'text-white'
                  : 'text-pg-secondary'
              }`}
              style={period === p.id ? { background: 'linear-gradient(160deg,#e7c779 0%, #c4973c 55%, #9b6f20 100%)', color: '#241500' } : {}}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* list */}
      <div className="flex-1 overflow-y-auto px-5 pb-8">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <span className="text-5xl">🏆</span>
            <p className="text-pg-secondary text-sm">No scores yet for this period.</p>
            <p className="text-pg-secondary text-xs opacity-60">
              {period === 'today' ? "Play today's daily to appear here." : 'Play more games to populate this leaderboard.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {entries.map((entry, idx) => {
              const rank = idx + 1
              return (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 moba-panel rounded-xl p-3.5"
                >
                  {/* rank */}
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-b ${rankBg(rank)} flex items-center justify-center shrink-0`}>
                    <span className="text-white text-xs font-black">{rank}</span>
                  </div>

                  {/* info */}
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-semibold text-sm truncate">{entry.handle}</div>
                    <div className="text-pg-secondary text-xs flex items-center gap-1.5 mt-0.5">
                      <span>{entry.correctCount}/{entry.totalRounds} correct</span>
                      {period !== 'today' && (
                        <>
                          <span>·</span>
                          <span>{entry.dailyId}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* score */}
                  <div className="text-right shrink-0">
                    <div className="text-white font-black text-base tabular-nums">{entry.score}</div>
                    <div className="text-pg-secondary text-xs">pts</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
