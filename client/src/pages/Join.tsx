import Placeholder from '../components/Placeholder.tsx'

// TODO(Join page): Optional nickname entry before the first run. Also used to rename.
export default function Join() {
  return (
    <Placeholder
      title="Enter your nickname (/join)"
      todo={[
        'Optional input: up to 16 letters, numbers, _ or -',
        'Start and Skip buttons',
        'New device: POST /players, then saveIdentity({ nickname, token: playerToken })',
        'Renaming: PATCH /players/me, then saveIdentity keeping the existing token (on 401: clearIdentity() and create a new player)',
        'Show an error on nickname_profanity',
        'Then go to /play',
      ]}
      endpoints={['POST /players', 'PATCH /players/me']}
    />
  )
}
