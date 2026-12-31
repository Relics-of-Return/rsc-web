import type { WorldsData, WorldEntry } from '@/lib/types'
import { fetchWwwJson, WwwError } from '@/lib/www'

export type ClanProblem = 'busy' | 'notfound' | 'unavailable' | 'offline'

export async function getClanWorlds(visitor: Record<string, string>): Promise<WorldEntry[]> {
  try {
    const { worlds } = await fetchWwwJson<WorldsData>('/api/hiscores/worlds', {
      headers: visitor,
    })
    return worlds ?? []
  } catch {
    return []
  }
}

export function clanProblemOf(error: unknown): ClanProblem {
  if (error instanceof WwwError && error.status === 429) return 'busy'
  if (error instanceof WwwError && error.status === 404) return 'notfound'
  if (error instanceof WwwError && error.status === 503) return 'unavailable'
  return 'offline'
}

export function clanProblemMessage(problem: ClanProblem, subject = 'clan data'): string {
  switch (problem) {
    case 'busy':
      return 'Too many requests from your address. Try again in a minute.'
    case 'notfound':
      if (subject === 'clan') {
        return 'No clan with that name was found on this world.'
      }
      return `Unable to load ${subject} for this world. If this is a private world, make sure you are signed in and the Website API is restarted.`
    case 'unavailable':
      return `Unable to load ${subject} right now. The world data server may be busy.`
    case 'offline':
    default:
      return `Unable to load ${subject}. The game server may be offline.`
  }
}
