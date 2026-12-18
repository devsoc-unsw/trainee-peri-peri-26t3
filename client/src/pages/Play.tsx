import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { ApiError, api } from '../api.ts'
import bigfoot from '../assets/bigfoot.png'
import caveScroller from '../assets/cave-scroller.png'
import explorer from '../assets/explorer.png'
import { clearIdentity } from '../identity.ts'
import { ensurePlayer } from '../player.ts'
import type { AnswerResult, FactCard, GameConfig, Question, RunState } from '../types.ts'

const DEFAULT_CONFIG: GameConfig = { durationMs: 90_000, startGapM: 40, monsterSpeedMps: 1, factPauseCapMs: 5_000 }
const SCENE_MAX_GAP_M = 120 // gaps beyond this put the monster at the left edge of the scene
const SCROLL_PX_PER_SECOND = 60

// The server's numbers at the moment we received them, plus when (in local time) the clock runs.
// Between responses the page animates locally: the monster closes 1 m per second of running clock.
type Snapshot = {
  gapM: number
  elapsedMs: number
  runningFrom: number | null // local ms when the clock (re)starts; null = paused
}

function isFinished(run: RunState): boolean {
  return run.status === 'escaped' || run.status === 'eaten' || run.status === 'abandoned'
}

// How long the right/wrong colours stay up before the next question replaces them.
const FLASH_MS = 700

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function Play() {
  const navigate = useNavigate()
  const [run, setRun] = useState<RunState | null>(null)
  const [config, setConfig] = useState<GameConfig>(DEFAULT_CONFIG)
  const [snap, setSnap] = useState<Snapshot | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [question, setQuestion] = useState<Question | null>(null) // stays visible under the fact card
  const [chosen, setChosen] = useState<number | null>(null)
  const [result, setResult] = useState<AnswerResult | null>(null) // set while the answer is flashing
  const [lastFact, setLastFact] = useState<FactCard | null>(null) // one line under the next question
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const started = useRef(false)
  const finishing = useRef(false)

  const apply = useCallback(
    (state: RunState) => {
      const receivedAt = Date.now()
      const offset = receivedAt - Date.parse(state.clock.serverTime)
      let runningFrom: number | null = null
      if (state.status === 'question') runningFrom = receivedAt
      if (state.status === 'fact' && state.pauseEndsAt) {
        runningFrom = Math.max(receivedAt, Date.parse(state.pauseEndsAt) + offset)
      }
      setRun(state)
      setSnap({ gapM: state.gapM, elapsedMs: state.clock.elapsedMs, runningFrom })
      if (state.question) {
        setQuestion(state.question)
        setChosen(null)
        setResult(null)
      }
      if (isFinished(state)) navigate(`/result?runId=${state.runId}`)
    },
    [navigate],
  )

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) {
        // Stale token (e.g. the database was reset): forget it and start fresh from the title.
        clearIdentity()
        navigate('/')
        return
      }
      // 409 = the server's state moved on (e.g. the run ended); it sends the current state.
      const data = err instanceof ApiError ? (err.data as { run?: RunState } | undefined) : undefined
      if (data?.run) {
        apply(data.run)
        return
      }
      setError(err instanceof ApiError ? err.message : 'Lost connection to the server.')
    },
    [apply, navigate],
  )

  // Start a run once (StrictMode mounts twice in development).
  useEffect(() => {
    if (started.current) return
    started.current = true
    ensurePlayer()
      .then(() => api<RunState & { config: GameConfig }>('/runs', { method: 'POST', body: {} }))
      .then((state) => {
        setConfig(state.config ?? DEFAULT_CONFIG)
        apply(state)
      })
      .catch(handleError)
  }, [apply, handleError, navigate])

  // Animation clock.
  useEffect(() => {
    let frame = 0
    const tick = () => {
      setNow(Date.now())
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const runningMs = snap?.runningFrom != null ? Math.max(0, now - snap.runningFrom) : 0
  const gapM = snap ? Math.max(0, snap.gapM - (config.monsterSpeedMps * runningMs) / 1000) : config.startGapM
  const elapsedMs = snap ? Math.min(config.durationMs, snap.elapsedMs + runningMs) : 0
  const remainingMs = config.durationMs - elapsedMs
  const active = run !== null && !isFinished(run)

  // Time's up or the monster reached us: ask the server to settle the run.
  useEffect(() => {
    if (!run || !active || finishing.current) return
    if (remainingMs > 0 && gapM > 0) return
    finishing.current = true
    api<RunState>(`/runs/${run.runId}/finish`, { method: 'POST' })
      .then(apply)
      .catch(handleError)
      .finally(() => {
        finishing.current = false
      })
  }, [run, active, remainingMs, gapM, apply, handleError])

  // Flash right/wrong on the options, then go straight to the next question. The server pauses the
  // clock while the answer is showing, so the flash costs the player no time.
  async function answer(choiceIndex: number) {
    if (!run || run.status !== 'question' || !question || busy) return
    setBusy(true)
    setChosen(choiceIndex)
    try {
      const res = await api<AnswerResult>(`/runs/${run.runId}/answers`, {
        method: 'POST',
        body: { questionId: question.questionId, index: question.index, choiceIndex },
      })
      setResult(res)
      if (isFinished(res.run)) {
        await wait(FLASH_MS)
        apply(res.run)
        return
      }
      apply(res.run)
      const [nextState] = await Promise.all([
        api<RunState>(`/runs/${run.runId}/continue`, { method: 'POST' }),
        wait(FLASH_MS),
      ])
      setLastFact(res)
      apply(nextState)
    } catch (err) {
      setResult(null)
      handleError(err)
    } finally {
      setBusy(false)
    }
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#170d2b] p-6 text-violet-50">
        <p className="text-rose-300">{error}</p>
        <Link to="/" className="text-amber-300 underline">
          Back to start
        </Link>
      </main>
    )
  }

  const inFact = run?.status === 'fact'
  const danger = gapM < 15

  // Scene positions, as % of the scene width.
  const explorerLeft = 68
  const monsterLeft = explorerLeft - (Math.min(gapM, SCENE_MAX_GAP_M) / SCENE_MAX_GAP_M) * 64
  // Progress bar: the explorer runs toward the exit; the monster trails by the gap.
  const progress = elapsedMs / config.durationMs
  const monsterProgress = Math.max(0, progress - gapM / 300)

  return (
    <main className="flex min-h-screen flex-col items-center bg-[#170d2b] px-3 py-4 text-violet-50">
      <div className="flex w-full max-w-lg flex-col gap-3">
        {/* HUD */}
        <div className="font-pixel flex items-center justify-between text-xs">
          <span className={remainingMs < 10_000 ? 'text-rose-300' : 'text-violet-100'}>
            ⏱ {(remainingMs / 1000).toFixed(1)}s
          </span>
          <span className={danger ? 'text-rose-300' : 'text-emerald-300'}>{gapM.toFixed(1)} m</span>
          <span className="text-amber-300">{(run?.streak ?? 0) >= 3 ? `🔥 x1.5` : `streak ${run?.streak ?? 0}`}</span>
        </div>

        {/* Progress bar */}
        <div className="relative h-8 rounded-full bg-violet-950 ring-1 ring-violet-700">
          <div className="absolute inset-y-0 left-0 rounded-full bg-violet-700/60" style={{ width: `${progress * 100}%` }} />
          <span className="font-pixel absolute top-1/2 right-2 -translate-y-1/2 text-[8px] text-amber-300">EXIT</span>
          <img
            src={bigfoot}
            alt=""
            className="pixelated absolute top-1/2 h-7 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${Math.max(3, monsterProgress * 92)}%` }}
          />
          <img
            src={explorer}
            alt=""
            className="pixelated absolute top-1/2 h-6 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${Math.max(6, progress * 92)}%` }}
          />
        </div>

        {/* Chase scene */}
        <div
          className={`relative h-36 overflow-hidden rounded-xl ring-2 ${danger ? 'ring-rose-500' : 'ring-violet-800'}`}
          style={{
            backgroundImage: `url(${caveScroller})`,
            backgroundSize: 'auto 100%',
            backgroundRepeat: 'repeat-x',
            backgroundPositionX: `${-(elapsedMs / 1000) * SCROLL_PX_PER_SECOND}px`,
            imageRendering: 'pixelated',
          }}
        >
          <img
            src={bigfoot}
            alt="Monster"
            className={`pixelated absolute bottom-3 h-20 -translate-x-1/2 ${inFact ? '' : 'bob'}`}
            style={{ left: `${monsterLeft}%` }}
          />
          <img
            src={explorer}
            alt="You"
            className={`pixelated absolute bottom-3 h-16 -translate-x-1/2 ${inFact ? '' : 'bob'}`}
            style={{ left: `${explorerLeft}%` }}
          />
          {gapM >= SCENE_MAX_GAP_M && (
            <span className="font-pixel absolute top-2 left-2 text-[8px] text-emerald-300">MONSTER FAR BEHIND</span>
          )}
        </div>

        {!run && <p className="py-10 text-center text-violet-300">Entering the cave…</p>}

        {/* Question */}
        {run && question && (
          <section className="flex flex-col gap-3">
            {result ? (
              <p className={`font-pixel text-xs ${result.correct ? 'text-emerald-300' : 'text-rose-300'}`}>
                {result.correct ? 'CORRECT!' : 'WRONG!'} {result.gapDeltaM >= 0 ? '+' : ''}
                {result.gapDeltaM.toFixed(1)} m
              </p>
            ) : (
              <p className="text-xs text-violet-400">Question {question.index}</p>
            )}
            <h2 className="text-lg leading-snug font-semibold">{question.text}</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {question.options.map((option, i) => {
                let style = 'bg-violet-800 hover:bg-violet-700 active:bg-violet-600'
                if (result) {
                  if (i === result.correctIndex) style = 'bg-emerald-600'
                  else if (i === chosen) style = 'bg-rose-700'
                  else style = 'bg-violet-900 opacity-60'
                } else if (i === chosen) {
                  style = 'bg-violet-600'
                }
                return (
                  <button
                    key={i}
                    disabled={busy || run.status !== 'question'}
                    onClick={() => void answer(i)}
                    className={`rounded-lg px-4 py-3 text-left text-base transition-colors ${style}`}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
            {lastFact && !result && (
              <p className="text-sm text-violet-300">
                <span className={lastFact.correct ? 'text-emerald-300' : 'text-rose-300'}>
                  {lastFact.correct ? '✓' : '✗'}
                </span>{' '}
                {lastFact.fact}
              </p>
            )}
          </section>
        )}

      </div>
    </main>
  )
}
