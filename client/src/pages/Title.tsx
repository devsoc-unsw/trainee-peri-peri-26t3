import Placeholder from '../components/Placeholder.tsx'

// TODO(Title page): Logo, a one-line pitch and a big Play button. Play goes to /join if
// getIdentity() is null, otherwise to /play. Show today's top 3 underneath.
export default function Title() {
  return (
    <Placeholder
      title="Title screen (/)"
      todo={[
        'DevDash logo and a one-line pitch',
        'Play button: /join if getIdentity() is null, otherwise /play',
        "Today's top 3 players",
        'If GET /players/me returns 401, call clearIdentity() (the saved token is no longer valid)',
      ]}
      endpoints={['GET /leaderboards/today?limit=3', 'GET /players/me']}
    />
  )
}
