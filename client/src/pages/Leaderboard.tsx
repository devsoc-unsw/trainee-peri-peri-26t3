import { Link, useLocation } from 'react-router'

import bigfoot from '../assets/bigfoot.png'
import CaveScreen, { CaveTitle, PlayIcon } from '../components/CaveScreen.tsx'
import Medal from '../components/Medal.tsx'
import { formatSeconds } from '../format.ts'
import type { Leaderboard as Board, LeaderboardEntry, RunResult } from '../types.ts'
import { useResource } from '../ui/useResource.ts'
import { assertNever, useMachine } from '../ui/useMachine.ts'

type Period = 'today' | 'all'

type View = { status: 'compact'; period: Period } | { status: 'expanded'; period: Period }
type ViewEvent = { type: 'toggle' } | { type: 'period'; period: Period }

function transition(view: View, event: ViewEvent): View {
  switch (event.type) {
    case 'period':
      return { status: 'compact', period: event.period }
    case 'toggle':
      return { status: view.status === 'compact' ? 'expanded' : 'compact', period: view.period }
    default:
      return assertNever(event)
  }
}

export default function Leaderboard() {
  const [view, dispatch] = useMachine<View, ViewEvent>({ status: 'compact', period: 'today' }, transition)
  const picker = (
    <label className="cave-detail flex items-center gap-2 rounded-md border border-violet-300/50 bg-[#191633]/90 px-3">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
        <path fillRule="evenodd" d="M1 3h3V1h2v2h4V1h2v2h3v12H1zm2 4v6h10V7zM5 9h2v2H5z" />
      </svg>
      <select
        aria-label="Ranking period"
        className="min-h-11 bg-transparent pr-1 scheme-dark"
        value={view.period}
        onChange={(event) => dispatch({ type: 'period', period: event.target.value as Period })}
      >
        <option value="today">Today</option>
        <option value="all">All time</option>
      </select>
    </label>
  )

  return (
    <CaveScreen action={picker}>
      <Scores key={view.period} view={view} onToggle={() => dispatch({ type: 'toggle' })} />
    </CaveScreen>
  )
}

function Scores({ view, onToggle }: { view: View; onToggle: () => void }) {
  const { period } = view
  const scores = useResource<Board>(`/leaderboard?limit=20&period=${period}`, 10_000)
  const expanded = view.status === 'expanded'
  const { state } = useLocation()
  const result: RunResult | undefined = state?.result
  const board = 'data' in scores ? scores.data : undefined
  const error = scores.status === 'failed' || scores.status === 'stale'
  const me = board?.me
  // Coming from Result, the player may have been eaten after an earlier escape.
  // The rank always belongs to their best run in the selected period.
  const eaten = result?.outcome === 'eaten' ? result : me?.outcome === 'eaten' ? me : undefined
  const personal = me && eaten && !expanded
  const rows = board?.entries.slice(0, expanded ? 20 : 3) ?? []
  if (me && !rows.some((entry) => entry.isMe) && (!personal || me.outcome === 'escaped')) rows.push(me)

  return (
    <section className={`flex w-full flex-col items-center gap-4 py-6 sm:gap-6 ${personal ? '' : 'bg-[#101026]/85 px-3 sm:px-10'}`}>
      <CaveTitle><span className={personal ? '' : 'border-b-2 pb-1'}>Leaderboard</span></CaveTitle>
      {error && (
        <p role="alert" className="cave-detail text-center text-rose-200">
          {board ? 'Scores may be out of date.' : 'Couldn’t load scores.'} Retrying shortly…
        </p>
      )}
      {!board && !error && <p role="status">Loading scores…</p>}
      {personal && (
        <div className="flex w-full items-center gap-3 rounded-lg border-2 border-cyan-200 bg-linear-to-r from-[#263b60] to-[#1b1c39] p-4 sm:gap-6 sm:p-6">
          <img className="pixelated h-14 sm:h-24" src={bigfoot} alt="" />
          <div className="min-w-0 flex-1">
            <p className="cave-detail text-cyan-200">Best rank</p>
            <p className="text-4xl sm:text-5xl">#{me.rank}</p>
            <p className="wrap-anywhere">{me.nickname}</p>
          </div>
          <div className="max-w-[40%] text-right">
            {result?.outcome === 'eaten' && <p className="cave-detail">This run</p>}
            <p className="cave-detail text-cyan-200">{formatSeconds(eaten.survivedMs)} survived</p>
            <p className="text-3xl text-rose-200 sm:text-5xl">EATEN</p>
          </div>
        </div>
      )}
      {board && rows.length === 0 && (
        <p className="py-6 text-center">No runs {period === 'today' ? 'today' : 'yet'}. Be the first!</p>
      )}
      {rows.length > 0 && (
        <div className={personal ? 'w-full rounded-lg border-2 border-violet-300/50 bg-[#181731]/95 px-3 sm:px-6' : 'w-full'}>
          <table className="w-full table-fixed text-left" aria-label="Best runs">
            <thead className={personal ? 'sr-only' : 'text-[0.9em] text-indigo-100'}>
              <tr className="border-b border-indigo-100/40">
                <th scope="col" className="w-[17%] pb-2 text-center font-normal">Rank</th>
                <th scope="col" className="pb-2 pl-[4%] font-normal">Nickname</th>
                <th scope="col" className="w-[30%] pb-2 text-right font-normal">Distance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35">
              {rows.map((entry) => <ScoreRow key={entry.rank} entry={entry} />)}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {board && board.entries.length > 3 && (
          <button className="cave-key" aria-expanded={expanded} onClick={onToggle}>
            {expanded ? 'Top three' : board.entries.length === 20 ? 'Top 20' : 'All scores'}
          </button>
        )}
        <Link className="cave-key cave-play" to="/play">
          <PlayIcon /> {me ? 'Play again' : 'Play'}
        </Link>
      </div>
      {period === 'today' && <p className="cave-detail text-indigo-200">Resets at midnight in Sydney</p>}
    </section>
  )
}

const medalColors = ['text-[#eeff56]', 'text-[#e1e6ff]', 'text-[#ffa971]']

function ScoreRow({ entry }: { entry: LeaderboardEntry }) {
  return (
    <tr className={medalColors[entry.rank - 1]}>
      <td className="py-3 text-center"><Medal rank={entry.rank} /></td>
      <td className="py-3 pl-[4%] wrap-anywhere">
        {entry.nickname}{entry.isMe && <span className="ml-1 inline-block text-cyan-200">(You)</span>}
      </td>
      <td className="py-3 text-right">
        {entry.outcome === 'escaped' ? (
          `${entry.distanceM.toFixed(1)} m`
        ) : (
          <span className="text-rose-200">
            EATEN <span className="cave-detail block">{formatSeconds(entry.survivedMs)}</span>
          </span>
        )}
      </td>
    </tr>
  )
}
