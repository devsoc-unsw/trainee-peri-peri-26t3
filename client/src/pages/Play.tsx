import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { ApiError, api } from '../api.ts'
import bigfoot from '../assets/bigfoot.png'
import caveScroller from '../assets/cave-scroller.png'
import endScreen from '../assets/end-screen.png'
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
  const [question, setQuestion] = useState<Question | null>(null)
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

  const running = run?.status === 'question' && !result
  const danger = gapM < 15

  // Scene positions, as % of the scene width.
  const explorerLeft = 74
  const monsterLeft = explorerLeft - 12 - (Math.min(gapM, SCENE_MAX_GAP_M) / SCENE_MAX_GAP_M) * 58
  // Escape track: the explorer runs toward the exit; the monster trails by the gap.
  const progress = elapsedMs / config.durationMs
  const trackMonster = Math.max(0.03, progress - gapM / 300)

  const chip = 'font-pixel rounded-md border-2 border-black bg-[#0d0619d9] px-[9px] py-2 text-[11px] whitespace-nowrap kiosk:px-2.5 kiosk:text-[13px] shadow-[inset_0_0_0_2px_#3b2766]'

  return (
    <main className="relative flex h-dvh flex-col overflow-x-hidden overflow-y-auto bg-[#170d2b] text-violet-50">
      {/* Chase scene: top 40% on phones (shrinking to 25% if a long question needs room), full screen on kiosks */}
      <div
        className="pixelated relative min-h-[25%] basis-[40%] kiosk:absolute kiosk:inset-0"
        style={{
          backgroundImage: `url(${caveScroller})`,
          backgroundSize: 'auto 100%',
          backgroundRepeat: 'repeat-x',
          backgroundPositionX: `${-(elapsedMs / 1000) * SCROLL_PX_PER_SECOND}px`,
        }}
      >
        <img
          src={bigfoot}
          alt="Monster"
          className={`pixelated absolute bottom-[11%] h-[34%] -translate-x-1/2 kiosk:h-[22%] ${running ? 'bob' : ''}`}
          style={{ left: `${monsterLeft}%` }}
        />
        <img
          src={explorer}
          alt="You"
          className={`pixelated absolute bottom-[11%] h-[26%] -translate-x-1/2 kiosk:h-[17%] ${running ? 'bob' : ''}`}
          style={{ left: `${explorerLeft}%` }}
        />
        {result && (
          <span
            key={question?.index}
            className={`font-pixel float-up absolute bottom-[42%] text-xs whitespace-nowrap kiosk:bottom-[34%] kiosk:text-base [text-shadow:2px_2px_0_#000] ${result.correct ? 'text-emerald-300' : 'text-rose-400'}`}
            style={{ left: `${explorerLeft}%`, translate: '-50% 0' }}
          >
            {result.gapDeltaM >= 0 ? '+' : '−'}
            {Math.abs(result.gapDeltaM).toFixed(1)}m
          </span>
        )}
        <div
          className={`pointer-events-none absolute inset-0 transition-shadow duration-300 ${danger ? 'motion-safe:animate-pulse shadow-[inset_0_0_60px_10px_#ff2b56aa]' : ''}`}
        />
      </div>

      {/* HUD: timer, escape track, gap */}
      <div className="absolute inset-x-0 top-0 z-10 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 px-3 pt-2.5 kiosk:grid-cols-[auto_minmax(0,520px)_auto] kiosk:justify-center kiosk:gap-3.5 kiosk:px-6 kiosk:pt-4">
        <span className={`${chip} ${remainingMs < 10_000 ? 'text-rose-400' : ''}`}>{(remainingMs / 1000).toFixed(1)}s</span>
        <div className="relative h-7 rounded-md border-2 border-black bg-[#0d0619d9] shadow-[inset_0_0_0_2px_#3b2766] kiosk:h-[34px]">
          <div
            className="absolute inset-y-1 left-1 rounded-sm bg-[#5b3c99]"
            style={{ width: `calc(${progress * 100}% - ${progress * 38}px)` }}
          />
          <img
            src={bigfoot}
            alt=""
            className="pixelated absolute top-1/2 h-5 -translate-x-1/2 -translate-y-1/2 kiosk:h-6"
            style={{ left: `calc(${trackMonster * 100}% - ${trackMonster * 36}px + 6px)` }}
          />
          <img
            src={explorer}
            alt=""
            className="pixelated absolute top-1/2 h-4 -translate-x-1/2 -translate-y-1/2 kiosk:h-5"
            style={{ left: `calc(${progress * 100}% - ${progress * 36}px + 10px)` }}
          />
          <span
            className="pixelated absolute inset-y-[3px] right-[3px] w-[30px] rounded-[3px] bg-cover bg-center shadow-[0_0_0_1px_#000]"
            style={{ backgroundImage: `url(${endScreen})` }}
          />
        </div>
        <span className={`${chip} ${danger ? 'text-rose-400' : 'text-emerald-300'}`}>{gapM.toFixed(1)}m</span>
      </div>

      {/* Question sheet: bottom 60% on phones, floating panel on kiosks */}
      <section className="relative z-10 flex flex-1 shrink-0 flex-col gap-2.5 border-t-[3px] border-black bg-[#170d2b] p-3.5 pb-[calc(14px+env(safe-area-inset-bottom))] shadow-[inset_0_3px_0_#3b2766,0_-10px_24px_#0008] kiosk:absolute kiosk:top-[15%] kiosk:left-1/2 kiosk:w-[min(860px,88%)] kiosk:flex-none kiosk:-translate-x-1/2 kiosk:rounded-[14px] kiosk:border-[3px] kiosk:bg-[#170d2be6] kiosk:px-5 kiosk:py-[18px] kiosk:shadow-[inset_0_0_0_3px_#3b2766,0_12px_30px_#000a]">
        {!run || !question ? (
          <p className="font-quiz py-6 text-center text-2xl text-violet-300">Entering the cave…</p>
        ) : (
          <>
            <h2 className="font-quiz text-center text-[22px] leading-tight font-medium kiosk:text-[26px] [font-variant-ligatures:none]">{question.text}</h2>
            <div className="mt-auto grid grid-cols-1 gap-2 kiosk:mt-1 kiosk:grid-cols-2 kiosk:gap-2.5">
              {question.options.map((option, i) => {
                let style = 'bg-[#33205a] shadow-[inset_0_-4px_0_#00000055,inset_0_0_0_2px_#6a4bb0] enabled:hover:bg-[#3f2a6d] enabled:active:translate-y-0.5'
                if (result) {
                  if (i === result.correctIndex) style = 'bg-[#138a6c] shadow-[inset_0_0_0_2px_#3fe0b5]'
                  else if (i === chosen) style = 'bg-[#8f2340] shadow-[inset_0_0_0_2px_#ff5d7a]'
                  else style = 'bg-[#33205a] opacity-45'
                } else if (i === chosen) {
                  style = 'bg-[#4a2f80] shadow-[inset_0_0_0_2px_#6a4bb0]'
                }
                return (
                  <button
                    key={`${question.index}-${i}`}
                    disabled={busy || run.status !== 'question'}
                    onClick={() => void answer(i)}
                    className={`flex min-h-[54px] items-center justify-center rounded-lg border-2 border-black px-3 py-2 text-center text-base font-semibold transition-colors kiosk:min-h-[58px] kiosk:text-lg ${style}`}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
            {lastFact && !result && (
              <p className="text-center text-[13px] leading-snug text-[#b6a6d8]">
                <span className={`font-semibold ${lastFact.correct ? 'text-emerald-300' : 'text-rose-400'}`}>
                  {lastFact.correct ? '✓' : '✗'}
                </span>{' '}
                {lastFact.fact}
              </p>
            )}
          </>
        )}
      </section>
    </main>
  )
}
