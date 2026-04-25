import { ALL_ROUNDS } from './data'
import type { Answer, GameState, LeaderboardEntry, LeaderboardPeriod, Round, UserPrefs } from './types'

const ROUNDS_PER_DAY = 5

// ─── Time-based scoring ──────────────────────────────────────────────────────
// Each round: a brief read window, then a live score that decays.
// Player earns the *current* live value at the moment they pick a correct answer.
// 50/50 immediately halves the live value (and any future decayed value).
export const READ_TIME_MS = 7_000
export const ANSWER_TIME_MS = 15_000
export const MAX_POINTS = 200
export const MIN_POINTS = 20
export const FIFTY_FIFTY_MULT = 0.5

export function computeLiveScore(answerElapsedMs: number, usedFiftyFifty: boolean): number {
  const t = Math.max(0, Math.min(1, answerElapsedMs / ANSWER_TIME_MS))
  const base = MAX_POINTS - (MAX_POINTS - MIN_POINTS) * t
  const mul = usedFiftyFifty ? FIFTY_FIFTY_MULT : 1
  return Math.round(base * mul)
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

export function todayISO(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function parseDate(iso: string): Date | null {
  const parts = iso.split('-')
  if (parts.length !== 3) return null
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  return isNaN(d.getTime()) ? null : d
}

// ─── Deterministic shuffle ────────────────────────────────────────────────────

function seededRng(seed: string): () => number {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0
  }
  return () => {
    h ^= h << 13; h ^= h >> 17; h ^= h << 5
    return (h >>> 0) / 0xffffffff
  }
}

function deterministicShuffle<T>(arr: T[], seed: string): T[] {
  const rng = seededRng(seed)
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// ─── Daily round selection ────────────────────────────────────────────────────

export function getDailyRounds(dailyId: string): Round[] {
  const shuffled = deterministicShuffle(ALL_ROUNDS, dailyId)
  return shuffled.slice(0, Math.min(ROUNDS_PER_DAY, shuffled.length))
}

// ─── Scoring helpers ──────────────────────────────────────────────────────────

export function streakAt(answers: Answer[]): number {
  let streak = 0
  for (let i = answers.length - 1; i >= 0; i--) {
    if (answers[i].isCorrect) streak++
    else break
  }
  return streak
}

export function totalScore(answers: Answer[]): number {
  return answers.reduce((sum, a) => sum + (a.isCorrect ? a.points : 0), 0)
}

export const MAX_TOTAL_SCORE = MAX_POINTS * ROUNDS_PER_DAY

export function gridEmoji(answers: Answer[]): string {
  return answers.map(a => {
    if (!a.isCorrect) return '🟥'
    return a.usedFiftyFifty ? '🟨' : '🟩'
  }).join('')
}

// ─── Game state persistence ───────────────────────────────────────────────────

const KEY_STATE = 'pg.lol.gameState'

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY_STATE)
    if (!raw) return null
    const state: GameState = JSON.parse(raw)
    return state.dailyId === todayISO() ? state : null
  } catch {
    return null
  }
}

export function saveGameState(state: GameState): void {
  localStorage.setItem(KEY_STATE, JSON.stringify(state))
}

export function initGameState(dailyId: string): GameState {
  return {
    dailyId,
    rounds: getDailyRounds(dailyId),
    answers: [],
    fiftyFiftyUsedIds: [],
    completed: false,
  }
}

// ─── Game actions ─────────────────────────────────────────────────────────────

export function applyAnswer(
  state: GameState,
  roundIdx: number,
  chosenIndex: number,
  awardedPoints: number,
): GameState {
  const round = state.rounds[roundIdx]
  const isCorrect = chosenIndex === round.correctIndex
  const usedFiftyFifty = state.fiftyFiftyUsedIds.includes(round.id)
  const points = isCorrect ? Math.max(0, Math.round(awardedPoints)) : 0

  const newAnswers: Answer[] = [
    ...state.answers,
    { roundId: round.id, chosenIndex, isCorrect, usedFiftyFifty, points },
  ]
  const completed = newAnswers.length === state.rounds.length

  const newState: GameState = { ...state, answers: newAnswers, completed }
  saveGameState(newState)
  return newState
}

export function applyFiftyFifty(state: GameState, roundId: string): GameState {
  if (state.fiftyFiftyUsedIds.includes(roundId)) return state
  const newState = { ...state, fiftyFiftyUsedIds: [...state.fiftyFiftyUsedIds, roundId] }
  saveGameState(newState)
  return newState
}

/** Returns which 2 wrong option indices to eliminate (deterministic per roundId). */
export function fiftyFiftyEliminate(round: Round): number[] {
  const wrong = round.options
    .map((_, i) => i)
    .filter(i => i !== round.correctIndex)
  // deterministic pick: take first two wrong based on correctIndex offset
  return wrong.slice(0, 2)
}

// ─── User prefs ───────────────────────────────────────────────────────────────

const KEY_PREFS = 'pg.lol.prefs'

// Adjectives lean into ranks, vibes, copypasta moods.
const HANDLE_ADJ = [
  // moods
  'Hardstuck', 'Coping', 'Tilted', 'Boosted', 'Inting', 'Griefing',
  'Smurfing', 'Cracked', 'Washed', 'Coached', 'Reformed',
  'Permabanned', 'Reportable', 'Honored', 'Outscaled', 'Locked-In',
  // ranks
  'Bronze', 'Iron', 'Silver', 'Gold', 'Plat', 'Emerald',
  'Diamond', 'Master', 'Unranked', 'Apex',
  // play-style
  'Backseat', 'Wifi', 'Auto-Filled', 'Hardcore',
  'Off-Meta', 'Solo-Q', 'ARAM-Only',
  // role-diff memes
  'Bot-Diff', 'Top-Diff', 'Mid-Diff', 'JG-Diff', 'Sup-Diff',
]

// Nouns lean into archetypes, copypasta identities, role mains.
const HANDLE_NOUN = [
  // identities
  'Andy', 'Enjoyer', 'Differ', 'OTP', 'Main', 'Smurf',
  // behaviors
  'Pinger', 'Muter', 'Reporter', 'Surrenderer', 'Forfeiter',
  'Dodger', 'Coper', 'Climber', 'Booster', 'Hardstucker', 'Reformer',
  // style
  'Tryhard', 'Casual', 'Coach', 'Lobby God', 'Q Skipper',
  'OPGG Stalker', 'Mute-All', 'FF15-Caller',
  // roles
  'Jungler', 'Botlaner', 'Toplaner', 'Midlaner', 'Sup Main', 'ADC',
]

function generateHandle(): string {
  // re-roll if adj === noun (e.g. shouldn't happen now, but cheap guard)
  for (let attempt = 0; attempt < 5; attempt++) {
    const adj = HANDLE_ADJ[Math.floor(Math.random() * HANDLE_ADJ.length)]
    const noun = HANDLE_NOUN[Math.floor(Math.random() * HANDLE_NOUN.length)]
    if (adj.toLowerCase() !== noun.toLowerCase()) return `${adj} ${noun}`
  }
  return `${HANDLE_ADJ[0]} ${HANDLE_NOUN[0]}`
}

export function generateSafeHandle(): string {
  return generateHandle()
}

function needsHandleRefresh(handle: string): boolean {
  const legacyWords = new Set([
    // gen-1 (smart-noun era)
    'verbose', 'cunning', 'anxious', 'rogue', 'empirical', 'dubious',
    'recursive', 'opaque', 'baroque', 'liminal', 'wistful', 'pedantic',
    'spectral', 'mercurial', 'reluctant', 'cryptic', 'devious', 'tepid',
    'furtive', 'laconic', 'semiotic', 'abstruse', 'sardonic', 'erratic',
    'syllogism', 'lemma', 'heuristic', 'theorem', 'axiom', 'paradox',
    'dialectic', 'cipher', 'algorithm', 'conjecture', 'corollary',
    'postulate', 'tautology', 'quorum', 'aphorism', 'construct',
    'cadence', 'fugue', 'manifold', 'nuance', 'subtext', 'footnote',
    'caveat', 'premise', 'tangent', 'ellipsis', 'motif', 'idiom',
    // gen-2 (corporate-LoL era — the boring "Tactical Pacesetter" set)
    'roaming', 'objective', 'tempo', 'lane', 'splitpush', 'scaling',
    'aggro', 'calculated', 'adaptive', 'steady', 'clutch', 'drafted',
    'mapwide', 'wavewise', 'tactical', 'patient', 'clean', 'focused',
    'relentless', 'riftwise', 'playmaking', 'silent',
    'shotcaller', 'pathfinder', 'wavekeeper', 'tracker', 'visionary',
    'lanecrafter', 'skirmisher', 'anchor', 'catalyst', 'harbinger',
    'frontliner', 'flanker', 'planner', 'outplay', 'backline',
    'pacesetter', 'strategist', 'sentinel', 'rival',
    'macromind', 'rotator', 'farmsmith', 'duelist', 'playbook',
  ])
  return handle
    .toLowerCase()
    .split(/\s+/)
    .some(word => legacyWords.has(word))
}

export function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(KEY_PREFS)
    if (raw) {
      const parsed: Partial<UserPrefs> = JSON.parse(raw)
      let next: UserPrefs = {
        handle: parsed.handle ?? '',
        generatedHandle: parsed.generatedHandle ?? generateHandle(),
        bestStreak: parsed.bestStreak ?? 0,
        // migration: anyone who previously typed a custom handle is "named"
        hasNamed: parsed.hasNamed ?? ((parsed.handle ?? '').trim().length > 0),
      }
      if (needsHandleRefresh(next.generatedHandle)) {
        next = { ...next, generatedHandle: generateHandle() }
      }
      localStorage.setItem(KEY_PREFS, JSON.stringify(next))
      return next
    }
  } catch { /* ignore */ }
  const fresh: UserPrefs = {
    handle: '',
    generatedHandle: generateHandle(),
    bestStreak: 0,
    hasNamed: false,
  }
  localStorage.setItem(KEY_PREFS, JSON.stringify(fresh))
  return fresh
}

export function savePrefs(prefs: UserPrefs): void {
  localStorage.setItem(KEY_PREFS, JSON.stringify(prefs))
}

export function displayHandle(prefs: UserPrefs): string {
  const h = prefs.handle.trim()
  return h.length > 0 ? h : prefs.generatedHandle
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────

const KEY_LB = 'pg.lol.leaderboard'

function loadEntries(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(KEY_LB)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function saveEntries(entries: LeaderboardEntry[]): void {
  localStorage.setItem(KEY_LB, JSON.stringify(entries.slice(-500)))
}

/** Wipe today's leaderboard entries (local-only, used when replaying). */
export function clearTodayLeaderboardEntries(): void {
  const all = loadEntries()
  saveEntries(all.filter(e => e.dailyId !== todayISO()))
}

/** Wipe today's saved game state so the player can start fresh. */
export function clearTodayGameState(): void {
  const cur = loadGameState()
  if (cur && cur.dailyId === todayISO()) {
    localStorage.removeItem(KEY_STATE)
  }
}

export function recordLeaderboardEntry(state: GameState, prefs: UserPrefs): void {
  const entries = loadEntries()
  entries.push({
    id: crypto.randomUUID(),
    dailyId: state.dailyId,
    handle: displayHandle(prefs),
    score: totalScore(state.answers),
    correctCount: state.answers.filter(a => a.isCorrect).length,
    totalRounds: state.rounds.length,
    createdAt: new Date().toISOString(),
  })
  saveEntries(entries)
}

export function getLeaderboard(period: LeaderboardPeriod): LeaderboardEntry[] {
  const all = loadEntries()
  const now = new Date()

  const filtered = all.filter(e => {
    if (period === 'today') return e.dailyId === todayISO()
    const d = parseDate(e.dailyId)
    if (!d) return false
    if (period === 'week') {
      const cutoff = new Date(now); cutoff.setDate(now.getDate() - 7)
      return d >= cutoff
    }
    if (period === 'month') {
      const cutoff = new Date(now); cutoff.setMonth(now.getMonth() - 1)
      return d >= cutoff
    }
    return true // allTime
  })

  return filtered.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return b.dailyId.localeCompare(a.dailyId)
  })
}

export function updateBestStreak(prefs: UserPrefs, answers: Answer[]): UserPrefs {
  let maxStreak = 0, cur = 0
  for (const a of answers) {
    if (a.isCorrect) { cur++; maxStreak = Math.max(maxStreak, cur) }
    else cur = 0
  }
  if (maxStreak > prefs.bestStreak) {
    const updated = { ...prefs, bestStreak: maxStreak }
    savePrefs(updated)
    return updated
  }
  return prefs
}

export function getWeeklyActivity() {
  const all = loadEntries()
  const ids = new Set(all.map(e => e.dailyId))
  const now = new Date()
  const day = now.getDay() // 0 Sun ... 6 Sat
  const mondayOffset = (day + 6) % 7
  const monday = new Date(now)
  monday.setDate(now.getDate() - mondayOffset)
  monday.setHours(0, 0, 0, 0)

  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const days = labels.map((label, idx) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + idx)
    const id = todayISOFromDate(d)
    return { label, active: ids.has(id), id }
  })

  return {
    days,
    activeCount: days.filter(d => d.active).length,
  }
}

function todayISOFromDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
