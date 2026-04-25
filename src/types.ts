export interface Round {
  id: string
  aiAnswer: string
  options: string[]
  correctIndex: number
}

export interface Answer {
  roundId: string
  chosenIndex: number
  isCorrect: boolean
  usedFiftyFifty: boolean
  points: number
}

export interface GameState {
  dailyId: string
  rounds: Round[]
  answers: Answer[]
  fiftyFiftyUsedIds: string[]
  completed: boolean
}

export interface LeaderboardEntry {
  id: string
  dailyId: string
  handle: string
  score: number
  correctCount: number
  totalRounds: number
  createdAt: string
}

export type LeaderboardPeriod = 'today' | 'week' | 'month' | 'allTime'

export interface UserPrefs {
  handle: string
  generatedHandle: string
  bestStreak: number
  hasNamed: boolean
}
