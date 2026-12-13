import Placeholder from '../components/Placeholder.tsx'

// TODO(Play page): The game itself.
export default function Play() {
  return (
    <Placeholder
      title="The chase (/play)"
      todo={[
        'No saved identity: go to /join',
        'POST /runs, show the first question, start the 90 s timer',
        'On answer: POST /runs/{runId}/answers and show the fact card',
        'Animate the monster closing in',
        'Continue: POST /runs/{runId}/continue',
        'Timer at 0: POST /runs/{runId}/finish',
        'Reload mid-run: resume with GET /runs/{runId}',
        'Run over: go to /result?runId=...',
        '401: clearIdentity() and go to /join',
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
