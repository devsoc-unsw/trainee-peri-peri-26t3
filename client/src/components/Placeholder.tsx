import { Link } from 'react-router'

type PlaceholderProps = {
  title: string
  /** What this page should do once it's built. */
  todo: string[]
  /** The API endpoints this page will call (see openapi.yaml). */
  endpoints: string[]
}

/** Stand-in for a page that hasn't been built yet. Delete it from a page once the page is real. */
export default function Placeholder({ title, todo, endpoints }: PlaceholderProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-stone-950 p-6 text-stone-100">
      <section className="w-full max-w-xl rounded-xl border border-stone-700 bg-stone-900 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">To do</p>
        <h1 className="mt-1 text-2xl font-bold">{title}</h1>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-stone-300">
          {todo.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-5 text-sm font-semibold text-stone-400">API calls</p>
        <ul className="mt-2 space-y-1">
          {endpoints.map((endpoint) => (
            <li key={endpoint}>
              <code className="rounded bg-stone-800 px-2 py-1 text-sm text-amber-200">{endpoint}</code>
            </li>
          ))}
        </ul>
      </section>
      <nav className="flex flex-wrap justify-center gap-4 text-sm">
        {['/', '/join', '/play', '/result', '/leaderboard', '/booth', '/admin'].map((path) => (
          <Link key={path} to={path} className="text-amber-300 underline">
            {path}
          </Link>
        ))}
      </nav>
    </main>
  )
}
