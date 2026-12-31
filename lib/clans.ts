export const CLAN_RANK_ICONS = [
  'clan-owner',
  'clan-deputy',
  'clan-admin',
  'clan-staff',
  'clan-guest',
  'clan-general',
  'clan-captain',
  'clan-lieutenant',
  'clan-sergeant',
  'clan-corporal',
  'clan-recruit',
  'clan-sapphire',
  'clan-emerald',
  'clan-ruby',
  'clan-diamond',
  'clan-dragonstone',
  'clan-warden',
  'clan-slayer',
  'clan-arcanist',
  'clan-artisan',
  'clan-merchant',
  'clan-scout',
  'clan-bard',
  'clan-relic',
] as const

export interface ClanMotifColourMeta {
  name: string
  hex: string
  borderClass: string
  bgClass: string
  textClass: string
}

// Matches rsc-data-server-dev/src/clans.js MOTIF_COLOURS index order (0..7)
export const CLAN_MOTIF_COLOURS: ClanMotifColourMeta[] = [
  {
    name: 'Black',
    hex: '#2b2b30',
    borderClass: 'border-stone-500/60',
    bgClass: 'bg-stone-800/70',
    textClass: 'text-stone-200',
  },
  {
    name: 'Orange',
    hex: '#d97706',
    borderClass: 'border-amber-500/50',
    bgClass: 'bg-amber-500/15',
    textClass: 'text-amber-300',
  },
  {
    name: 'Blue',
    hex: '#2563eb',
    borderClass: 'border-blue-500/50',
    bgClass: 'bg-blue-500/15',
    textClass: 'text-blue-300',
  },
  {
    name: 'Red',
    hex: '#dc2626',
    borderClass: 'border-red-500/50',
    bgClass: 'bg-red-500/15',
    textClass: 'text-red-300',
  },
  {
    name: 'Green',
    hex: '#16a34a',
    borderClass: 'border-emerald-500/50',
    bgClass: 'bg-emerald-500/15',
    textClass: 'text-emerald-300',
  },
  {
    name: 'Yellow',
    hex: '#eab308',
    borderClass: 'border-yellow-500/50',
    bgClass: 'bg-yellow-500/15',
    textClass: 'text-yellow-300',
  },
  {
    name: 'Light blue',
    hex: '#38bdf8',
    borderClass: 'border-sky-400/50',
    bgClass: 'bg-sky-400/15',
    textClass: 'text-sky-300',
  },
  {
    name: 'Purple',
    hex: '#9333ea',
    borderClass: 'border-purple-500/50',
    bgClass: 'bg-purple-500/15',
    textClass: 'text-purple-300',
  },
]

export function clanMotifColour(index?: number | null): ClanMotifColourMeta {
  const safe = typeof index === 'number' && index >= 0 && index < CLAN_MOTIF_COLOURS.length ? index : 0
  return CLAN_MOTIF_COLOURS[safe]
}

export function clanRankIconSrc(iconSlug?: string | null, iconId?: number | null): string {
  if (iconSlug && CLAN_RANK_ICONS.includes(iconSlug as (typeof CLAN_RANK_ICONS)[number])) {
    return `/clan-ranks/${iconSlug}.png`
  }
  const byId =
    typeof iconId === 'number' && iconId >= 0 && iconId < CLAN_RANK_ICONS.length
      ? CLAN_RANK_ICONS[iconId]
      : 'clan-recruit'
  return `/clan-ranks/${byId}.png`
}

export function clanHref(name: string, world?: number): string {
  const encoded = encodeURIComponent(name)
  return world && world !== 1 ? `/clans/${encoded}?world=${world}` : `/clans/${encoded}`
}

export interface ClanMotif {
  colour: number
  icon1: number
  icon2: number
}

export interface ClanDirectoryEntry {
  id: number
  name: string
  ownerName: string
  memberCount: number
  homeWorld: number
  recruiting: boolean
  interests: string[]
  level: number
  xp: number
  motif: ClanMotif
}

export interface ClanDirectoryData {
  world?: number
  total: number
  page: number
  pages: number
  clans: ClanDirectoryEntry[]
}

export interface ClanHiscoreEntry {
  rank: number
  id: number
  name: string
  level: number
  xp: number
  weeklyXp: number
  memberCount: number
  motif: ClanMotif
}

export interface ClanHiscoresData {
  world?: number
  total: number
  page: number
  pages: number
  weekStart: number
  clans: ClanHiscoreEntry[]
}

export interface ClanPublicMember {
  username: string
  rank: number
  rankTitle: string
  iconId: number
  iconSlug: string
  world: number
  joinedDate: number
  totalLevel: number
  combatLevel: number
  accountMode: number
}

export interface ClanPublicEvent {
  id: number
  title: string
  startsDate: number
}

export interface ClanActivePerk {
  id: string
  name: string
  description: string
  expiresAt: number
}

export interface ClanPublicDetail {
  id: number
  name: string
  ownerName: string
  createdDate: number
  homeWorld: number
  interests: string[]
  motd: string
  motif: ClanMotif
  recruiting: boolean
  minCombat: number
  minTotal: number
  xp: number
  weeklyXp: number
  renown: number
  level: number
  activePerks: ClanActivePerk[]
  members: ClanPublicMember[]
  events: ClanPublicEvent[]
}

export interface ClanDetailData {
  world?: number
  clan: ClanPublicDetail
}
