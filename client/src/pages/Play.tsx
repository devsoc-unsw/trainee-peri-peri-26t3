import Placeholder from '../components/Placeholder.tsx'

// TODO(Play page): The game. Start a run, show each question, send the answer, show the fact card,
// continue to the next question. Animate the monster closing in between answers. When the run
// ends, go to /result?runId=...
export default function Play() {
  return (
    <Placeholder
      title="The chase (/play)"
      todo={[
        'No saved identity? Go to /join (otherwise just start: reruns reuse the nickname)',
        'POST /runs to start; show the first question and start the 90 s timer',
        'Tap an answer: POST /runs/{runId}/answers, then show the fact card (the clock pauses)',
        'Questions never run out, so keep going until the 90 s are up or the monster catches you',
        'Continue button: POST /runs/{runId}/continue for the next question',
        'Timer hits 0: POST /runs/{runId}/finish',
        'Page reloaded mid-run: GET /runs/{runId} to pick up where you left off',
        'Run over (escaped or eaten): go to /result?runId=...',
        'Got a 401? The saved token is no longer valid: clearIdentity() and go to /join',
      ]}
      endpoints={[
        'POST /runs',
        'POST /runs/{runId}/answers',
        'POST /runs/{runId}/continue',
        'POST /runs/{runId}/finish',
        'GET /runs/{runId}',
      ]}
    />
  )
}
