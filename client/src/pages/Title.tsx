import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { ApiError, api } from '../api.ts'
import bigfoot from '../assets/bigfoot.png'
import explorer from '../assets/explorer.png'
import LeaderboardTable from '../components/LeaderboardTable.tsx'
import Screen from '../components/Screen.tsx'
import { clearIdentity, getIdentity } from '../identity.ts'
import type { Leaderboard } from '../types.ts'

export default function Title() {
  const navigate = useNavigate()
  const [identity, setIdentity] = useState(getIdentity())
  const [board, setBoard] = useState<Leaderboard | null>(null)

  useEffect(() => {
    api<Leaderboard>('/leaderboard?limit=3').then(setBoard).catch(() => setBoard(null))
    if (getIdentity()) {
      // A stale token (e.g. the database was reset) means this device starts again.
      api('/players/me').catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          clearIdentity()
          setIdentity(null)
        }
      })
    }
  }, [])

  return (
    <Screen>
      <header className="mt-6 flex flex-col items-center gap-4 text-center">
        <h1 className="font-pixel text-3xl text-amber-300 sm:text-4xl">DEVDASH</h1>
        <p className="font-pixel text-xs leading-relaxed text-violet-200">Are you ready to escape?</p>
        <div className="flex items-end gap-6 py-4">
          <img src={bigfoot} alt="Bigfoot" className="pixelated bob h-24" />
          <img src={explorer} alt="Explorer" className="pixelated h-20" />
        </div>
        <p className="text-violet-200">
          A monster is chasing you through the cave. Answer fast to pull ahead, and survive 90 seconds to escape.
        </p>
      </header>

      <button
        onClick={() => navigate('/play')}
        className="font-pixel rounded-xl bg-amber-400 px-6 py-5 text-lg text-violet-950 shadow-[0_6px_0_#b45309] active:translate-y-1 active:shadow-[0_2px_0_#b45309]"
      >
        PLAY
      </button>

      {identity && (
        <p className="text-center text-sm text-violet-300">
          Playing as <span className="font-semibold text-violet-50">{identity.nickname}</span> ·{' '}
          <Link to="/join" className="text-amber-300 underline">
            change
          </Link>
        </p>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-pixel text-center text-xs text-violet-300">TOP ESCAPEES</h2>
        {board ? <LeaderboardTable entries={board.entries} /> : <p className="text-center text-violet-400">Loading…</p>}
        <Link to="/leaderboard" className="text-center text-sm text-amber-300 underline">
          Full leaderboard
        </Link>
      </section>
    </Screen>
  )
}
