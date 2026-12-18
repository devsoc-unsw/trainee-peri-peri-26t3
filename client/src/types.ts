// Shapes returned by the server. See openapi.yaml for the full contract.

export type Clock = {
  durationMs: number
  elapsedMs: number
  remainingMs: number
  serverTime: string
}

export type Question = {
  questionId: string
  index: number
  text: string
  options: string[]
  category: string
}

export type FactCard = {
  correct: boolean
  correctIndex: number
  fact: string
  learnMoreUrl?: string
  gapDeltaM: number
  responseMs: number
}

export type RunResult = {
  outcome: 'escaped' | 'eaten'
  distanceM: number
  survivedMs: number
  rank: number
  personalBest?: boolean
}

export type RunState = {
  runId: string
  mode: string
  status: 'question' | 'fact' | 'escaped' | 'eaten' | 'abandoned'
  gapM: number
  streak: number
  answered: number
  correct: number
  clock: Clock
  question?: Question
  lastAnswer?: FactCard
  pauseEndsAt?: string
  result?: RunResult
}

export type GameConfig = {
  durationMs: number
  startGapM: number
  monsterSpeedMps: number
  factPauseCapMs: number
}

export type AnswerResult = FactCard & {
  breakdown?: {
    baseM: number
    speedBonusM: number
    streakMultiplier: number
    monsterGainM: number
    lungeM: number
  }
  run: RunState
}

export type PlayerCredentials = {
  playerId: string
  nickname: string
  createdAt: string
  playerToken: string
}

export type LeaderboardEntry = {
  rank: number
  nickname: string
  outcome: 'escaped' | 'eaten'
  distanceM: number
  survivedMs: number
  isMe?: boolean
}

export type Leaderboard = {
  entries: LeaderboardEntry[]
  me?: LeaderboardEntry
  generatedAt: string
}
