import { supabase } from './supabase'
import type { GameState, UserPrefs, LeaderboardEntry, LeaderboardPeriod } from './types'
import { totalScore, displayHandle, todayISO } from './engine'

interface RemoteRow {
  id: string
  daily_id: string
  handle: string
  score: number
  correct_count: number
  total_rounds: number
  created_at: string
}

function rowToEntry(r: RemoteRow): LeaderboardEntry {
  return {
    id: r.id,
    dailyId: r.daily_id,
    handle: r.handle,
    score: r.score,
    correctCount: r.correct_count,
    totalRounds: r.total_rounds,
    createdAt: r.created_at,
  }
}

/**
 * Fire-and-forget submission to the global leaderboard.
 * Failures are non-fatal — the local leaderboard still records the score.
 */
export async function submitScoreOnline(state: GameState, prefs: UserPrefs): Promise<void> {
  if (!supabase) return
  const handle = displayHandle(prefs).slice(0, 30) || 'Anonymous'
  const payload = {
    daily_id: state.dailyId,
    handle,
    score: totalScore(state.answers),
    correct_count: state.answers.filter(a => a.isCorrect).length,
    total_rounds: state.rounds.length,
  }
  try {
    const { error } = await supabase.from('leaderboard').insert(payload)
    if (error) console.warn('[leaderboard] submit failed:', error.message)
  } catch (err) {
    console.warn('[leaderboard] submit threw:', err)
  }
}

/**
 * Fetch the global leaderboard for a given period.
 * Returns [] on any failure so callers can fall back to local data.
 */
export async function fetchOnlineLeaderboard(period: LeaderboardPeriod): Promise<LeaderboardEntry[]> {
  if (!supabase) return []
  let query = supabase
    .from('leaderboard')
    .select('*')
    .order('score', { ascending: false })
    .order('created_at', { ascending: true })
    .limit(200)

  if (period === 'today') {
    query = query.eq('daily_id', todayISO())
  } else if (period === 'week') {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 7)
    query = query.gte('created_at', cutoff.toISOString())
  } else if (period === 'month') {
    const cutoff = new Date()
    cutoff.setMonth(cutoff.getMonth() - 1)
    query = query.gte('created_at', cutoff.toISOString())
  }

  try {
    const { data, error } = await query
    if (error) {
      console.warn('[leaderboard] fetch failed:', error.message)
      return []
    }
    return (data as RemoteRow[]).map(rowToEntry)
  } catch (err) {
    console.warn('[leaderboard] fetch threw:', err)
    return []
  }
}
