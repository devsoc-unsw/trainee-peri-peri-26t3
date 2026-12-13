import Placeholder from '../components/Placeholder.tsx'

// TODO(Booth page): Full-screen display for the booth TV. No buttons.
export default function Booth() {
  return (
    <Placeholder
      title="Booth TV (/booth)"
      todo={[
        'Global top 10, refreshed every ~5 s',
        'Ticker of recent runs',
        'QR code linking to the site',
        'Readable from across the room',
      ]}
      endpoints={['GET /leaderboard?limit=10', 'GET /runs/recent', 'GET /events/current']}
    />
  )
}
