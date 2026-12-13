import Placeholder from '../components/Placeholder.tsx'

// TODO(Leaderboard page): Global best runs.
export default function Leaderboard() {
  return (
    <Placeholder
      title="Leaderboard (/leaderboard)"
      todo={[
        'Top 20',
        'EATEN instead of a distance for eaten runs',
        "Highlight the player's entry (`me`), even outside the top 20",
      ]}
      endpoints={['GET /leaderboard?limit=20']}
    />
  )
}
