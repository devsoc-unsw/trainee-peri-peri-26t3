import Placeholder from '../components/Placeholder.tsx'

// TODO(Result page): Read runId from the URL (?runId=...), load the run and show ESCAPED with the
// distance or EATEN with how long they lasted, their rank today, and Play again / Leaderboard buttons.
export default function Result() {
  return (
    <Placeholder
      title="Result (/result?runId=...)"
      todo={[
        'Load the run from ?runId=',
        'ESCAPED + distance, or EATEN + time survived',
        'Rank today and a personal-best badge',
        'Play again and Leaderboard buttons',
      ]}
      endpoints={['GET /runs/{runId}', 'GET /leaderboards/today']}
    />
  )
}
