import Placeholder from '../components/Placeholder.tsx'

// TODO(Leaderboard page): Tabs for today / event / all-time. Show "EATEN" instead of a distance for
// eaten runs, and highlight the player's own entry (`me` in the response).
export default function Leaderboard() {
  return (
    <Placeholder
      title="Leaderboard (/leaderboard)"
      todo={[
        'Tabs: today, event, all-time',
        'EATEN instead of a distance for eaten runs',
        "Highlight the player's own entry, even if they're outside the top 20",
      ]}
      endpoints={['GET /leaderboards/{scope}?limit=20', 'GET /events/current']}
    />
  )
}
