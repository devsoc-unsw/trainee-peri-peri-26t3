import Placeholder from '../components/Placeholder.tsx'

// TODO(Join page): Arcade-style "enter your name" screen before the first run. The nickname is
// optional: leaving it blank gets a "player-1234" one from the server. Create the player, save
// { nickname, token } with saveIdentity(), then go to /play. Also reached from "Change nickname".
export default function Join() {
  return (
    <Placeholder
      title="Enter your nickname (/join)"
      todo={[
        'Optional input: up to 16 letters, numbers, _ or -',
        'START button (works with an empty name) and a SKIP button',
        'No saved identity: POST /players { nickname }, then saveIdentity({ nickname, token: playerToken })',
        'Already have an identity (came here to rename): PATCH /players/me { nickname }, then saveIdentity',
        'Show the error if the server rejects the name (code "nickname_profanity")',
        'Then go to /play',
      ]}
      endpoints={['POST /players', 'PATCH /players/me']}
    />
  )
}
