'use client'

import {
  Activity,
  Filter,
  Search,
  ShieldCheck,
  Table2,
  Trophy,
  X,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import { COLLECTION_SOURCE_ICON_ITEM } from '@/data/collection-log'
import { DIARY_CATALOG, TOTAL_DIARY_TIERS } from '@/data/diaries-catalog'
import {
  experienceForLevel,
  MAX_LEVEL,
  skillIconPath,
  skillLabel,
} from '@/data/skills'
import type { ProfileItemMeta } from '@/lib/profile-items'
import type {
  CollectionLogCatalogCategory,
  CollectionLogEntry,
  DiarySummary,
  PlayerCollectionLog,
  PlayerRank,
  WorldEntry,
} from '@/lib/types'
import { cn, formatNumber, formatUsername } from '@/lib/utils'

import {
  formatAbbreviated,
  formatFullDate,
  formatRelativeTime,
  MAX_SKILL_XP,
  SKILL_GRID_ORDER,
  type ActivityCategory,
  type ProfileActivityItem,
} from './helpers'
import { getActivityIcon } from './RecentStrips'

export type SideDrawerKind = 'none' | 'hiscores' | 'activities'

interface ProfileSideDockProps {
  username: string
  world: number
  worlds: WorldEntry[]
  activeDrawer: SideDrawerKind
  onToggleDrawer: (drawer: SideDrawerKind) => void
  ranks: Record<string, PlayerRank>
  skillHrefs: Record<string, string>
  combatLevel: number
  questPoints: number
  diaries: DiarySummary | null
  collection: PlayerCollectionLog | null
  votes: number | null
  catalog: CollectionLogCatalogCategory[]
  collectionEntries: CollectionLogEntry[] | null
  activities: ProfileActivityItem[]
  itemMeta: Record<number, ProfileItemMeta>
  onSelectCollectionSource: (sourceId: string) => void
  onSwitchClassic?: () => void
}

const ALL_ACTIVITY_FILTERS: { id: ActivityCategory; label: string }[] = [
  { id: 'milestone', label: 'Skill Milestones' },
  { id: 'collection', label: 'Collections' },
  { id: 'diary', label: 'Diaries' },
  { id: 'quest', label: 'Quests' },
]

export function ProfileSideDock({
  username,
  world,
  worlds,
  activeDrawer,
  onToggleDrawer,
  ranks,
  skillHrefs,
  combatLevel,
  questPoints,
  diaries,
  collection,
  votes,
  catalog,
  collectionEntries,
  activities,
  itemMeta,
  onSelectCollectionSource,
  onSwitchClassic,
}: ProfileSideDockProps) {
  const router = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchWorld, setSearchWorld] = useState(world)
  const [filterMenuOpen, setFilterMenuOpen] = useState(false)
  const [enabledCategories, setEnabledCategories] = useState<
    Set<ActivityCategory>
  >(() => new Set(['milestone', 'collection', 'diary', 'quest']))

  const drawerDialogRef = useRef<HTMLDialogElement>(null)
  const searchDialogRef = useRef<HTMLDialogElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      e.preventDefault()
      setSearchWorld(world)
      setSearchOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [world])

  useEffect(() => {
    const dialog = drawerDialogRef.current
    if (!dialog) return

    if (activeDrawer !== 'none') {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [activeDrawer])

  useEffect(() => {
    const dialog = searchDialogRef.current
    if (!dialog) return

    if (searchOpen) {
      if (!dialog.open) dialog.showModal()
      window.setTimeout(() => searchInputRef.current?.focus(), 0)
    } else if (dialog.open) {
      dialog.close()
    }
  }, [searchOpen])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = searchQuery.trim()
    if (!clean) return
    const sp = new URLSearchParams()
    if (searchWorld !== 1) sp.set('world', String(searchWorld))
    sp.set('username', clean)
    setSearchOpen(false)
    setSearchQuery('')
    router.push(`/hiscores?${sp.toString()}`)
  }

  const toggleCategory = (cat: ActivityCategory) => {
    setEnabledCategories((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) {
        if (next.size > 1) next.delete(cat)
      } else {
        next.add(cat)
      }
      return next
    })
  }

  const filteredActivities = useMemo(
    () => activities.filter((a) => enabledCategories.has(a.category)),
    [activities, enabledCategories],
  )

  return (
    <>
      <aside
        aria-label="Profile quick tools"
        className="ror-panel hidden w-[60px] shrink-0 flex-col items-center gap-2 p-1.5 lg:sticky lg:top-24 lg:flex"
      >
        <DockButton
          tooltip="Search player ( / )"
          onClick={() => {
            setSearchWorld(world)
            setSearchOpen(true)
          }}
        >
          <Search className="size-5 text-[#f0c674]" />
        </DockButton>

        <DockButton
          tooltip={
            activeDrawer === 'hiscores' ? 'Close Hiscores' : 'Open Hiscores'
          }
          active={activeDrawer === 'hiscores'}
          onClick={() =>
            onToggleDrawer(activeDrawer === 'hiscores' ? 'none' : 'hiscores')
          }
        >
          <Image
            src="/hiscores/hiscores_icon.png"
            alt="Hiscores"
            width={24}
            height={24}
            unoptimized
            className="h-6 w-6 object-contain [image-rendering:pixelated]"
          />
        </DockButton>

        <DockButton
          tooltip={
            activeDrawer === 'activities'
              ? 'Close Activities'
              : 'Open Activities'
          }
          active={activeDrawer === 'activities'}
          onClick={() =>
            onToggleDrawer(
              activeDrawer === 'activities' ? 'none' : 'activities',
            )
          }
        >
          <Activity className="size-5 text-[#f0c674]" />
        </DockButton>

        {onSwitchClassic && (
          <>
            <span className="my-0.5 h-px w-8 bg-[#38332c]" />
            <DockButton
              tooltip="Switch to Classic Table"
              onClick={onSwitchClassic}
            >
              <Table2 className="size-4 text-[#d8c9a3]" />
            </DockButton>
          </>
        )}
      </aside>

      <div className="fixed bottom-3 right-3 z-40 flex items-center gap-1.5 rounded-lg border border-[#4a4339] bg-[#1e1c19]/95 p-1.5 shadow-2xl backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => {
            setSearchWorld(world)
            setSearchOpen(true)
          }}
          aria-label="Search player"
          className="ror-btn flex h-10 w-10 items-center justify-center text-[#f0c674]"
        >
          <Search className="size-4" />
        </button>
        <button
          type="button"
          onClick={() =>
            onToggleDrawer(activeDrawer === 'hiscores' ? 'none' : 'hiscores')
          }
          aria-label="Open Hiscores"
          className={cn(
            'ror-btn flex h-10 w-10 items-center justify-center',
            activeDrawer === 'hiscores' && 'border-[#ff981f]',
          )}
        >
          <Image
            src="/hiscores/hiscores_icon.png"
            alt=""
            width={20}
            height={20}
            unoptimized
            className="h-5 w-5 object-contain [image-rendering:pixelated]"
          />
        </button>
        <button
          type="button"
          onClick={() =>
            onToggleDrawer(
              activeDrawer === 'activities' ? 'none' : 'activities',
            )
          }
          aria-label="Open Activities"
          className={cn(
            'ror-btn flex h-10 w-10 items-center justify-center text-[#f0c674]',
            activeDrawer === 'activities' && 'border-[#ff981f]',
          )}
        >
          <Activity className="size-4" />
        </button>
      </div>

      <dialog
        ref={drawerDialogRef}
        aria-label={
          activeDrawer === 'hiscores'
            ? `${formatUsername(username)} Hiscores`
            : `${formatUsername(username)} Activities`
        }
        onCancel={(e) => {
          e.preventDefault()
          onToggleDrawer('none')
        }}
        onClick={(e) => {
          if (e.target === drawerDialogRef.current) {
            onToggleDrawer('none')
          }
        }}
        className="ror-drawer-dialog w-full max-w-[400px]"
      >
        <div className="flex h-full flex-col border-l border-[#3e3932] bg-[#1b1916]/95 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-[#38332c] bg-[#211e1a] px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleDrawer('hiscores')}
                className={cn(
                  'flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold transition-colors',
                  activeDrawer === 'hiscores'
                    ? 'bg-[#332d25] text-[#f0c674] ring-1 ring-[#ff981f]/50'
                    : 'text-[#a89f8f] hover:bg-white/5 hover:text-[#eae6dd]',
                )}
              >
                <Trophy className="size-3.5" />
                Hiscores
              </button>
              <button
                type="button"
                onClick={() => onToggleDrawer('activities')}
                className={cn(
                  'flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold transition-colors',
                  activeDrawer === 'activities'
                    ? 'bg-[#332d25] text-[#f0c674] ring-1 ring-[#ff981f]/50'
                    : 'text-[#a89f8f] hover:bg-white/5 hover:text-[#eae6dd]',
                )}
              >
                <Activity className="size-3.5" />
                Activities
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleDrawer('none')}
              aria-label="Close drawer"
              className="rounded p-1 text-[#a89f8f] transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="ror-scroll flex-1 overflow-y-auto p-3">
            {activeDrawer === 'hiscores' ? (
              <HiscoresDrawerContent
                ranks={ranks}
                skillHrefs={skillHrefs}
                combatLevel={combatLevel}
                questPoints={questPoints}
                diaries={diaries}
                collection={collection}
                votes={votes}
                catalog={catalog}
                collectionEntries={collectionEntries}
                itemMeta={itemMeta}
                onSelectCollectionSource={(id) => {
                  onSelectCollectionSource(id)
                  onToggleDrawer('none')
                }}
              />
            ) : activeDrawer === 'activities' ? (
              <ActivitiesDrawerContent
                activities={filteredActivities}
                itemMeta={itemMeta}
                filterMenuOpen={filterMenuOpen}
                onToggleFilterMenu={() => setFilterMenuOpen((v) => !v)}
                enabledCategories={enabledCategories}
                onToggleCategory={toggleCategory}
              />
            ) : null}
          </div>
        </div>
      </dialog>

      <dialog
        ref={searchDialogRef}
        aria-label="Lookup player"
        onCancel={(e) => {
          e.preventDefault()
          setSearchOpen(false)
        }}
        onClick={(e) => {
          if (e.target === searchDialogRef.current) {
            setSearchOpen(false)
          }
        }}
        className="ror-search-dialog"
      >
        <div className="ror-panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-adventure text-xl font-bold text-[#f0c674] ror-text-shadow-sm">
              Search Player Profile
            </h2>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="rounded p-1 text-[#a89f8f] hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <form onSubmit={submitSearch} className="mt-4 space-y-3">
            <label htmlFor="ror-search-username" className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-[#b0aa9f]">
                Username
              </span>
              <input
                ref={searchInputRef}
                id="ror-search-username"
                name="username"
                type="text"
                maxLength={12}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter username (e.g. hexae)"
                className="mt-1 w-full rounded border border-[#4f483d] bg-[#161411] px-3 py-2 text-sm text-[#eae6dd] placeholder:text-[#6e6459] focus:border-[#ff981f] focus:outline-none"
              />
            </label>

            {worlds.length > 1 && (
              <label htmlFor="ror-search-world" className="block">
                <span className="text-xs font-medium uppercase tracking-wide text-[#b0aa9f]">
                  World
                </span>
                <select
                  id="ror-search-world"
                  name="world"
                  value={searchWorld}
                  onChange={(e) => setSearchWorld(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-[#4f483d] bg-[#161411] px-3 py-2 text-sm text-[#f0c674] focus:border-[#ff981f] focus:outline-none"
                >
                  {worlds.map((w) => (
                    <option key={w.id} value={w.id} className="bg-[#161411]">
                      {w.name ?? `World ${w.id}`}
                      {w.private ? ' (private)' : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="ror-btn cursor-pointer px-3 py-1.5 text-xs font-medium text-[#b0aa9f]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ror-btn cursor-pointer border-[#ff981f] px-4 py-1.5 text-xs font-bold text-[#ff981f]"
              >
                Lookup Player
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  )
}

function HiscoresDrawerContent({
  ranks,
  skillHrefs,
  combatLevel,
  questPoints,
  diaries,
  collection,
  votes,
  catalog,
  collectionEntries,
  itemMeta,
  onSelectCollectionSource,
}: {
  ranks: Record<string, PlayerRank>
  skillHrefs: Record<string, string>
  combatLevel: number
  questPoints: number
  diaries: DiarySummary | null
  collection: PlayerCollectionLog | null
  votes: number | null
  catalog: CollectionLogCatalogCategory[]
  collectionEntries: CollectionLogEntry[] | null
  itemMeta: Record<number, ProfileItemMeta>
  onSelectCollectionSource: (sourceId: string) => void
}) {
  const overall = ranks.overall ?? { rank: 0, level: 22, experience: 0 }
  const diaryTiersDone = DIARY_CATALOG.reduce(
    (sum, region) => sum + Number(diaries?.complete?.[region.id] ?? 0),
    0,
  )
  const total99s = SKILL_GRID_ORDER.filter(
    (s) => (ranks[s]?.level ?? 1) >= 99,
  ).length

  const entrySet = useMemo(() => {
    const map = new Map<string, number>()
    for (const entry of collectionEntries ?? []) {
      map.set(`${entry.sourceID}:${entry.itemID}`, entry.count)
    }
    return map
  }, [collectionEntries])

  const sources = catalog
    .flatMap((c) => c.sources)
    .filter((s) => s.items.length > 0 || (s.slots?.length ?? 0) > 0)

  return (
    <div className="flex flex-col gap-5">
      <section>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#807b72]">
          Skills
        </p>
        <div className="grid grid-cols-3 gap-1">
          {SKILL_GRID_ORDER.map((skillKey) => {
            const data = ranks[skillKey] ?? {
              rank: 0,
              level: skillKey === 'hits' ? 10 : 1,
              experience: skillKey === 'hits' ? experienceForLevel(10) : 0,
            }
            const icon = skillIconPath(skillKey)
            const label = skillLabel(skillKey)
            const is99 = data.level >= MAX_LEVEL
            const is200m = data.experience >= MAX_SKILL_XP

            return (
              <Link
                key={skillKey}
                href={skillHrefs[skillKey] ?? '/hiscores'}
                title={`${label} · Lvl ${data.level} · Rank ${data.rank > 0 ? `#${formatNumber(data.rank)}` : '--'} · ${formatNumber(data.experience)} XP`}
                className="flex items-center justify-between rounded border border-[#322e28] bg-[#24211c] px-2 py-1.5 transition-colors hover:border-[#ff981f]"
              >
                {icon && (
                  <Image
                    src={icon}
                    alt={label}
                    width={18}
                    height={18}
                    unoptimized
                    className="h-[18px] w-[18px] shrink-0 object-contain [image-rendering:pixelated]"
                  />
                )}
                <span
                  className={cn(
                    'text-sm font-bold tabular-nums',
                    is200m
                      ? 'ror-shimmer-text'
                      : is99
                        ? 'text-[#22d34a]'
                        : 'text-[#f0c674]',
                  )}
                >
                  {data.level}
                </span>
              </Link>
            )
          })}
        </div>

        <div className="mt-1 grid grid-cols-2 gap-1">
          <div className="flex items-center justify-center gap-2 rounded border border-[#322e28] bg-[#24211c] py-1.5">
            <Image
              src="/world-map/key/osrs/combat-training.png"
              alt="Combat Level"
              width={18}
              height={18}
              unoptimized
              className="h-[18px] w-[18px] object-contain [image-rendering:pixelated]"
            />
            <span className="text-sm font-bold tabular-nums text-[#f0c674]">
              {combatLevel}
            </span>
          </div>

          <Link
            href={skillHrefs.overall ?? '/hiscores'}
            title={`Overall · Rank ${overall.rank > 0 ? `#${formatNumber(overall.rank)}` : '--'} · ${formatNumber(overall.experience)} XP`}
            className="flex items-center justify-center gap-2 rounded border border-[#322e28] bg-[#24211c] py-1.5 transition-colors hover:border-[#ff981f]"
          >
            <Image
              src="/skills/relics-overall.png"
              alt="Total Level"
              width={18}
              height={18}
              unoptimized
              className="h-[18px] w-[18px] object-contain [image-rendering:pixelated]"
            />
            <span className="text-sm font-bold tabular-nums text-[#22d34a]">
              {formatNumber(overall.level)}
            </span>
          </Link>
        </div>
      </section>

      <section>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#807b72]">
          Activities &amp; Records
        </p>
        <div className="grid grid-cols-3 gap-1">
          <DrawerStatTile
            icon="/collectionlog/Collection_log.webp"
            label="Collection Log"
            value={collection ? String(collection.collections) : '--'}
          />
          <DrawerStatTile
            icon="/records/records_icon.png"
            label="99 Skills"
            value={String(total99s)}
          />
          <DrawerStatTile
            icon="/world-map/key/osrs/quest-start.png"
            label="Quest Points"
            value={String(questPoints)}
          />
          <DrawerStatTile
            icon="/world-map/key/osrs/kourend-task.png"
            label="Diary Tiers"
            value={`${diaryTiersDone}/${TOTAL_DIARY_TIERS}`}
          />
          <DrawerStatTile
            icon="/vote/vote_icon.png"
            label="Toplist Votes"
            value={
              votes !== null && votes !== undefined
                ? formatAbbreviated(votes)
                : '--'
            }
          />
          <DrawerStatTile
            icon="/skills/relics-overall.png"
            label="Overall XP"
            value={formatAbbreviated(overall.experience)}
          />
        </div>
      </section>

      <section>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#807b72]">
          Collection Sources
        </p>
        <div className="grid grid-cols-3 gap-1">
          {sources.map((src) => {
            const repItem = COLLECTION_SOURCE_ICON_ITEM[src.id] ?? src.items[0]
            const hasRepIcon = repItem && itemMeta[repItem]?.hasIcon
            const allIds = [
              ...src.items,
              ...(src.slots?.map((s) => s.id) ?? []),
            ]
            const obtained = collectionEntries
              ? allIds.filter((id) => entrySet.has(`${src.id}:${id}`)).length
              : (collection?.completed ?? []).some(
                    (n) => n.toLowerCase() === src.name.toLowerCase(),
                  )
                ? allIds.length
                : 0

            return (
              <button
                key={src.id}
                type="button"
                onClick={() => onSelectCollectionSource(src.id)}
                title={`${src.name}: ${obtained}/${allIds.length} obtained`}
                className="flex cursor-pointer items-center justify-between rounded border border-[#322e28] bg-[#24211c] px-2 py-1.5 transition-colors hover:border-[#ff981f]"
              >
                {hasRepIcon ? (
                  <Image
                    src={`/items/${repItem}.png`}
                    alt={src.name}
                    width={24}
                    height={16}
                    unoptimized
                    className="h-4 w-6 shrink-0 object-contain [image-rendering:pixelated]"
                  />
                ) : (
                  <ShieldCheck className="size-4 shrink-0 text-[#f0c674]" />
                )}
                <span
                  className={cn(
                    'text-xs font-bold tabular-nums',
                    obtained === allIds.length
                      ? 'text-[#22d34a]'
                      : obtained > 0
                        ? 'text-[#f0c674]'
                        : 'text-[#807b72]',
                  )}
                >
                  {collectionEntries
                    ? `${obtained}/${allIds.length}`
                    : obtained > 0
                      ? 'Done'
                      : '--'}
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function ActivitiesDrawerContent({
  activities,
  itemMeta,
  filterMenuOpen,
  onToggleFilterMenu,
  enabledCategories,
  onToggleCategory,
}: {
  activities: ProfileActivityItem[]
  itemMeta: Record<number, ProfileItemMeta>
  filterMenuOpen: boolean
  onToggleFilterMenu: () => void
  enabledCategories: Set<ActivityCategory>
  onToggleCategory: (category: ActivityCategory) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative flex items-center justify-between">
        <h2 className="font-adventure text-lg font-bold text-[#748ffc]">
          Activities
        </h2>

        <button
          type="button"
          onClick={onToggleFilterMenu}
          aria-expanded={filterMenuOpen}
          className="ror-btn flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#eae6dd]"
        >
          <Filter className="size-3.5" />
          Filter
        </button>

        {filterMenuOpen && (
          <div className="ror-popover-card absolute right-0 top-full z-40 mt-1.5 w-48 rounded border border-[#4f483d] bg-[#1e1c19] p-2">
            {ALL_ACTIVITY_FILTERS.map((f) => {
              const checked = enabledCategories.has(f.id)
              return (
                <label
                  key={f.id}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs text-[#eae6dd] hover:bg-white/5"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(f.id)}
                    className="accent-[#ff981f]"
                  />
                  <span>{f.label}</span>
                </label>
              )
            })}
          </div>
        )}
      </div>

      {activities.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#807b72]">
          No tracked activities match the active filters.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {activities.map((act) => {
            const icon = getActivityIcon(act, itemMeta)
            return (
              <li
                key={act.id}
                className="flex items-center gap-3 rounded-md border border-[#322e28] bg-[#24211c] p-2.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#3a342c] bg-[#191714]">
                  {icon ? (
                    <Image
                      src={icon}
                      alt=""
                      width={28}
                      height={28}
                      unoptimized
                      className="h-7 w-7 object-contain [image-rendering:pixelated]"
                    />
                  ) : (
                    <Trophy className="size-4 text-[#f0c674]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-[#eae6dd]">
                    {act.title}{' '}
                    {act.highlight && (
                      <span className="font-semibold text-[#f0c674]">
                        {act.highlight}
                      </span>
                    )}{' '}
                    {act.suffix && (
                      <span className="text-[#b0aa9f]">{act.suffix}</span>
                    )}
                  </p>
                  <p
                    className="mt-0.5 text-xs text-[#807b72]"
                    title={act.date > 0 ? formatFullDate(act.date) : undefined}
                  >
                    {act.date > 0
                      ? formatRelativeTime(act.date)
                      : 'Recorded on account'}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function DrawerStatTile({
  icon,
  label,
  value,
}: {
  icon: string
  label: string
  value: string
}) {
  return (
    <div
      title={label}
      className="flex items-center justify-between rounded border border-[#322e28] bg-[#24211c] px-2 py-1.5"
    >
      <Image
        src={icon}
        alt={label}
        width={18}
        height={18}
        unoptimized
        className="h-[18px] w-[18px] shrink-0 object-contain [image-rendering:pixelated]"
      />
      <span className="text-xs font-bold tabular-nums text-[#f0c674]">
        {value}
      </span>
    </div>
  )
}

function DockButton({
  tooltip,
  active = false,
  onClick,
  children,
}: {
  tooltip: string
  active?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={tooltip}
      aria-label={tooltip}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ff981f]',
        active
          ? 'border-[#ff981f] bg-[#363129]'
          : 'border-[#38332c] bg-[#292620] hover:border-[#6e6459] hover:bg-[#322e27]',
      )}
    >
      {children}
    </button>
  )
}
