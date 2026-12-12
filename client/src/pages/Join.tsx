import Placeholder from '../components/Placeholder.tsx'

// TODO(Join page): Username input with a live "is it free?" check while typing. On submit, create
// the player, save { username, token } with saveIdentity(), then go to /play.
export default function Join() {
  return (
    <Placeholder
      title="Pick a username (/join)"
      todo={[
        'Input: 3-16 letters, numbers or _',
        'While typing (wait ~300 ms after the last key), check the name and show taken / profanity / invalid',
        'Submit: POST /players, then saveIdentity({ username, token: playerToken })',
        'Handle 409 (someone took the name first)',
        'Then go to /play',
      ]}
      endpoints={['GET /usernames/{username}/availability', 'POST /players']}
    />
  )
}
