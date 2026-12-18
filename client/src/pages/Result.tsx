import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { ApiError, api } from '../api.ts'
import bigfoot from '../assets/bigfoot.png'
import endScreen from '../assets/end-screen.png'
import Screen from '../components/Screen.tsx'
import { formatSeconds } from '../format.ts'
import { clearIdentity, getIdentity, saveIdentity } from '../identity.ts'
import { isDefaultNickname } from '../player.ts'
import type { RunState } from '../types.ts'

export default function Result() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const runId = params.get('runId')
  const [run, setRun] = useState<RunState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const current = getIdentity()
  const [nickname, setNickname] = useState(current && !isDefaultNickname(current.nickname) ? current.nickname : '')
  const [nameError, setNameError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Name the player after the run; the leaderboard shows this name for all their runs.
  async function saveName(event: FormEvent) {
    event.preventDefault()
    const trimmed = nickname.trim()
    if (!/^[A-Za-z0-9_-]{1,16}$/.test(trimmed)) {
      setNameError('Use 1-16 letters, numbers, _ or -')
      return
    }
    const identity = getIdentity()
    if (!identity) return
    setSaving(true)
    setNameError(null)
    try {
      const player = await api<{ nickname: string }>('/players/me', { method: 'PATCH', body: { nickname: trimmed } })
      saveIdentity({ nickname: player.nickname, token: identity.token })
      navigate('/leaderboard')
    } catch (err) {
      setNameError(err instanceof ApiError ? err.message : 'Could not reach the server.')
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (!runId) {
      navigate('/')
      return
    }
    api<RunState>(`/runs/${runId}`)
      .then(setRun)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          clearIdentity()
          navigate('/')
          return
        }
        setError("Couldn't load this run.")
      })
  }, [runId, navigate])

  if (error) {
    return (
      <Screen>
        <p className="mt-10 text-center text-rose-300">{error}</p>
        <Link to="/" className="text-center text-amber-300 underline">
          Home
        </Link>
      </Screen>
    )
  }
  if (!run) {
    return (
      <Screen>
        <p className="mt-10 text-center">Loading…</p>
      </Screen>
    )
  }

  const result = run.result
  const escaped = result?.outcome === 'escaped'

  return (
    <Screen>
      {escaped ? (
        <img src={endScreen} alt="Cave exit at sunset" className="pixelated mt-4 w-full rounded-xl" />
      ) : (
        <img src={bigfoot} alt="Bigfoot" className="pixelated bob mx-auto mt-8 h-32" />
      )}
      <h1 className={`font-pixel text-center text-2xl ${escaped ? 'text-emerald-300' : 'text-rose-300'}`}>
        {escaped ? 'ESCAPED!' : 'CAUGHT!'}
      </h1>

      {result && (
        <div className="grid grid-cols-2 gap-3 text-center">
          <Stat label={escaped ? 'Ahead of the monster' : 'Survived'} value={escaped ? `${result.distanceM.toFixed(1)} m` : formatSeconds(result.survivedMs)} />
          <Stat label="Leaderboard rank" value={`#${result.rank}`} />
          <Stat label="Answered" value={String(run.answered)} />
          <Stat label="Correct" value={String(run.correct)} />
        </div>
      )}
      {result?.personalBest && <p className="font-pixel text-center text-xs text-amber-300">NEW PERSONAL BEST!</p>}
      {run.status === 'abandoned' && <p className="text-center text-violet-300">This run was abandoned.</p>}

      {result && (
        <form onSubmit={(event) => void saveName(event)} className="flex flex-col gap-3 rounded-xl border-2 border-violet-600 bg-violet-950 p-4">
          <label className="flex flex-col gap-2">
            <span className="font-pixel text-xs text-amber-300">YOUR NAME FOR THE LEADERBOARD</span>
            <input
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              maxLength={16}
              autoComplete="off"
              autoCapitalize="off"
              placeholder="e.g. Jaccalope"
              className="rounded-lg border-2 border-violet-500 bg-violet-900 px-4 py-3 text-lg text-violet-50 outline-none focus:border-amber-300"
            />
          </label>
          {nameError && <p className="text-sm text-rose-300">{nameError}</p>}
          <button
            type="submit"
            disabled={saving}
            className="font-pixel rounded-lg bg-emerald-400 px-4 py-3 text-sm text-violet-950 disabled:opacity-60"
          >
            {saving ? '…' : 'SAVE & SEE LEADERBOARD'}
          </button>
        </form>
      )}

      <div className="flex flex-col gap-3">
        <Link
          to="/play"
          className="font-pixel rounded-xl bg-amber-400 px-6 py-4 text-center text-violet-950 shadow-[0_6px_0_#b45309]"
        >
          PLAY AGAIN
        </Link>
        <div className="flex justify-center gap-6 text-sm">
          <Link to="/leaderboard" className="text-amber-300 underline">
            Leaderboard
          </Link>
          <Link to="/" className="text-violet-300 underline">
            Home
          </Link>
        </div>
      </div>
    </Screen>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-violet-900/50 p-3">
      <p className="font-pixel text-lg text-violet-50">{value}</p>
      <p className="mt-1 text-xs text-violet-300">{label}</p>
    </div>
  )
}
