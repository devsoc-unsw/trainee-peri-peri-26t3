import Placeholder from '../components/Placeholder.tsx'

// TODO(Title page): Landing screen.
export default function Title() {
  return (
    <Placeholder
      title="Title screen (/)"
      todo={[
        'Logo and one-line pitch',
        'Play button: /join if getIdentity() is null, otherwise /play',
        '"Playing as <nickname>" with a Change link to /join',
        'Top 3',
        'GET /players/me returns 401: clearIdentity()',
      ]}
      endpoints={['GET /leaderboard?limit=3', 'GET /players/me']}
    />
  )
}
