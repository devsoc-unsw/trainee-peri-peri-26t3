import Placeholder from '../components/Placeholder.tsx'

// TODO(Leaderboard page): The global leaderboard: each player's best run. Show "EATEN" instead of a
// distance for eaten runs, and highlight the player's own entry (`me` in the response).
export default function Leaderboard() {
  return (
    <Placeholder
      title="Leaderboard (/leaderboard)"
      todo={[
        'Global top 20 (nicknames can repeat; that is fine)',
        'EATEN instead of a distance for eaten runs',
        "Highlight the player's own entry, even if they're outside the top 20",
      ]}
      endpoints={['GET /leaderboard?limit=20']}
    />
  )
}
