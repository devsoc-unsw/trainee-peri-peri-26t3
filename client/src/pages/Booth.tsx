import Placeholder from '../components/Placeholder.tsx'

// TODO(Booth page): Full-screen view for the TV at the booth: today's top 10, a ticker of recent
// runs and a "scan to play" QR code. No buttons. Refresh the data every few seconds.
export default function Booth() {
  return (
    <Placeholder
      title="Booth TV (/booth)"
      todo={[
        "Today's top 10, refreshed every ~5 s",
        'Ticker of recent runs',
        'QR code linking to the site',
        'Big text that reads from across the room; no buttons',
      ]}
      endpoints={['GET /leaderboards/today?limit=10', 'GET /runs/recent', 'GET /events/current']}
    />
  )
}
