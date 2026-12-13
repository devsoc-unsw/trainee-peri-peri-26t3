import Placeholder from '../components/Placeholder.tsx'

// TODO(Admin page): Ask for the admin key, then show sections for questions, events, players and
// stats. Pass the key to every call: api('/admin/questions', { adminKey }).
export default function Admin() {
  return (
    <Placeholder
      title="Admin (/admin)"
      todo={[
        'Admin key input (ADMIN_KEY in .env); keep it in state, not localStorage',
        'Questions: list with stats, add, edit, retire, import CSV',
        'Events: list and create',
        'Players: hide/unhide a player (e.g. a rude nickname), delete a player',
        'Stats: numbers for the post-event report',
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
