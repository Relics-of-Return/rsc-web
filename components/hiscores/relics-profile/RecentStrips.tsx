'use client'

import Image from 'next/image'
import { useState } from 'react'

import { TCG_SLOT_COLORS } from '@/data/collection-log'
import { skillIconPath } from '@/data/skills'
import type { ProfileItemMeta } from '@/lib/profile-items'
import type {
  CollectionLogCatalogCategory,
  CollectionLogEntry,
} from '@/lib/types'
import { cn } from '@/lib/utils'

import { formatRelativeTime, type ProfileActivityItem } from './helpers'

interface RecentStripsProps {
  recentCollections: CollectionLogEntry[]
  activities: ProfileActivityItem[]
  catalog: CollectionLogCatalogCategory[]
  itemMeta: Record<number, ProfileItemMeta>
  onSelectSource?: (sourceId: string) => void
  onOpenActivitiesDrawer?: () => void
}

export function RecentStrips({
  recentCollections,
  activities,
  catalog,
  itemMeta,
  onSelectSource,
  onOpenActivitiesDrawer,
}: RecentStripsProps) {
  const [hoveredColIdx, setHoveredColIdx] = useState<number | null>(null)
  const [hoveredActId, setHoveredActId] = useState<string | null>(null)

  const sourceNames = new Map<string, string>()
  const slotNames = new Map<number, string>()
  for (const cat of catalog) {
    for (const src of cat.sources) {
      sourceNames.set(src.id, src.name)
      for (const slot of src.slots ?? []) {
        slotNames.set(slot.id, slot.name)
      }
    }
  }

  const latestCollections = recentCollections.slice(0, 10)
  const latestActivities = activities.slice(0, 10)

  return (
    <div className="flex w-full flex-col gap-5">
      <section
        aria-label="Latest Collections"
        className="ror-panel relative px-3 pb-3 pt-4 lg:min-h-[96px]"
      >
        <p className="pointer-events-none absolute -top-3.5 left-0 right-0 z-20 text-center font-adventure text-lg font-bold text-[#ff981f] ror-text-shadow">
          Latest Collections
        </p>

        {latestCollections.length === 0 ? (
          <div className="flex min-h-[56px] items-center justify-center">
            <p className="font-adventure text-lg text-[#807b72]">
              None tracked yet
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {latestCollections.map((entry, idx) => {
              const meta = itemMeta[entry.itemID]
              const slotLabel = slotNames.get(entry.itemID)
              const slotColor = slotLabel
                ? TCG_SLOT_COLORS[slotLabel]
                : undefined
              const sourceName =
                sourceNames.get(entry.sourceID) ?? entry.sourceID
              const label = meta?.name ?? slotLabel ?? `Item #${entry.itemID}`
              const isOpen = hoveredColIdx === idx

              return (
                <div
                  key={`${entry.sourceID}-${entry.itemID}`}
                  className="relative flex items-center justify-center"
                  onMouseEnter={() => setHoveredColIdx(idx)}
                  onMouseLeave={() =>
                    setHoveredColIdx((cur) => (cur === idx ? null : cur))
                  }
                >
                  <button
                    type="button"
                    onClick={() => onSelectSource?.(entry.sourceID)}
                    onFocus={() => setHoveredColIdx(idx)}
                    onBlur={() =>
                      setHoveredColIdx((cur) => (cur === idx ? null : cur))
                    }
                    className="flex h-12 w-full cursor-pointer items-center justify-center rounded border border-transparent transition-colors hover:border-[#ff981f]/50 hover:bg-white/5 focus-visible:border-[#ff981f] focus-visible:outline-none"
                  >
                    {meta?.hasIcon ? (
                      <Image
                        src={`/items/${entry.itemID}.png`}
                        alt={label}
                        width={42}
                        height={28}
                        unoptimized
                        className="h-7 w-[42px] object-contain [image-rendering:pixelated] drop-shadow-[0_3px_4px_rgba(0,0,0,0.85)]"
                      />
                    ) : slotColor ? (
                      <span
                        className="rounded border px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          borderColor: slotColor,
                          color: slotColor,
                          backgroundColor: `${slotColor}1f`,
                        }}
                      >
                        {slotLabel}
                      </span>
                    ) : (
                      <span className="rounded border border-[#4a4339] bg-[#24201b] px-1 py-0.5 text-[10px] text-[#d8c9a3]">
                        {label.slice(0, 8)}
                      </span>
                    )}
                  </button>

                  {isOpen && (
                    <div className="ror-popover-card pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 w-48 -translate-x-1/2 rounded border border-[#4f483d] bg-[#1a1815] p-2 text-xs">
                      <p className="font-semibold text-[#f0c674]">{label}</p>
                      <p className="text-[11px] text-[#b0aa9f]">{sourceName}</p>
                      {entry.firstDate > 0 && (
                        <p className="mt-1 text-[11px] text-[#22d34a]">
                          {formatRelativeTime(entry.firstDate)}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section
        aria-label="Latest Activities"
        className="ror-panel relative px-3 pb-2.5 pt-4 lg:min-h-[96px]"
      >
        <button
          type="button"
          onClick={onOpenActivitiesDrawer}
          className="absolute -top-3.5 left-1/2 z-20 -translate-x-1/2 cursor-pointer font-adventure text-lg font-bold text-[#ff981f] transition-colors hover:text-[#f7eb3c] ror-text-shadow"
        >
          Latest Activities
        </button>

        {latestActivities.length === 0 ? (
          <div className="flex min-h-[56px] items-center justify-center">
            <p className="font-adventure text-lg text-[#807b72]">
              None tracked yet
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {latestActivities.map((act) => {
              const icon = getActivityIcon(act, itemMeta)
              const isOpen = hoveredActId === act.id

              return (
                <div
                  key={act.id}
                  className="relative flex flex-col items-center justify-center"
                  onMouseEnter={() => setHoveredActId(act.id)}
                  onMouseLeave={() =>
                    setHoveredActId((cur) => (cur === act.id ? null : cur))
                  }
                >
                  <button
                    type="button"
                    onClick={onOpenActivitiesDrawer}
                    onFocus={() => setHoveredActId(act.id)}
                    onBlur={() =>
                      setHoveredActId((cur) => (cur === act.id ? null : cur))
                    }
                    className="flex w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded border border-transparent py-1 transition-colors hover:border-[#ff981f]/50 hover:bg-white/5 focus-visible:border-[#ff981f] focus-visible:outline-none"
                  >
                    {icon ? (
                      <Image
                        src={icon}
                        alt=""
                        width={26}
                        height={26}
                        unoptimized
                        className="h-7 w-7 object-contain [image-rendering:pixelated] drop-shadow-[1px_1px_0_#000]"
                      />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded border border-[#4a4339] bg-[#24201b] text-[10px] font-bold text-[#f0c674]">
                        {act.badgeLabel.slice(0, 3)}
                      </span>
                    )}
                    <span
                      className={cn(
                        'truncate text-center font-adventure text-[12px] font-bold leading-none ror-text-shadow-sm',
                        act.isShimmer ? 'ror-shimmer-text' : 'text-[#ff981f]',
                      )}
                    >
                      {act.badgeLabel}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="ror-popover-card pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 w-52 -translate-x-1/2 rounded border border-[#4f483d] bg-[#1a1815] p-2 text-xs">
                      <p className="font-semibold text-[#eae6dd]">
                        {act.title}{' '}
                        {act.highlight && (
                          <span className="text-[#f0c674]">
                            {act.highlight}
                          </span>
                        )}{' '}
                        {act.suffix}
                      </p>
                      <p className="mt-1 text-[11px] text-[#9c968b]">
                        {act.date > 0
                          ? formatRelativeTime(act.date)
                          : 'Account milestone'}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export function getActivityIcon(
  act: ProfileActivityItem,
  itemMeta: Record<number, ProfileItemMeta>,
): string | null {
  if (act.skillKey) {
    return skillIconPath(act.skillKey) ?? '/skills/relics-overall.png'
  }
  if (act.itemId && itemMeta[act.itemId]?.hasIcon) {
    return `/items/${act.itemId}.png`
  }
  if (act.category === 'collection') {
    return '/collectionlog/Collection_log.webp'
  }
  if (act.category === 'diary') {
    return '/world-map/key/osrs/kourend-task.png'
  }
  if (act.category === 'quest') {
    return '/world-map/key/osrs/quest-start.png'
  }
  return '/records/records_icon.png'
}
