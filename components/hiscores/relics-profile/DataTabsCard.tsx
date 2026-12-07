'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

import {
  DIARY_CATALOG,
  DIARY_TIER_LABELS,
  TOTAL_DIARY_TIERS,
} from '@/data/diaries-catalog'
import { formatQuestKey, QUEST_CATALOG } from '@/data/quests'
import {
  experienceForLevel,
  MAX_LEVEL,
  skillIconPath,
  skillLabel,
} from '@/data/skills'
import { COLLECTOR_RANKS } from '@/lib/constants'
import type {
  DiarySummary,
  HiscoreMilestone,
  PlayerCollectionLog,
  PlayerProfileDetail,
  PlayerRank,
} from '@/lib/types'
import { cn, formatNumber, formatShortDate } from '@/lib/utils'

import {
  getDiaryProgressForRegion,
  MAX_SKILL_XP,
  SKILL_GRID_ORDER,
  virtualLevelFromXp,
  xpToNextLevel,
} from './helpers'

export type LeftCardTab = 'skills' | 'quests' | 'diaries' | 'tiers'

interface DataTabsCardProps {
  activeTab: LeftCardTab
  onTabChange: (tab: LeftCardTab) => void
  ranks: Record<string, PlayerRank>
  combatLevel: number
  /** Items in the collection log catalog, used when the player has no log summary. */
  catalogTotal: number
  milestones: Record<string, Partial<Record<HiscoreMilestone, number>>> | null
  questPoints: number
  diaries: DiarySummary | null
  collection: PlayerCollectionLog | null
  profile: PlayerProfileDetail | null
  onSelectDiaryFilter?: (filter: { region?: string; tier?: number }) => void
}

const TAB_ITEMS: { id: LeftCardTab; label: string; icon: string }[] = [
  { id: 'skills', label: 'Skills', icon: '/skills/relics-overall.png' },
  {
    id: 'quests',
    label: 'Quests',
    icon: '/world-map/key/osrs/quest-start.png',
  },
  {
    id: 'diaries',
    label: 'Achievement Diaries',
    icon: '/world-map/key/osrs/kourend-task.png',
  },
  {
    id: 'tiers',
    label: 'Tiers & Mastery',
    icon: '/world-map/key/osrs/combat-achievements.png',
  },
]

export function DataTabsCard({
  activeTab,
  onTabChange,
  ranks,
  combatLevel,
  catalogTotal,
  milestones,
  questPoints,
  diaries,
  collection,
  profile,
  onSelectDiaryFilter,
}: DataTabsCardProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex: number | null = null
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % TAB_ITEMS.length
    else if (e.key === 'ArrowLeft')
      nextIndex = (index - 1 + TAB_ITEMS.length) % TAB_ITEMS.length
    else if (e.key === 'Home') nextIndex = 0
    else if (e.key === 'End') nextIndex = TAB_ITEMS.length - 1

    if (nextIndex !== null) {
      e.preventDefault()
      onTabChange(TAB_ITEMS[nextIndex].id)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <section
      aria-label="Player progression tabs"
      className="ror-panel relative flex h-[372px] w-full max-w-[340px] flex-col p-2 pt-3 sm:w-[276px]"
    >
      <div
        role="tablist"
        aria-label="Profile sections"
        className="absolute -top-4 left-0 right-0 z-30 flex items-center justify-center gap-3"
      >
        {TAB_ITEMS.map((tab, index) => {
          const selected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-label={tab.label}
              title={tab.label}
              tabIndex={selected ? 0 : -1}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={cn(
                'relative flex h-8 w-8 cursor-pointer items-center justify-center rounded border transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ff981f]',
                selected
                  ? 'border-[#ff981f] bg-[#2a251d] brightness-110 shadow-[0_3px_10px_rgba(0,0,0,0.85)] after:absolute after:-bottom-1 after:left-1 after:right-1 after:h-[2px] after:rounded-full after:bg-[#ff981f]'
                  : 'border-[#38332c] bg-[#1a1815]/90 opacity-65 hover:opacity-100 hover:border-[#6e6459]',
              )}
            >
              <Image
                src={tab.icon}
                alt=""
                width={20}
                height={20}
                unoptimized
                className="h-5 w-5 object-contain [image-rendering:pixelated]"
              />
            </button>
          )
        })}
      </div>

      <div role="tabpanel" className="h-full min-h-0 flex-1 pt-2">
        {activeTab === 'skills' && (
          <SkillsGridTab
            ranks={ranks}
            combatLevel={combatLevel}
            milestones={milestones}
          />
        )}
        {activeTab === 'quests' && (
          <QuestsTab questPoints={questPoints} profile={profile} />
        )}
        {activeTab === 'diaries' && (
          <DiariesTab
            diaries={diaries}
            profile={profile}
            onSelectRegion={(region) => onSelectDiaryFilter?.({ region })}
          />
        )}
        {activeTab === 'tiers' && (
          <TiersTab
            ranks={ranks}
            diaries={diaries}
            collection={collection}
            catalogTotal={catalogTotal}
            profile={profile}
            onSelectTier={(tier) => onSelectDiaryFilter?.({ tier })}
          />
        )}
      </div>
    </section>
  )
}

function SkillsGridTab({
  ranks,
  combatLevel,
  milestones,
}: {
  ranks: Record<string, PlayerRank>
  combatLevel: number
  milestones: Record<string, Partial<Record<HiscoreMilestone, number>>> | null
}) {
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null)
  const overall = ranks.overall ?? { rank: 0, level: 22, experience: 0 }

  return (
    <div className="relative flex h-full flex-col gap-[2px]">
      <div className="grid flex-1 grid-cols-3 grid-rows-8 gap-[2px]">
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
          const isBase =
            data.level === 1 || (skillKey === 'hits' && data.level === 10)
          const reached = milestones?.[skillKey]
          const isOpen = hoveredSkill === skillKey

          return (
            <div
              key={skillKey}
              className="relative"
              onMouseEnter={() => setHoveredSkill(skillKey)}
              onMouseLeave={() =>
                setHoveredSkill((cur) => (cur === skillKey ? null : cur))
              }
            >
              <button
                type="button"
                onFocus={() => setHoveredSkill(skillKey)}
                onBlur={() =>
                  setHoveredSkill((cur) => (cur === skillKey ? null : cur))
                }
                className="ror-skill-tile flex h-full w-full items-center justify-between px-2.5 text-left"
              >
                {icon && (
                  <Image
                    src={icon}
                    alt={label}
                    width={20}
                    height={20}
                    unoptimized
                    className="h-5 w-5 shrink-0 object-contain [image-rendering:pixelated] drop-shadow-[1px_1px_0_#000]"
                  />
                )}
                <span
                  className={cn(
                    'flex-1 text-center font-adventure text-base font-bold leading-none tabular-nums ror-text-shadow',
                    is200m
                      ? 'ror-shimmer-text'
                      : is99
                        ? 'text-[#22d34a]'
                        : isBase
                          ? 'text-[#dc3c2e]'
                          : 'text-[#f7eb3c]',
                  )}
                >
                  {data.level}
                </span>
              </button>

              {isOpen && (
                <div className="ror-popover-card pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 w-[212px] -translate-x-1/2 rounded border border-[#4f483d] bg-[#1a1815] p-2 text-xs">
                  <div className="flex items-center justify-between font-semibold text-[#ff981f]">
                    <span>{label}</span>
                    <span>Lvl {data.level}</span>
                  </div>
                  <div className="my-1 h-px bg-white/10" />
                  <TooltipRow
                    label="XP"
                    value={formatNumber(data.experience)}
                  />
                  <TooltipRow
                    label="Rank"
                    value={
                      data.rank > 0 ? `#${formatNumber(data.rank)}` : 'Unranked'
                    }
                  />
                  {data.level < MAX_LEVEL ? (
                    <TooltipRow
                      label="XP to next"
                      value={formatNumber(
                        xpToNextLevel(data.level, data.experience),
                      )}
                    />
                  ) : (
                    <TooltipRow
                      label="Virtual Level"
                      value={String(virtualLevelFromXp(data.experience))}
                    />
                  )}
                  {reached?.['99'] && (
                    <TooltipRow
                      label="99 Reached"
                      value={formatShortDate(reached['99'])}
                    />
                  )}
                  {reached?.['200m'] && (
                    <TooltipRow
                      label="200M Reached"
                      value={formatShortDate(reached['200m'])}
                    />
                  )}
                </div>
              )}
            </div>
          )
        })}

        <div
          className="relative"
          onMouseEnter={() => setHoveredSkill('combat')}
          onMouseLeave={() =>
            setHoveredSkill((cur) => (cur === 'combat' ? null : cur))
          }
        >
          <button
            type="button"
            onFocus={() => setHoveredSkill('combat')}
            onBlur={() =>
              setHoveredSkill((cur) => (cur === 'combat' ? null : cur))
            }
            className="ror-skill-tile ror-skill-tile--summary flex h-full w-full items-center justify-between px-2.5"
          >
            <Image
              src="/world-map/key/osrs/combat-training.png"
              alt="Combat Level"
              width={18}
              height={18}
              unoptimized
              className="h-[18px] w-[18px] shrink-0 object-contain [image-rendering:pixelated]"
            />
            <span
              className={cn(
                'flex-1 text-center font-adventure text-base font-bold leading-none tabular-nums ror-text-shadow',
                combatLevel >= 123 ? 'text-[#22d34a]' : 'text-[#f7eb3c]',
              )}
            >
              {combatLevel}
            </span>
          </button>
          {hoveredSkill === 'combat' && (
            <div className="ror-popover-card pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 w-[180px] -translate-x-1/2 rounded border border-[#4f483d] bg-[#1a1815] p-2 text-xs">
              <TooltipRow label="Combat Level" value={String(combatLevel)} />
            </div>
          )}
        </div>

        <div
          className="relative"
          onMouseEnter={() => setHoveredSkill('overall')}
          onMouseLeave={() =>
            setHoveredSkill((cur) => (cur === 'overall' ? null : cur))
          }
        >
          <button
            type="button"
            onFocus={() => setHoveredSkill('overall')}
            onBlur={() =>
              setHoveredSkill((cur) => (cur === 'overall' ? null : cur))
            }
            className="ror-skill-tile ror-skill-tile--summary flex h-full w-full items-center justify-between px-2"
          >
            <Image
              src="/skills/relics-overall.png"
              alt="Total Level"
              width={18}
              height={18}
              unoptimized
              className="h-[18px] w-[18px] shrink-0 object-contain [image-rendering:pixelated]"
            />
            <span
              className={cn(
                'flex-1 text-center font-adventure text-[15px] font-bold leading-none tabular-nums ror-text-shadow',
                overall.level >= 22 * 99 ? 'text-[#22d34a]' : 'text-[#f7eb3c]',
              )}
            >
              {overall.level}
            </span>
          </button>
          {hoveredSkill === 'overall' && (
            <div className="ror-popover-card pointer-events-none absolute bottom-full right-0 z-50 mb-1.5 w-[210px] rounded border border-[#4f483d] bg-[#1a1815] p-2 text-xs">
              <TooltipRow
                label="Total Level"
                value={formatNumber(overall.level)}
              />
              <TooltipRow
                label="Rank"
                value={
                  overall.rank > 0
                    ? `#${formatNumber(overall.rank)}`
                    : 'Unranked'
                }
              />
              <TooltipRow
                label="Overall XP"
                value={formatNumber(overall.experience)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function QuestsTab({
  questPoints,
  profile,
}: {
  questPoints: number
  profile: PlayerProfileDetail | null
}) {
  const stageMap = profile?.quests ?? {}
  const mergedKeys = Array.from(
    new Set([...QUEST_CATALOG.map((q) => q.key), ...Object.keys(stageMap)]),
  )

  const quests = mergedKeys.map((key) => {
    const def = QUEST_CATALOG.find((q) => q.key === key)
    const stage = stageMap[key] ?? 0
    const status: 'done' | 'started' | 'unstarted' =
      stage === -1 ? 'done' : stage > 0 ? 'started' : 'unstarted'

    return {
      key,
      name: formatQuestKey(key),
      type: def?.type ?? 'free',
      difficulty: def?.difficulty ?? 'Adventure',
      points: def?.points ?? 1,
      status,
      stage,
    }
  })

  const completedCount = quests.filter((q) => q.status === 'done').length
  const totalCount = quests.length
  const freeQuests = quests.filter((q) => q.type === 'free')
  const membersQuests = quests.filter((q) => q.type === 'members')

  return (
    <div className="flex h-full flex-col gap-1.5 p-0.5">
      <div
        className={cn(
          'flex items-center justify-between px-1 font-adventure text-lg font-bold ror-text-shadow',
          completedCount === totalCount && totalCount > 0
            ? 'text-[#22d34a]'
            : 'text-[#ff981f]',
        )}
      >
        <span>Quest Points: {questPoints}</span>
        <span className="tabular-nums">
          {profile ? `${completedCount}/${totalCount}` : `${questPoints} QP`}
        </span>
      </div>

      <div className="ror-inset ror-scroll flex-1 overflow-y-auto rounded p-2">
        {freeQuests.length > 0 && (
          <div className="mb-3">
            <p className="mb-1 font-adventure text-base font-bold text-[#ff981f] ror-text-shadow-sm">
              Free Quests
            </p>
            <ul className="space-y-1">
              {freeQuests.map((quest) => (
                <li
                  key={quest.key}
                  title={`${quest.difficulty} · ${quest.points} QP`}
                  className={cn(
                    'flex items-center justify-between text-sm font-medium ror-text-shadow-sm',
                    quest.status === 'done'
                      ? 'text-[#22d34a]'
                      : quest.status === 'started'
                        ? 'text-[#f7eb3c]'
                        : 'text-[#dc3c2e]',
                  )}
                >
                  <span>{quest.name}</span>
                  <span className="text-[11px] uppercase opacity-75">
                    {quest.status === 'done'
                      ? 'Complete'
                      : quest.status === 'started'
                        ? `Stage ${quest.stage}`
                        : 'Not started'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {membersQuests.length > 0 && (
          <div>
            <p className="mb-1 font-adventure text-base font-bold text-[#ff981f] ror-text-shadow-sm">
              Members&apos; Quests
            </p>
            <ul className="space-y-1">
              {membersQuests.map((quest) => (
                <li
                  key={quest.key}
                  className={cn(
                    'flex items-center justify-between text-sm font-medium ror-text-shadow-sm',
                    quest.status === 'done'
                      ? 'text-[#22d34a]'
                      : quest.status === 'started'
                        ? 'text-[#f7eb3c]'
                        : 'text-[#dc3c2e]',
                  )}
                >
                  <span>{quest.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!profile && (
          <p className="mt-4 rounded border border-white/10 bg-black/30 p-2 text-[11px] text-[#b0aa9f]">
            Per-quest progress is not available on this world yet.
          </p>
        )}
      </div>
    </div>
  )
}

function DiariesTab({
  diaries,
  profile,
  onSelectRegion,
}: {
  diaries: DiarySummary | null
  profile: PlayerProfileDetail | null
  onSelectRegion: (regionId: string) => void
}) {
  const completedTaskIds = profile ? new Set(profile.diaryTasks) : null

  return (
    <div className="ror-inset ror-scroll h-full overflow-y-auto rounded p-1.5">
      <div className="flex flex-col gap-1.5">
        {DIARY_CATALOG.map((region) => {
          const { doneTasks, totalTasks, tiers } = getDiaryProgressForRegion(
            region.id,
            diaries,
            completedTaskIds,
          )
          const allDone = doneTasks === totalTasks && totalTasks > 0
          const noneDone = doneTasks === 0

          return (
            <button
              key={region.id}
              type="button"
              onClick={() => onSelectRegion(region.id)}
              title={`Filter diary tasks by ${region.name}`}
              className="group flex w-full cursor-pointer flex-col gap-1 rounded border border-[#38332c] bg-[#1a1815]/90 p-1.5 text-left transition-colors hover:border-[#ff981f]/70"
            >
              <div
                className={cn(
                  'flex items-center justify-between text-sm font-semibold ror-text-shadow-sm',
                  allDone
                    ? 'text-[#22d34a]'
                    : noneDone
                      ? 'text-[#dc3c2e]'
                      : 'text-[#f7eb3c]',
                )}
              >
                <span className="truncate">{region.name}</span>
                <span className="shrink-0 text-xs tabular-nums">
                  {doneTasks}/{totalTasks}
                </span>
              </div>

              <div className="flex h-2.5 w-full overflow-hidden border border-black bg-[#12110f]">
                {tiers.map((tier) => {
                  const pct =
                    tier.total > 0
                      ? Math.round((tier.done / tier.total) * 100)
                      : 0
                  const fillColor =
                    pct === 0
                      ? 'bg-[#dc3c2e]'
                      : pct <= 33
                        ? 'bg-[#df4d24]'
                        : pct <= 66
                          ? 'bg-[#ec7b1d]'
                          : pct < 100
                            ? 'bg-[#e8b321]'
                            : 'bg-[#22d34a]'

                  return (
                    <div
                      key={tier.name}
                      title={`${tier.name}: ${tier.done}/${tier.total}`}
                      className="h-full w-1/4 border-r border-black last:border-r-0 bg-[#25221d]"
                    >
                      <div
                        className={cn(
                          'h-full transition-[width] duration-300',
                          fillColor,
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )
                })}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TiersTab({
  ranks,
  diaries,
  collection,
  catalogTotal,
  profile,
  onSelectTier,
}: {
  ranks: Record<string, PlayerRank>
  diaries: DiarySummary | null
  collection: PlayerCollectionLog | null
  catalogTotal: number
  profile: PlayerProfileDetail | null
  onSelectTier: (tierIndex: number) => void
}) {
  const completedTaskIds = profile ? new Set(profile.diaryTasks) : null

  const tierStats = DIARY_TIER_LABELS.map((name, tierIndex) => {
    let done = 0
    let total = 0
    for (const region of DIARY_CATALOG) {
      const tierTasks = region.tasks.filter((t) => t.tier === tierIndex)
      total += tierTasks.length
      if (completedTaskIds) {
        done += tierTasks.filter((t) => completedTaskIds.has(t.id)).length
      } else if (Number(diaries?.complete?.[region.id] ?? 0) > tierIndex) {
        done += tierTasks.length
      }
    }
    return { name, tierIndex, done, total }
  })

  const skills99 = SKILL_GRID_ORDER.filter(
    (s) => (ranks[s]?.level ?? 1) >= 99,
  ).length
  const clogFound = collection?.collections ?? 0
  const clogTotal = collection?.total ?? catalogTotal
  const collectorRank = COLLECTOR_RANKS[collection?.collectorRank ?? -1]
  const totalDiaryTiersDone = DIARY_CATALOG.reduce(
    (sum, r) => sum + Number(diaries?.complete?.[r.id] ?? 0),
    0,
  )

  const tierAccents = [
    'text-[#d8c9a3]',
    'text-[#9fb8d1]',
    'text-[#f0c674]',
    'text-[#22d34a]',
  ]

  return (
    <div className="grid h-full grid-cols-2 grid-rows-3 gap-1.5 p-0.5">
      {tierStats.map((tier) => {
        const pct =
          tier.total > 0 ? Math.round((tier.done / tier.total) * 100) : 0
        return (
          <button
            key={tier.name}
            type="button"
            onClick={() => onSelectTier(tier.tierIndex)}
            className="ror-skill-tile flex flex-col items-center justify-between p-2 text-center"
          >
            <span
              className={cn(
                'font-adventure text-sm font-bold ror-text-shadow-sm',
                tierAccents[tier.tierIndex],
              )}
            >
              {tier.name}
            </span>
            <Image
              src="/world-map/key/osrs/combat-achievements.png"
              alt=""
              width={24}
              height={24}
              unoptimized
              className="h-6 w-6 object-contain [image-rendering:pixelated]"
            />
            <div className="w-full space-y-1">
              <p className="text-xs font-bold tabular-nums text-[#eae6dd] ror-text-shadow-sm">
                {tier.done}/{tier.total}
              </p>
              <div className="h-1.5 w-full overflow-hidden border border-black bg-[#151310]">
                <div
                  className={cn(
                    'h-full',
                    pct === 100 ? 'bg-[#22d34a]' : 'bg-[#e8b321]',
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </button>
        )
      })}

      <div className="ror-skill-tile flex flex-col items-center justify-between p-2 text-center">
        <span className="font-adventure text-sm font-bold text-[#ff981f] ror-text-shadow-sm">
          Skill 99s
        </span>
        <Image
          src="/skills/relics-overall.png"
          alt=""
          width={24}
          height={24}
          unoptimized
          className="h-6 w-6 object-contain [image-rendering:pixelated]"
        />
        <div className="w-full space-y-1">
          <p className="text-xs font-bold tabular-nums text-[#eae6dd] ror-text-shadow-sm">
            {skills99}/{SKILL_GRID_ORDER.length}
          </p>
          <div className="h-1.5 w-full overflow-hidden border border-black bg-[#151310]">
            <div
              className={cn(
                'h-full',
                skills99 === SKILL_GRID_ORDER.length
                  ? 'bg-[#22d34a]'
                  : 'bg-[#f7eb3c]',
              )}
              style={{
                width: `${Math.round((skills99 / SKILL_GRID_ORDER.length) * 100)}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="ror-skill-tile flex flex-col items-center justify-between p-2 text-center">
        <span className="font-adventure text-sm font-bold text-[#f0c674] ror-text-shadow-sm">
          {collectorRank ?? 'Collector'}
        </span>
        <Image
          src="/collectionlog/Collection_log.webp"
          alt=""
          width={24}
          height={24}
          unoptimized
          className="h-6 w-6 object-contain [image-rendering:pixelated]"
        />
        <div className="w-full space-y-1">
          <p className="text-[11px] font-bold tabular-nums text-[#eae6dd] ror-text-shadow-sm">
            {clogFound}/{clogTotal} · {totalDiaryTiersDone}/{TOTAL_DIARY_TIERS}{' '}
            tiers
          </p>
          <div className="h-1.5 w-full overflow-hidden border border-black bg-[#151310]">
            <div
              className="h-full bg-[#ff981f]"
              style={{
                width: `${clogTotal > 0 ? Math.min(100, Math.round((clogFound / clogTotal) * 100)) : 0}%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function TooltipRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <span className="text-[#b0aa9f]">{label}</span>
      <span className="font-semibold tabular-nums text-[#eae6dd]">{value}</span>
    </div>
  )
}
