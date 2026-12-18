import type { ReactNode } from 'react'
import { Link } from 'react-router'

import crystals from '../assets/crystals.svg'
import './cave.css'

export default function CaveScreen({ action, children }: { action: ReactNode; children: ReactNode }) {
  return (
    <main className="cave">
      <div className="cave-scene" aria-hidden="true">
        <img src={crystals} alt="" />
        <img src={crystals} alt="" />
      </div>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        <Link to="/" aria-label="DevDash home" className="text-3xl tracking-tight text-shadow-md sm:text-5xl">
          Dev<span className="text-cyan-200">Dash</span>
        </Link>
        {action}
      </header>
      <div className="cave-content mx-auto my-auto flex w-full max-w-3xl flex-col items-center gap-5 px-3 pt-4 pb-12 sm:px-8">
        {children}
      </div>
    </main>
  )
}

export function CaveTitle({ children }: { children: ReactNode }) {
  return <h1 className="cave-title">{children}</h1>
}

export function PlayIcon() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 11 13" fill="currentColor">
      <path d="M0 0h2v1h2v1h2v2h2v1h2v1h1v1h-1v1H8v1H6v2H4v1H2v1H0Z" />
    </svg>
  )
}
