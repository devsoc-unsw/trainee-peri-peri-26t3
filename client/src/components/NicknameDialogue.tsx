import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { api, ApiError } from '../api.ts'
import bigfoot from '../assets/bigfoot.png'
import explorer from '../assets/explorer.png'
import { clearIdentity, getIdentity, saveIdentity } from '../identity.ts'
import { isDefaultNickname } from '../player.ts'
import type { PlayerCredentials, RunResult } from '../types.ts'
import { nameTransition, type NameEvent, type NameState } from '../ui/lifecycles.ts'
import { createRequestGate, useMachine } from '../ui/useMachine.ts'
import { PlayIcon } from './CaveScreen.tsx'

const hint = 'Up to 16 letters, numbers, _ or -'

export default function NicknameDialogue({ result }: { result?: RunResult }) {
  const navigate = useNavigate()
  const existing = getIdentity()
  const [gate] = useState(createRequestGate)
  const [state, dispatch] = useMachine<NameState, NameEvent>(() => ({
    status: 'editing',
    nickname: existing && !(result && isDefaultNickname(existing.nickname)) ? existing.nickname : '',
  }), nameTransition)
  useEffect(() => gate.invalidate, [gate])

  const { nickname } = state
  const busy = state.status === 'saving'
  const error = state.status === 'failed' ? state.error : null
  const invalid = !/^[A-Za-z0-9_-]{0,16}$/.test(nickname.trim())

  function change(value: string) {
    dispatch({ type: 'edit', nickname: value })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || invalid) return
    const name = nickname.trim()
    if (!name && existing && result) {
      navigate('/leaderboard', { state: { result } })
      return
    }
    const requestId = gate.next()
    dispatch({ type: 'submit', requestId })
    function reject(error: string) {
      if (gate.isCurrent(requestId)) dispatch({ type: 'reject', requestId, error })
    }
    if (!name && existing) {
      reject('Enter a nickname or roll the dice.')
      return
    }
    try {
      if (existing) {
        try {
          const player = await api<{ nickname: string }>('/players/me', {
            method: 'PATCH',
            body: { nickname: name },
          })
          if (!gate.isCurrent(requestId)) return
          saveIdentity({ nickname: player.nickname, token: existing.token })
          navigate(result ? '/leaderboard' : '/play', { state: result ? { result } : null })
          return
        } catch (err) {
          if (!gate.isCurrent(requestId)) return
          if (!(err instanceof ApiError && err.status === 401)) throw err
          clearIdentity()
        }
      }
      // Never assign a completed run to a new identity when the old token has expired.
      if (result) {
        reject('Your session expired. Return home to start again.')
        return
      }
      const player = await api<PlayerCredentials>('/players', { method: 'POST', body: { nickname: name } })
      if (!gate.isCurrent(requestId)) return
      saveIdentity({ nickname: player.nickname, token: player.playerToken })
      navigate('/play')
    } catch (err) {
      reject(err instanceof ApiError ? err.message : 'Could not reach the server. Please try again.')
    }
  }

  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={submit}
        className="relative flex flex-col gap-4 rounded-xl border-3 border-[#dfdbef] bg-[#26243b] p-5 shadow-[0_0_0_4px_#151127,0_8px_#151127] sm:p-7"
      >
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="nickname" className="text-3xl">Nickname</label>
            <span className="cave-detail text-violet-200">{nickname.length} / 16</span>
          </div>
          <div className="relative">
            <input
              id="nickname"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={16}
              placeholder="e.g. Jaccalope"
              value={nickname}
              onChange={(event) => change(event.target.value)}
              aria-describedby="nickname-hint"
              aria-invalid={invalid || !!error}
              disabled={busy}
              className="h-14 w-full rounded-md border-2 border-[#8786ab] bg-[#11132d] pr-14 pl-4 text-3xl caret-cyan-200 placeholder:text-[#aaaac8] aria-invalid:border-rose-300"
            />
            <button
              type="button"
              disabled={busy}
              aria-label="Suggest a random nickname"
              className="absolute inset-y-0 right-0 grid w-13 place-items-center text-cyan-200 hover:text-white"
              onClick={() => change(`player-${Math.floor(1000 + Math.random() * 9000)}`)}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-6">
                <path fillRule="evenodd" d="M2 1h16v1h1v16h-1v1H2v-1H1V2h1ZM4 4v3h3V4zm9 0v3h3V4zM8.5 8.5v3h3v-3zM4 13v3h3v-3zm9 0v3h3v-3z" />
              </svg>
            </button>
          </div>
          <p id="nickname-hint" aria-live="polite" className={`cave-detail mt-2 ${invalid || error ? 'text-rose-300' : 'text-violet-200'}`}>
            {error ?? (invalid ? 'Use only letters, numbers, _ or - without spaces.' : hint)}
          </p>
        </div>
        <button type="submit" className="cave-key cave-start" disabled={busy || invalid}>
          {!result && <PlayIcon />}
          {busy ? 'Saving…' : result ? 'Save & see leaderboard' : 'Start run'}
        </button>
        <div className="cave-detail flex min-h-10 items-center justify-center text-center underline underline-offset-4">
          {result ? (
            <Link to="/leaderboard" state={{ result }} className="wrap-anywhere">Continue as {existing?.nickname ?? 'guest'}</Link>
          ) : existing ? (
            <Link to="/">Back home</Link>
          ) : (
            <button type="button" disabled={busy} onClick={() => navigate('/play')}>Skip and use a random name</button>
          )}
        </div>
        <span aria-hidden="true" className="absolute -bottom-4 left-[21%] size-7 rotate-45 border-r-3 border-b-3 border-[#dfdbef] bg-[#26243b]" />
      </form>
      <div className="cave-actors">
        <div className="flex items-end justify-between pr-[5%] pl-[15%]">
          <img className="pixelated h-16 sm:h-20" src={explorer} alt="" />
          <img className="pixelated h-20 sm:h-24" src={bigfoot} alt="" />
        </div>
      </div>
    </div>
  )
}
