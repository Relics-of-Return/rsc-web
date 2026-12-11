/**
 * Realm events: what staff plan under Admin → Events and what an administrator
 * forces in game (::doublexp), as rsc-www's /api/events and /api/admin/events
 * give them. An event with an effect ('doublexp') changes the game on the
 * worlds it covers; worlds [] is every world.
 */

import { apiJSON } from '@/lib/api'

export type EventKind = 'skilling' | 'combat' | 'community' | 'minigame'
export type EventEffect = '' | 'doublexp'

export interface RealmEvent {
  id: number
  title: string
  description: string
  kind: EventKind
  effect: EventEffect
  worlds: number[]
  where: string
  host: string
  linkHref: string
  linkLabel: string
  danger: boolean
  startsAt: number
  endsAt: number
  createdBy?: string
}

export type RealmEventDraft = Omit<RealmEvent, 'id' | 'createdBy'>

export interface Occurrence {
  event: RealmEvent
  start: number
  end: number
  live: boolean
}

const DAY = 24 * 60 * 60
const WEEK = 7 * DAY

export const EVENT_KINDS: { value: EventKind; label: string }[] = [
  { value: 'skilling', label: 'Skilling' },
  { value: 'combat', label: 'Combat' },
  { value: 'community', label: 'Community' },
  { value: 'minigame', label: 'Minigame' },
]

/** "Every world", "World 1", "Worlds 1 and 2". */
export function worldsLabel(worlds: number[]): string {
  if (!worlds.length) return 'Every world'
  if (worlds.length === 1) return `World ${worlds[0]}`
  return `Worlds ${worlds.slice(0, -1).join(', ')} and ${worlds.at(-1)}`
}

/** What hasn't ended, live first (soonest to end), then soonest to start. */
export function schedule(events: RealmEvent[], now: number): Occurrence[] {
  return events
    .filter((event) => event.endsAt > now)
    .map((event) => ({ event, start: event.startsAt, end: event.endsAt, live: event.startsAt <= now }))
    .sort((a, b) => {
      if (a.live !== b.live) return a.live ? -1 : 1
      return a.live ? a.end - b.end : a.start - b.start
    })
}

// a refusal throws an ApiError carrying rsc-www's reason ("staff only", "only administrators change double XP events")
export function getAdminEvents(): Promise<{ events: RealmEvent[] }> {
  return apiJSON<{ events: RealmEvent[] }>('/api/admin/events')
}

export function saveEvent(event: RealmEventDraft, id?: number): Promise<{ success: boolean; id: number }> {
  return apiJSON<{ success: boolean; id: number }>('/api/admin/events', {
    action: 'save',
    id: id ?? null,
    event,
  })
}

export function changeEvent(action: 'end' | 'delete', id: number): Promise<{ success: boolean }> {
  return apiJSON<{ success: boolean }>('/api/admin/events', { action, id })
}

const pad = (n: number) => String(n).padStart(2, '0')
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const days = Math.floor(s / DAY)
  const hours = Math.floor((s % DAY) / 3600)
  const mins = Math.floor((s % 3600) / 60)

  if (days > 0) return `${days}d ${pad(hours)}h ${pad(mins)}m`

  return `${pad(hours)}:${pad(mins)}:${pad(s % 60)}`
}

/** 2d 5h / 3h 45m / 12m / under a minute. */
export function formatShort(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const days = Math.floor(s / DAY)
  const hours = Math.floor((s % DAY) / 3600)
  const mins = Math.floor((s % 3600) / 60)

  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${mins}m`
  if (mins > 0) return `${mins}m`

  return 'under a minute'
}

/** Sat 19:00 UTC. */
export function formatUTC(time: number): string {
  const date = new Date(time * 1000)
  return `${WEEKDAYS[date.getUTCDay()]} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`
}

/** 19:00 UTC. */
export function formatClock(time: number): string {
  const date = new Date(time * 1000)
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`
}

export { DAY, WEEK, WEEKDAYS }
