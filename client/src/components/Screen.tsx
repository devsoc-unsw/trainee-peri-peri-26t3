import type { ReactNode } from 'react'

// Shared page frame: dark cave colours, centred column that fits a phone.
export default function Screen({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-[#170d2b] px-4 py-6 text-violet-50">
      <div className="flex w-full max-w-lg flex-col gap-5">{children}</div>
    </main>
  )
}
