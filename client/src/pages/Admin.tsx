import Placeholder from '../components/Placeholder.tsx'

// TODO(Admin page): Ask for the admin key, then manage questions, events, players and stats.
export default function Admin() {
  return (
    <Placeholder
      title="Admin (/admin)"
      todo={[
        'Admin key input; keep it in state, not localStorage',
        'Questions: list with stats, add, edit, retire, import CSV',
        'Events: list and create',
        'Players: hide/unhide, delete',
        'Stats',
      ]}
      endpoints={[
        'GET/POST /admin/questions',
        'PATCH/DELETE /admin/questions/{questionId}',
        'POST /admin/questions/import',
        'PUT /admin/players/{playerId}/hidden',
        'DELETE /admin/players/{playerId}',
        'GET/POST /admin/events',
        'GET /admin/stats',
      ]}
    />
  )
}
