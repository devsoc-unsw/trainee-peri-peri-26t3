import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { api } from '../api.ts'
import LeaderboardTable from '../components/LeaderboardTable.tsx'
import Screen from '../components/Screen.tsx'
import type { Leaderboard as LeaderboardData } from '../types.ts'

export default function Leaderboard() {
  const [board, setBoard] = useState<LeaderboardData | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const load = () =>
      api<LeaderboardData>('/leaderboard?limit=20')
        .then((data) => {
          setBoard(data)
          setError(false)
        })
        .catch(() => setError(true))
    void load()
    const timer = setInterval(load, 10_000) // keeps the booth screen fresh
    return () => clearInterval(timer)
  }, [])

  return (
    <Screen>
      <h1 className="font-pixel mt-6 text-center text-xl text-amber-300">LEADERBOARD</h1>
      <p className="text-center text-sm text-violet-300">Escapes rank by distance ahead of the monster.</p>
      {error && <p className="text-center text-rose-300">Couldn't load the leaderboard.</p>}
      {board ? <LeaderboardTable entries={board.entries} me={board.me} /> : !error && <p className="text-center">Loading…</p>}
      <div className="flex justify-center gap-6">
        <Link to="/play" className="font-pixel rounded-lg bg-amber-400 px-4 py-3 text-xs text-violet-950">
          PLAY
        </Link>
        <Link to="/" className="font-pixel rounded-lg border-2 border-violet-400 px-4 py-3 text-xs">
          HOME
        </Link>
      </div>
    </Screen>
  )
}
