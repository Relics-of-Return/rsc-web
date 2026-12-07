'use client'

import Image from 'next/image'
import { useMemo } from 'react'

import {
  DIARY_CATALOG,
  DIARY_TIER_LABELS,
  TOTAL_DIARY_TASKS,
  TOTAL_DIARY_TIERS,
} from '@/data/diaries-catalog'
import type { DiarySummary, PlayerProfileDetail } from '@/lib/types'
import { cn } from '@/lib/utils'

interface DiaryTasksPanelProps {
  diaries: DiarySummary | null
  profile: PlayerProfileDetail | null
  regionFilter: string
  tierFilter: number | 'all'
  statusFilter: 'all' | 'completed' | 'incomplete'
  onRegionChange: (region: string) => void
  onTierChange: (tier: number | 'all') => void
  onStatusChange: (status: 'all' | 'completed' | 'incomplete') => void
  onResetFilters: () => void
  onViewClog: () => void
}

export function DiaryTasksPanel({
  diaries,
  profile,
  regionFilter,
  tierFilter,
  statusFilter,
  onRegionChange,
  onTierChange,
  onStatusChange,
  onResetFilters,
  onViewClog,
}: DiaryTasksPanelProps) {
  const completedSet = useMemo(
    () => (profile ? new Set(profile.diaryTasks) : null),
    [profile],
  )

  const allTasks = useMemo(() => {
    const list: {
      id: string
      regionId: string
      regionName: string
      tier: number
      tierLabel: string
      text: string
      hint: string
      completed: boolean
    }[] = []

    for (const region of DIARY_CATALOG) {
      const tiersComplete = Number(diaries?.complete?.[region.id] ?? 0)
      for (const task of region.tasks) {
        const completed = completedSet
          ? completedSet.has(task.id)
          : task.tier < tiersComplete

        list.push({
          id: task.id,
          regionId: region.id,
          regionName: region.name,
          tier: task.tier,
          tierLabel: DIARY_TIER_LABELS[task.tier],
          text: task.text,
          hint: task.hint,
          completed,
        })
      }
    }

    return list
  }, [diaries, completedSet])

  const completedCount = allTasks.filter((t) => t.completed).length
  const tiersCompleted = DIARY_CATALOG.reduce(
    (sum, region) => sum + Number(diaries?.complete?.[region.id] ?? 0),
    0,
  )
  const progressPct = Math.round((completedCount / TOTAL_DIARY_TASKS) * 100)

  const filteredTasks = useMemo(
    () =>
      allTasks.filter((task) => {
        if (regionFilter !== 'all' && task.regionId !== regionFilter)
          return false
        if (tierFilter !== 'all' && task.tier !== tierFilter) return false
        if (statusFilter === 'completed' && !task.completed) return false
        if (statusFilter === 'incomplete' && task.completed) return false
        return true
      }),
    [allTasks, regionFilter, tierFilter, statusFilter],
  )

  return (
    <section
      aria-label="Achievement Diary Tasks"
      className="ror-panel relative flex w-full flex-col p-2.5 pt-4 lg:h-[490px]"
    >
      <div className="pointer-events-none absolute -top-4 left-0 right-0 z-30 flex items-center justify-center gap-2">
        <Image
          src="/world-map/key/osrs/combat-achievements.png"
          alt=""
          width={24}
          height={24}
          unoptimized
          className="h-6 w-6 object-contain [image-rendering:pixelated] drop-shadow-[2px_2px_0_#000]"
        />
        <span
          className={cn(
            'font-adventure text-lg font-bold tabular-nums ror-text-shadow',
            completedCount === TOTAL_DIARY_TASKS
              ? 'text-[#22d34a]'
              : 'text-[#ff981f]',
          )}
        >
          {completedCount} / {TOTAL_DIARY_TASKS}
        </span>
      </div>

      <button
        type="button"
        onClick={onViewClog}
        className="absolute -top-[14px] right-4 z-30 flex h-7 cursor-pointer items-center gap-1.5 rounded border border-[#4f483d] bg-[#1e1c19] px-2.5 text-xs font-semibold text-[#ff981f] transition-colors hover:border-[#ff981f] hover:brightness-110 ror-text-shadow-sm"
      >
        <span className="hidden sm:inline">View Clog</span>
        <Image
          src="/collectionlog/Collection_log.webp"
          alt=""
          width={18}
          height={18}
          unoptimized
          className="h-[18px] w-[18px] object-contain [image-rendering:pixelated]"
        />
      </button>

      <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onResetFilters}
          className="ror-btn shrink-0 cursor-pointer px-3 py-1 font-adventure text-sm font-bold text-[#ff981f] ror-text-shadow-sm"
        >
          All Regions
        </button>

        <div className="relative h-7 flex-1 overflow-hidden border-2 border-black bg-[#171512]">
          <div
            className="h-full bg-gradient-to-b from-[#2be058] via-[#1ea83f] to-[#136926] transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center px-2 text-xs font-bold text-white ror-text-shadow-sm">
            {diaries?.capeClaimed
              ? `Master Diary Cape Unlocked — ${completedCount}/${TOTAL_DIARY_TASKS} tasks`
              : `Diary Progress: ${completedCount}/${TOTAL_DIARY_TASKS} tasks · ${tiersCompleted}/${TOTAL_DIARY_TIERS} tiers`}
          </div>
        </div>
      </div>

      {!profile && (
        <p className="mt-2 rounded border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px] text-[#b0aa9f]">
          Estimated from completed tiers. Individual tasks are not available on
          this world yet.
        </p>
      )}

      <div className="mt-2 flex min-h-0 flex-1 flex-col gap-2 sm:flex-row">
        <aside className="flex shrink-0 flex-col gap-2.5 sm:w-[148px]">
          <p className="text-center font-adventure text-base font-bold text-[#ff981f] ror-text-shadow-sm">
            Filters
          </p>

          <FilterSelect
            id="diary-filter-tier"
            label="Tier:"
            value={String(tierFilter)}
            onChange={(val) =>
              onTierChange(val === 'all' ? 'all' : Number(val))
            }
            options={[
              { value: 'all', label: 'All Tiers' },
              ...DIARY_TIER_LABELS.map((name, i) => ({
                value: String(i),
                label: name,
              })),
            ]}
          />

          <FilterSelect
            id="diary-filter-region"
            label="Region:"
            value={regionFilter}
            onChange={onRegionChange}
            options={[
              { value: 'all', label: 'All Regions' },
              ...DIARY_CATALOG.map((r) => ({
                value: r.id,
                label: r.shortName,
              })),
            ]}
          />

          <FilterSelect
            id="diary-filter-status"
            label="Completed:"
            value={statusFilter}
            onChange={(v) =>
              onStatusChange(v as 'all' | 'completed' | 'incomplete')
            }
            options={[
              { value: 'all', label: 'All' },
              { value: 'completed', label: 'Completed' },
              { value: 'incomplete', label: 'Incomplete' },
            ]}
          />

          <button
            type="button"
            onClick={onResetFilters}
            className="ror-btn mt-auto cursor-pointer px-2 py-1 text-xs font-medium text-[#d8c9a3]"
          >
            Reset ({filteredTasks.length})
          </button>
        </aside>

        <div className="ror-inset ror-scroll min-h-[240px] flex-1 overflow-y-auto rounded p-2">
          {filteredTasks.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#807b72]">
              No diary tasks match the selected filters.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {filteredTasks.map((task, idx) => (
                <li
                  key={task.id}
                  className={cn(
                    'flex items-start gap-2.5 rounded border border-transparent px-2 py-1.5',
                    idx % 2 === 0 ? 'bg-white/[0.04]' : 'bg-transparent',
                  )}
                >
                  <Image
                    src="/world-map/key/osrs/kourend-task.png"
                    alt={task.tierLabel}
                    width={20}
                    height={20}
                    unoptimized
                    className={cn(
                      'mt-0.5 h-5 w-5 shrink-0 object-contain [image-rendering:pixelated]',
                      !task.completed && 'opacity-45 grayscale',
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={cn(
                          'text-sm font-semibold ror-text-shadow-sm',
                          task.completed ? 'text-[#22d34a]' : 'text-[#eae6dd]',
                        )}
                      >
                        {task.text}
                      </p>
                      <span className="shrink-0 text-[11px] font-medium text-[#ff981f]">
                        {task.regionName} · {task.tierLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#9c968b]">{task.hint}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1">
      <span className="text-xs font-medium text-[#ff981f] ror-text-shadow-sm">
        {label}
      </span>
      <select
        id={id}
        name={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer rounded border border-[#4f483d] bg-[#1a1815] px-2 py-1.5 text-xs font-semibold text-[#f0c674] focus:border-[#ff981f] focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#1a1815]">
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}
