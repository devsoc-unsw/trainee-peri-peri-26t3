import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { ApiError, api } from '../api.ts'
import Screen from '../components/Screen.tsx'
import { clearIdentity, getIdentity, saveIdentity } from '../identity.ts'
import type { PlayerCredentials } from '../types.ts'

const NICKNAME_PATTERN = /^[A-Za-z0-9_-]{1,16}$/

export default function Join() {
  const navigate = useNavigate()
  const existing = getIdentity()
  const [nickname, setNickname] = useState(existing?.nickname ?? '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(name: string) {
    const trimmed = name.trim()
    if (trimmed !== '' && !NICKNAME_PATTERN.test(trimmed)) {
      setError('Use up to 16 letters, numbers, _ or -')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const current = getIdentity()
      if (current) {
        try {
          // Renaming keeps this device's player and its runs.
          const player = await api<{ nickname: string }>('/players/me', {
            method: 'PATCH',
            body: { nickname: trimmed },
          })
          saveIdentity({ nickname: player.nickname, token: current.token })
          navigate('/play')
          return
        } catch (err) {
          if (!(err instanceof ApiError && err.status === 401)) throw err
          clearIdentity() // token no longer valid: fall through and create a new player
        }
      }
      const player = await api<PlayerCredentials>('/players', { method: 'POST', body: { nickname: trimmed } })
      saveIdentity({ nickname: player.nickname, token: player.playerToken })
      navigate('/play')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the server. Is it running?')
    } finally {
      setBusy(false)
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    void submit(nickname)
  }

  return (
    <Screen>
      <h1 className="font-pixel mt-10 text-center text-xl text-amber-300">WHO'S RUNNING?</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-violet-200">Nickname for the leaderboard</span>
          <input
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            maxLength={16}
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            placeholder="e.g. Jaccalope"
            className="rounded-lg border-2 border-violet-500 bg-violet-950 px-4 py-3 text-lg text-violet-50 outline-none focus:border-amber-300"
          />
        </label>
        {error && <p className="text-sm text-rose-300">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="font-pixel rounded-xl bg-amber-400 px-6 py-4 text-violet-950 shadow-[0_6px_0_#b45309] disabled:opacity-60"
        >
          {busy ? '…' : 'START'}
        </button>
        {!existing && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void submit('')}
            className="text-sm text-violet-300 underline"
          >
            Skip and get a random name
          </button>
        )}
      </form>
      <Link to="/" className="text-center text-sm text-violet-400 underline">
        Back
      </Link>
    </Screen>
  )
}
