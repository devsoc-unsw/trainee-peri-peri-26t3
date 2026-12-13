import Placeholder from '../components/Placeholder.tsx'

// TODO(Result page): Show how the run went.
export default function Result() {
  return (
    <Placeholder
      title="Result (/result?runId=...)"
      todo={[
        'Load the run from ?runId=',
        'ESCAPED + distance, or EATEN + time survived',
        'Rank and personal-best badge',
        'Play again (/play) and Leaderboard buttons',
      ]}
      endpoints={['GET /runs/{runId}', 'GET /leaderboard']}
    />
  )
}
