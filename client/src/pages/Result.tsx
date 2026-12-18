import { useEffect } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'

import { ApiError } from '../api.ts'
import bigfoot from '../assets/bigfoot.png'
import endScreen from '../assets/end-screen.png'
import CaveScreen from '../components/CaveScreen.tsx'
import NicknameDialogue from '../components/NicknameDialogue.tsx'
import Screen from '../components/Screen.tsx'
import { formatSeconds } from '../format.ts'
import { clearIdentity } from '../identity.ts'
import type { RunState } from '../types.ts'
import { useResource } from '../ui/useResource.ts'

export default function Result() {
  const [params] = useSearchParams()
  const runId = params.get('runId')
  return runId ? <RunDetails key={runId} runId={runId} /> : <Navigate to="/" replace />
}

function RunDetails({ runId }: { runId: string }) {
  const navigate = useNavigate()
  const state = useResource<RunState>(`/runs/${encodeURIComponent(runId)}`)
  const expired = state.status === 'failed' && state.error instanceof ApiError && state.error.status === 401

  useEffect(() => {
    if (expired) {
      clearIdentity()
      navigate('/', { replace: true })
    }
  }, [expired, navigate])

  if (state.status === 'failed' && !expired) {
    return (
      <Screen>
        <p className="mt-10 text-center text-rose-300">Couldn&apos;t load this run.</p>
        <Link to="/" className="text-center text-amber-300 underline">
          Home
        </Link>
      </Screen>
    )
  }
  if (!('data' in state)) {
    return (
      <Screen>
        <p className="mt-10 text-center">Loading…</p>
      </Screen>
    )
  }

  const run = state.data
  const result = run.result
  const escaped = result?.outcome === 'escaped'

  return (
    <CaveScreen
      action={
        <Link to="/leaderboard" state={{ result }} className="cave-detail underline underline-offset-4">
          Leaderboard
        </Link>
      }
    >
      <div className="flex w-full max-w-lg flex-col items-center gap-4">
        {escaped ? (
          <img src={endScreen} alt="Cave exit at sunset" className="pixelated h-32 w-full rounded-xl object-cover sm:h-44" />
        ) : (
          <img src={bigfoot} alt="Bigfoot" className="pixelated bob mx-auto h-20" />
        )}
        <h1 className={`text-center text-5xl text-shadow-md ${escaped ? 'text-emerald-300' : 'text-rose-300'}`}>
          {escaped ? 'ESCAPED!' : 'CAUGHT!'}
        </h1>

        {result && (
          <div className="grid w-full grid-cols-2 gap-3 text-center">
            <Stat
              label={escaped ? 'Ahead of the monster' : 'Survived'}
              value={escaped ? `${result.distanceM.toFixed(1)} m` : formatSeconds(result.survivedMs)}
            />
            <Stat label="All-time rank" value={`#${result.rank}`} />
            <Stat label="Answered" value={String(run.answered)} />
            <Stat label="Correct" value={String(run.correct)} />
          </div>
        )}
        {result?.personalBest && <p className="text-center text-2xl text-amber-300">NEW PERSONAL BEST!</p>}
        {run.status === 'abandoned' && <p className="text-center text-violet-300">This run was abandoned.</p>}

        {result && <NicknameDialogue result={result} />}

        <Link className="cave-key cave-play" to="/play">Play again</Link>
      </div>
    </CaveScreen>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[#141531]/90 p-2">
      <p className="text-3xl text-violet-50">{value}</p>
      <p className="cave-detail text-violet-200">{label}</p>
    </div>
  )
}
