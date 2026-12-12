// Remembers who this device is playing as, in localStorage, so it survives a page reload.
// Use these functions instead of touching localStorage directly.

export type Identity = {
  username: string
  token: string // the playerToken from POST /players
}

const KEY = 'devdash.identity'

/** The saved identity, or null if this device hasn't joined yet. */
export function getIdentity(): Identity | null {
  const saved = localStorage.getItem(KEY)
  if (!saved) return null
  try {
    return JSON.parse(saved) as Identity
  } catch {
    return null
  }
}

/** Call after POST /players succeeds. */
export function saveIdentity(identity: Identity): void {
  localStorage.setItem(KEY, JSON.stringify(identity))
}

/** Forget this device's player, e.g. when the server says the token is no longer valid. */
export function clearIdentity(): void {
  localStorage.removeItem(KEY)
}
