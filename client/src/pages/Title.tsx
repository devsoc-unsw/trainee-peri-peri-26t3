import Placeholder from '../components/Placeholder.tsx'

// TODO(Title page): Logo, a one-line pitch and a big Play button. Play goes to /join if
// getIdentity() is null, otherwise straight to /play (reruns keep the saved nickname). Show the top 3.
export default function Title() {
  return (
    <Placeholder
      title="Title screen (/)"
      todo={[
        'DevDash logo and a one-line pitch',
        'Play button: /join if getIdentity() is null, otherwise /play',
        'If there is a saved identity, show "Playing as <nickname>" with a "Change" link to /join',
        'Top 3 on the global leaderboard',
        'If GET /players/me returns 401, call clearIdentity() (the saved token is no longer valid)',
      ]}
      endpoints={['GET /leaderboard?limit=3', 'GET /players/me']}
    />
  )
}
