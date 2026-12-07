import { DIARY_CATALOG, DIARY_TIER_LABELS } from '@/data/diaries-catalog'
import { formatQuestKey } from '@/data/quests'
import { experienceForLevel, MAX_LEVEL, skillLabel } from '@/data/skills'
import type {
  CollectionLogCatalogCategory,
  CollectionLogEntry,
  DiarySummary,
  PlayerCollectionLog,
  PlayerProfileDetail,
  PlayerRank,
} from '@/lib/types'

/**
 * 21 classic RSC skills in iconic 3-column combat / gathering / artisan order,
 * followed by Bard in the 8th row beside Combat Level and Total Level.
 */
export const SKILL_GRID_ORDER = [
  'attack',
  'hits',
  'mining',
  'strength',
  'agility',
  'smithing',
  'defense',
  'herblaw',
  'fishing',
  'ranged',
  'thieving',
  'cooking',
  'prayer',
  'crafting',
  'firemaking',
  'magic',
  'fletching',
  'woodcutting',
  'runecraft',
  'farming',
  'construction',
  'bard',
] as const

export const MAX_SKILL_XP = 200_000_000

/** Distinct items and TCG slots across every source of the catalog. */
export function catalogItemTotal(
  catalog: CollectionLogCatalogCategory[],
): number {
  const ids = new Set<number>()
  for (const category of catalog) {
    for (const source of category.sources) {
      for (const id of source.items) ids.add(id)
      for (const slot of source.slots ?? []) ids.add(slot.id)
    }
  }
  return ids.size
}

export function xpToNextLevel(level: number, xp: number): number {
  if (level >= MAX_LEVEL) return 0
  return Math.max(0, experienceForLevel(level + 1) - xp)
}

export function virtualLevelFromXp(xp: number): number {
  if (xp < experienceForLevel(99)) return 99
  for (let lvl = 100; lvl <= 126; lvl += 1) {
    if (xp < experienceForLevel(lvl)) return lvl - 1
  }
  return 126
}

export function formatAbbreviated(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  }
  if (value >= 10_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`
  }
  return value.toLocaleString('en-US')
}

export function formatRelativeTime(
  unixSeconds: number | null | undefined,
): string {
  if (!unixSeconds || unixSeconds <= 0) return 'Unknown'

  const diff = Math.max(0, Math.floor(Date.now() / 1000) - unixSeconds)
  if (diff < 60) return 'Just now'
  if (diff < 3600) {
    const mins = Math.floor(diff / 60)
    return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`
  }
  if (diff < 86_400) {
    const hrs = Math.floor(diff / 3600)
    return `${hrs} ${hrs === 1 ? 'hr' : 'hrs'} ago`
  }
  if (diff < 2_592_000) {
    const days = Math.floor(diff / 86_400)
    return `${days} ${days === 1 ? 'day' : 'days'} ago`
  }
  return formatFullDate(unixSeconds)
}

export function formatFullDate(unixSeconds: number | null | undefined): string {
  if (!unixSeconds || unixSeconds <= 0) return 'Unknown'
  return new Date(unixSeconds * 1000).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '—'
  const days = Math.floor(seconds / 86_400)
  const hours = Math.floor((seconds % 86_400) / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${mins}m`
  return `${Math.max(1, mins)}m`
}

export type ActivityCategory = 'milestone' | 'collection' | 'diary' | 'quest'

export interface ProfileActivityItem {
  id: string
  category: ActivityCategory
  badgeLabel: string
  title: string
  highlight?: string
  suffix?: string
  date: number
  skillKey?: string
  itemId?: number
  isShimmer?: boolean
}

export function buildActivityFeed({
  ranks,
  milestones,
  collection,
  diaries,
  profile,
  catalog,
  itemNames,
}: {
  ranks: Record<string, PlayerRank>
  milestones: Record<string, Partial<Record<'99' | '200m', number>>> | null
  collection: PlayerCollectionLog | null
  diaries: DiarySummary | null
  profile: PlayerProfileDetail | null
  catalog: CollectionLogCatalogCategory[]
  itemNames: Record<number, { name: string }>
}): ProfileActivityItem[] {
  const events: ProfileActivityItem[] = []

  const sourceNames = new Map<string, string>()
  for (const cat of catalog) {
    for (const src of cat.sources) {
      sourceNames.set(src.id, src.name)
    }
  }

  for (const [skillKey, ms] of Object.entries(milestones ?? {})) {
    const label = skillLabel(skillKey)
    if (ms?.['200m']) {
      events.push({
        id: `ms-200m-${skillKey}`,
        category: 'milestone',
        badgeLabel: '200M',
        title: 'Reached 200M XP in',
        highlight: label,
        date: ms['200m'],
        skillKey,
        isShimmer: true,
      })
    }
    if (ms?.['99']) {
      events.push({
        id: `ms-99-${skillKey}`,
        category: 'milestone',
        badgeLabel: 'Lvl. 99',
        title: 'Reached level 99 in',
        highlight: label,
        date: ms['99'],
        skillKey,
      })
    }
  }

  // 99s reached before milestone dates were tracked have no timestamp
  const known99s = new Set(
    events.filter((e) => e.id.startsWith('ms-99-')).map((e) => e.skillKey),
  )
  for (const skillKey of SKILL_GRID_ORDER) {
    const rank = ranks[skillKey]
    if (rank && rank.level >= 99 && !known99s.has(skillKey)) {
      events.push({
        id: `lvl99-${skillKey}`,
        category: 'milestone',
        badgeLabel: 'Lvl. 99',
        title: 'Achieved level 99 in',
        highlight: skillLabel(skillKey),
        date: 0,
        skillKey,
      })
    }
  }

  const entries: CollectionLogEntry[] = profile?.collectionEntries ?? []
  for (const entry of entries) {
    const itemName = itemNames[entry.itemID]?.name ?? `Item #${entry.itemID}`
    const sourceName = sourceNames.get(entry.sourceID) ?? entry.sourceID
    events.push({
      id: `clog-${entry.sourceID}-${entry.itemID}`,
      category: 'collection',
      badgeLabel: 'Drop',
      title: 'Obtained',
      highlight: itemName,
      suffix: `from ${sourceName}`,
      date: entry.firstDate || 0,
      itemId: entry.itemID,
    })
  }

  // without per-item entries, completed pages are all the log can show
  if (!entries.length && collection?.completed?.length) {
    for (const sourceName of collection.completed) {
      events.push({
        id: `clog-done-${sourceName}`,
        category: 'collection',
        badgeLabel: 'Page',
        title: 'Completed log page',
        highlight: sourceName,
        date: 0,
      })
    }
  }

  if (diaries?.complete) {
    for (const region of DIARY_CATALOG) {
      const tiersDone = Number(diaries.complete[region.id] ?? 0)
      if (tiersDone > 0) {
        const tierLabel = DIARY_TIER_LABELS[Math.min(3, tiersDone - 1)]
        events.push({
          id: `diary-${region.id}-${tiersDone}`,
          category: 'diary',
          badgeLabel: tierLabel,
          title: 'Completed the',
          highlight: `${region.shortName} ${tierLabel} Diary`,
          date: 0,
        })
      }
    }
  }

  for (const [questKey, stage] of Object.entries(profile?.quests ?? {})) {
    if (stage === -1) {
      events.push({
        id: `quest-${questKey}`,
        category: 'quest',
        badgeLabel: 'Quest',
        title: 'Completed',
        highlight: formatQuestKey(questKey),
        date: 0,
      })
    }
  }

  return events.sort((a, b) => {
    if (a.date && b.date) return b.date - a.date
    if (a.date) return -1
    if (b.date) return 1
    return a.id.localeCompare(b.id)
  })
}

export function getDiaryProgressForRegion(
  regionId: string,
  diaries: DiarySummary | null,
  completedTaskIds: Set<string> | null,
) {
  const region = DIARY_CATALOG.find((r) => r.id === regionId)
  if (!region) {
    return {
      doneTasks: 0,
      totalTasks: 0,
      tiers: [] as { name: string; done: number; total: number }[],
    }
  }

  const completeTiers = Number(diaries?.complete?.[region.id] ?? 0)
  const tiers = DIARY_TIER_LABELS.map((name, tierIndex) => {
    const tierTasks = region.tasks.filter((t) => t.tier === tierIndex)
    const total = tierTasks.length

    let done = 0
    if (completedTaskIds) {
      done = tierTasks.filter((t) => completedTaskIds.has(t.id)).length
    } else if (tierIndex < completeTiers) {
      done = total
    }

    return { name, done, total }
  })

  return {
    doneTasks: tiers.reduce((acc, t) => acc + t.done, 0),
    totalTasks: tiers.reduce((acc, t) => acc + t.total, 0),
    tiers,
  }
}
