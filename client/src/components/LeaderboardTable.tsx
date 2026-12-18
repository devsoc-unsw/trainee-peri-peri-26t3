import { formatSeconds } from '../format.ts'
import type { LeaderboardEntry } from '../types.ts'

function score(entry: LeaderboardEntry): string {
  return entry.outcome === 'escaped' ? `${entry.distanceM.toFixed(1)} m` : `EATEN · ${formatSeconds(entry.survivedMs)}`
}

function Row({ entry }: { entry: LeaderboardEntry }) {
  return (
    <li
      className={`flex items-center justify-between rounded-lg px-3 py-2 ${
        entry.isMe ? 'bg-amber-400/20 ring-1 ring-amber-300' : 'bg-violet-900/40'
      }`}
    >
      <span className="flex items-center gap-3">
        <span className="font-pixel w-8 text-xs text-amber-300">#{entry.rank}</span>
        <span className="font-semibold">{entry.nickname}</span>
      </span>
      <span className={entry.outcome === 'escaped' ? 'text-emerald-300' : 'text-rose-300'}>{score(entry)}</span>
    </li>
  )
}

export default function LeaderboardTable({ entries, me }: { entries: LeaderboardEntry[]; me?: LeaderboardEntry }) {
  if (entries.length === 0) {
    return <p className="text-center text-violet-300">No escapes yet. Be the first!</p>
  }
  const meShown = !me || entries.some((entry) => entry.isMe)
  return (
    <ol className="flex flex-col gap-2">
      {entries.map((entry) => (
        <Row key={`${entry.rank}-${entry.nickname}`} entry={entry} />
      ))}
      {!meShown && me && (
        <>
          <li className="text-center text-violet-400">···</li>
          <Row entry={me} />
        </>
      )}
    </ol>
  )
}
