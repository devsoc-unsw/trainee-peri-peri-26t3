// Players don't sign up before playing. The first run on a device creates an anonymous player
// ("player-1234"); the Result page then asks for a name for the leaderboard.
import { api } from './api.ts'
import { getIdentity, saveIdentity, type Identity } from './identity.ts'
import type { PlayerCredentials } from './types.ts'

export async function ensurePlayer(): Promise<Identity> {
  const existing = getIdentity()
  if (existing) return existing
  const player = await api<PlayerCredentials>('/players', { method: 'POST', body: {} })
  const identity = { nickname: player.nickname, token: player.playerToken }
  saveIdentity(identity)
  return identity
}

// True for the automatic "player-1234" names, so the Result page can ask for a real one.
export function isDefaultNickname(nickname: string): boolean {
  return /^player-\d{4}$/.test(nickname)
}
