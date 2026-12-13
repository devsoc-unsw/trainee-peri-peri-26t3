// The device's player, kept in localStorage.

export type Identity = {
  nickname: string
  token: string // playerToken from POST /players
}

const KEY = 'devdash.identity'

export function getIdentity(): Identity | null {
  const saved = localStorage.getItem(KEY)
  if (!saved) return null
  try {
    return JSON.parse(saved) as Identity
  } catch {
    return null
  }
}

export function saveIdentity(identity: Identity): void {
  localStorage.setItem(KEY, JSON.stringify(identity))
}

export function clearIdentity(): void {
  localStorage.removeItem(KEY)
}
