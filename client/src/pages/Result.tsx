import Placeholder from '../components/Placeholder.tsx'

// TODO(Result page): Read runId from the URL (?runId=...), load the run and show ESCAPED with the
// distance or EATEN with how long they lasted, their global rank, and Play again / Leaderboard buttons.
export default function Result() {
  return (
    <Placeholder
      title="Result (/result?runId=...)"
      todo={[
        'Load the run from ?runId=',
        'ESCAPED + distance, or EATEN + time survived',
        'Global rank and a personal-best badge',
        'Play again (straight back to /play, same nickname) and Leaderboard buttons',
      ]}
      endpoints={['GET /runs/{runId}', 'GET /leaderboard']}
    />
  )
}
