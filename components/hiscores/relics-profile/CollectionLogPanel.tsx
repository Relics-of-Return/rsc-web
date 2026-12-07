'use client'

import { ChevronDown } from 'lucide-react'
import Image from 'next/image'
import { useMemo, useRef, useState } from 'react'

import { TCG_SLOT_COLORS } from '@/data/collection-log'
import type { ProfileItemMeta } from '@/lib/profile-items'
import type {
  CollectionLogCatalogCategory,
  CollectionLogEntry,
  PlayerCollectionLog,
} from '@/lib/types'
import { cn, formatNumber } from '@/lib/utils'

import { catalogItemTotal, formatRelativeTime } from './helpers'

interface CollectionLogPanelProps {
  catalog: CollectionLogCatalogCategory[]
  collection: PlayerCollectionLog | null
  entries: CollectionLogEntry[] | null
  itemMeta: Record<number, ProfileItemMeta>
  selectedSourceId: string
  onSelectSource: (sourceId: string) => void
  onViewTasks?: () => void
}

export function CollectionLogPanel({
  catalog,
  collection,
  entries,
  itemMeta,
  selectedSourceId,
  onSelectSource,
  onViewTasks,
}: CollectionLogPanelProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [hoveredItemId, setHoveredItemId] = useState<number | null>(null)
  const catTabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const visibleCatalog = useMemo(
    () =>
      catalog
        .map((cat) => ({
          ...cat,
          sources: cat.sources.filter(
            (src) => src.items.length > 0 || (src.slots?.length ?? 0) > 0,
          ),
        }))
        .filter((cat) => cat.sources.length > 0),
    [catalog],
  )

  const activeCategory = useMemo(() => {
    for (const cat of visibleCatalog) {
      if (cat.sources.some((s) => s.id === selectedSourceId)) {
        return cat
      }
    }
    return visibleCatalog[0] ?? null
  }, [visibleCatalog, selectedSourceId])

  const activeSource = useMemo(() => {
    if (!activeCategory) return null
    return (
      activeCategory.sources.find((s) => s.id === selectedSourceId) ??
      activeCategory.sources[0] ??
      null
    )
  }, [activeCategory, selectedSourceId])

  const entryMap = useMemo(() => {
    const map = new Map<string, CollectionLogEntry>()
    for (const entry of entries ?? []) {
      map.set(`${entry.sourceID}:${entry.itemID}`, entry)
    }
    return map
  }, [entries])

  const completedNameSet = useMemo(
    () => new Set((collection?.completed ?? []).map((n) => n.toLowerCase())),
    [collection],
  )

  const totalFound = collection?.collections ?? 0
  const totalLogItems = collection?.total ?? catalogItemTotal(catalog)

  const getSourceProgress = (
    sourceId: string,
    sourceName: string,
    totalItems: number,
  ) => {
    const src = visibleCatalog
      .flatMap((c) => c.sources)
      .find((s) => s.id === sourceId)
    if (!src) return { obtained: 0, total: totalItems, complete: false }

    const allIds = [...src.items, ...(src.slots?.map((s) => s.id) ?? [])]
    if (entries) {
      const obtained = allIds.filter((id) =>
        entryMap.has(`${sourceId}:${id}`),
      ).length
      return {
        obtained,
        total: allIds.length,
        complete: allIds.length > 0 && obtained === allIds.length,
      }
    }

    const complete = completedNameSet.has(sourceName.toLowerCase())
    return {
      obtained: complete ? allIds.length : 0,
      total: allIds.length,
      complete,
    }
  }

  const handleCatKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (!visibleCatalog.length) return
    let next: number | null = null
    if (e.key === 'ArrowRight') next = (index + 1) % visibleCatalog.length
    else if (e.key === 'ArrowLeft')
      next = (index - 1 + visibleCatalog.length) % visibleCatalog.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = visibleCatalog.length - 1

    if (next !== null) {
      e.preventDefault()
      const targetCat = visibleCatalog[next]
      if (targetCat?.sources[0]) {
        onSelectSource(targetCat.sources[0].id)
      }
      catTabRefs.current[next]?.focus()
    }
  }

  const activeProgress = activeSource
    ? getSourceProgress(
        activeSource.id,
        activeSource.name,
        activeSource.items.length + (activeSource.slots?.length ?? 0),
      )
    : { obtained: 0, total: 0, complete: false }

  const slotGrid = activeSource?.slots?.length ? (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {activeSource.slots.map((slot) => {
        const entry = entryMap.get(`${activeSource.id}:${slot.id}`)
        const obtained = Boolean(entry) || activeProgress.complete
        const color = TCG_SLOT_COLORS[slot.name] ?? '#eae6dd'

        return (
          <div
            key={slot.id}
            className={cn(
              'relative flex flex-col items-center justify-center rounded border px-3 py-4 text-center transition-opacity',
              obtained ? 'opacity-100' : 'opacity-35',
            )}
            style={{
              borderColor: obtained ? color : '#38332c',
              backgroundColor: obtained ? `${color}1f` : '#171512',
            }}
          >
            <span
              className="font-adventure text-base font-bold ror-text-shadow-sm"
              style={{ color: obtained ? color : '#807b72' }}
            >
              {slot.name}
            </span>
            <span className="mt-1 text-[11px] text-[#b0aa9f]">
              {entry
                ? `x${formatNumber(entry.count)} · ${formatRelativeTime(entry.firstDate)}`
                : obtained
                  ? 'Logged'
                  : 'Uncollected'}
            </span>
          </div>
        )
      })}
    </div>
  ) : null

  return (
    <section
      aria-label="Collection Log"
      className="ror-panel relative flex w-full flex-col p-2.5 pt-4 lg:h-[490px]"
    >
      <div className="pointer-events-none absolute -top-4 left-0 right-0 z-30 flex items-center justify-center gap-2">
        <Image
          src="/collectionlog/Collection_log.webp"
          alt=""
          width={26}
          height={26}
          unoptimized
          className="h-[26px] w-[26px] object-contain [image-rendering:pixelated] drop-shadow-[2px_2px_0_#000]"
        />
        <span
          className={cn(
            'font-adventure text-lg font-bold tabular-nums ror-text-shadow',
            totalFound === totalLogItems && totalLogItems > 0
              ? 'text-[#22d34a]'
              : totalFound === 0
                ? 'text-[#dc3c2e]'
                : 'text-[#ff981f]',
          )}
        >
          {formatNumber(totalFound)} / {formatNumber(totalLogItems)}
        </span>
      </div>

      {onViewTasks && (
        <button
          type="button"
          onClick={onViewTasks}
          className="absolute -top-[14px] right-4 z-30 flex h-7 cursor-pointer items-center gap-1.5 rounded border border-[#4f483d] bg-[#1e1c19] px-2.5 text-xs font-semibold text-[#ff981f] transition-colors hover:border-[#ff981f] hover:brightness-110 ror-text-shadow-sm"
        >
          <span className="hidden sm:inline">View Tasks</span>
          <Image
            src="/world-map/key/osrs/combat-achievements.png"
            alt=""
            width={18}
            height={18}
            unoptimized
            className="h-[18px] w-[18px] object-contain [image-rendering:pixelated]"
          />
        </button>
      )}

      <div className="hidden min-h-0 flex-1 flex-col pt-1 lg:flex">
        <div
          role="tablist"
          aria-label="Collection log categories"
          className="flex gap-1"
        >
          {visibleCatalog.map((category, idx) => {
            const isSelected = activeCategory?.id === category.id
            return (
              <button
                key={category.id}
                ref={(el) => {
                  catTabRefs.current[idx] = el
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => {
                  if (category.sources[0]) {
                    onSelectSource(category.sources[0].id)
                  }
                }}
                onKeyDown={(e) => handleCatKeyDown(e, idx)}
                className={cn(
                  'min-w-0 flex-1 cursor-pointer truncate rounded-t border-x border-t-2 px-3 py-1 font-adventure text-lg font-bold transition-colors ror-text-shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ff981f]',
                  isSelected
                    ? 'border-[#7c7162] border-b-0 bg-[#2e2a23] text-[#ff981f]'
                    : 'border-[#3e3932] border-b-2 bg-[#1c1a16] text-[#d8892c] hover:bg-[#25221d]',
                )}
              >
                {category.name}
              </button>
            )
          })}
        </div>

        <div className="flex min-h-0 flex-1 border-t-2 border-[#554f45]">
          <div className="ror-inset ror-scroll w-[238px] shrink-0 overflow-y-auto border-t-0">
            <ul role="listbox" aria-label="Collection sources">
              {(activeCategory?.sources ?? []).map((src, idx) => {
                const progress = getSourceProgress(
                  src.id,
                  src.name,
                  src.items.length + (src.slots?.length ?? 0),
                )
                const isSelected = activeSource?.id === src.id

                return (
                  <li key={src.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => onSelectSource(src.id)}
                      className={cn(
                        'flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[15px] font-medium transition-colors ror-text-shadow-sm',
                        isSelected
                          ? 'bg-white/15 ring-1 ring-inset ring-[#ff981f]/40'
                          : idx % 2 === 1
                            ? 'bg-white/[0.04] hover:bg-white/10'
                            : 'hover:bg-white/10',
                        progress.complete
                          ? 'text-[#22d34a]'
                          : progress.obtained > 0
                            ? 'text-[#ff981f]'
                            : 'text-[#dc3c2e]',
                      )}
                    >
                      <span className="truncate">{src.name}</span>
                      <span className="shrink-0 text-xs tabular-nums opacity-85">
                        {entries
                          ? `${progress.obtained}/${progress.total}`
                          : progress.complete
                            ? 'Done'
                            : `${progress.total}`}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="border-b-2 border-r-2 border-[#38332c] bg-[#1a1815] px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-adventure text-2xl font-bold leading-none text-[#ff981f] ror-text-shadow">
                  {activeSource?.name ?? 'Collection Log'}
                </h2>
                {collection?.completions ? (
                  <span className="rounded border border-[#4a4339] bg-black/40 px-2 py-0.5 text-[11px] font-medium text-[#d8c9a3]">
                    {collection.completions}{' '}
                    {collection.completions === 1 ? 'page' : 'pages'} completed
                  </span>
                ) : null}
              </div>

              <p className="mt-1 text-base font-medium text-[#ff981f] ror-text-shadow-sm">
                Obtained:{' '}
                <span
                  className={cn(
                    'font-bold tabular-nums',
                    activeProgress.complete
                      ? 'text-[#22d34a]'
                      : activeProgress.obtained > 0
                        ? 'text-[#f7eb3c]'
                        : 'text-[#dc3c2e]',
                  )}
                >
                  {entries
                    ? `${activeProgress.obtained}/${activeProgress.total}`
                    : activeProgress.complete
                      ? `${activeProgress.total}/${activeProgress.total}`
                      : `?/${activeProgress.total}`}
                </span>
              </p>

              {!entries && totalFound > 0 && (
                <p className="mt-1 text-[11px] text-[#b0aa9f]">
                  Showing summary totals ({totalFound}/{totalLogItems}).
                  Item-by-item unlocks are not available on this world yet.
                </p>
              )}
            </div>

            <div className="ror-inset ror-scroll relative flex-1 overflow-y-auto border-t-0 p-3">
              {slotGrid ?? (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {(activeSource?.items ?? []).map((itemId) => {
                    const meta = itemMeta[itemId]
                    const entry = activeSource
                      ? entryMap.get(`${activeSource.id}:${itemId}`)
                      : undefined
                    const obtained = Boolean(entry) || activeProgress.complete
                    const count =
                      entry?.count ?? (activeProgress.complete ? 1 : 0)
                    const isHovered = hoveredItemId === itemId

                    return (
                      <div
                        key={itemId}
                        className="relative flex items-center justify-center"
                        onMouseEnter={() => setHoveredItemId(itemId)}
                        onMouseLeave={() =>
                          setHoveredItemId((cur) =>
                            cur === itemId ? null : cur,
                          )
                        }
                      >
                        <button
                          type="button"
                          onFocus={() => setHoveredItemId(itemId)}
                          onBlur={() =>
                            setHoveredItemId((cur) =>
                              cur === itemId ? null : cur,
                            )
                          }
                          aria-label={`${meta?.name ?? `Item #${itemId}`}${obtained ? ' (obtained)' : ' (not obtained)'}`}
                          className="relative flex h-14 w-16 items-center justify-center rounded border border-transparent p-1 transition-colors hover:border-[#ff981f]/50 hover:bg-white/5 focus-visible:border-[#ff981f] focus-visible:outline-none"
                        >
                          {count > 1 && (
                            <span className="pointer-events-none absolute left-1 top-0.5 z-20 font-adventure text-sm font-bold text-[#f7eb3c] ror-text-shadow-sm">
                              {count}
                            </span>
                          )}

                          {meta?.hasIcon ? (
                            <Image
                              src={`/items/${itemId}.png`}
                              alt={meta.name}
                              width={48}
                              height={32}
                              unoptimized
                              className={cn(
                                'h-8 w-12 object-contain [image-rendering:pixelated] drop-shadow-[0_3px_4px_rgba(0,0,0,0.85)] transition-opacity',
                                obtained
                                  ? 'opacity-100'
                                  : 'opacity-30 grayscale-[45%]',
                              )}
                            />
                          ) : (
                            <div
                              className={cn(
                                'flex h-10 w-12 items-center justify-center rounded border border-[#4a4339] bg-[#24201b] px-1 text-center text-[10px] font-semibold leading-tight text-[#d8c9a3]',
                                obtained ? 'opacity-100' : 'opacity-35',
                              )}
                            >
                              {(meta?.name ?? `#${itemId}`).slice(0, 12)}
                            </div>
                          )}
                        </button>

                        {isHovered && (
                          <div className="ror-popover-card pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 w-48 -translate-x-1/2 rounded border border-[#4f483d] bg-[#1a1815] p-2 text-xs">
                            <p className="font-semibold text-[#f0c674]">
                              {meta?.name ?? `Item #${itemId}`}
                            </p>
                            {meta?.description && (
                              <p className="mt-0.5 text-[11px] text-[#b0aa9f]">
                                {meta.description}
                              </p>
                            )}
                            {entry && (
                              <p className="mt-1 text-[11px] text-[#22d34a]">
                                Logged{' '}
                                {entry.count > 1 ? `x${entry.count} · ` : ''}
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
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2 lg:hidden">
        <div className="relative">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="ror-btn flex w-full items-center justify-between px-3 py-2 font-adventure text-lg font-bold text-[#ff981f]"
          >
            <span className="truncate">
              {activeSource?.name ?? 'Select Source'}
            </span>
            <ChevronDown className="size-5 shrink-0" />
          </button>

          {mobileMenuOpen && (
            <div className="ror-popover-card ror-scroll absolute left-0 right-0 top-full z-40 mt-1 max-h-60 overflow-y-auto rounded border border-[#4f483d] bg-[#1c1a16] p-1">
              {visibleCatalog.map((cat) => (
                <div key={cat.id} className="mb-1 last:mb-0">
                  <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#807b72]">
                    {cat.name}
                  </p>
                  {cat.sources.map((src) => {
                    const p = getSourceProgress(
                      src.id,
                      src.name,
                      src.items.length + (src.slots?.length ?? 0),
                    )
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => {
                          onSelectSource(src.id)
                          setMobileMenuOpen(false)
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded px-2 py-1 text-left text-sm',
                          src.id === activeSource?.id && 'bg-white/10',
                          p.complete
                            ? 'text-[#22d34a]'
                            : p.obtained > 0
                              ? 'text-[#ff981f]'
                              : 'text-[#dc3c2e]',
                        )}
                      >
                        <span>{src.name}</span>
                        <span className="text-xs tabular-nums">
                          {p.obtained}/{p.total}
                        </span>
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ror-inset rounded p-2">
          <p className="text-sm font-semibold text-[#ff981f]">
            Obtained:{' '}
            <span className="text-[#f7eb3c]">
              {entries
                ? `${activeProgress.obtained}/${activeProgress.total}`
                : `${activeProgress.total} items`}
            </span>
          </p>
          <div className="mt-2">
            {slotGrid ?? (
              <div className="mt-2 grid grid-cols-4 gap-2">
                {(activeSource?.items ?? []).map((itemId) => {
                  const meta = itemMeta[itemId]
                  const entry = activeSource
                    ? entryMap.get(`${activeSource.id}:${itemId}`)
                    : undefined
                  const obtained = Boolean(entry) || activeProgress.complete

                  return (
                    <div
                      key={itemId}
                      title={meta?.name ?? `Item #${itemId}`}
                      className="flex h-12 items-center justify-center rounded border border-[#2d2923] bg-[#161411]"
                    >
                      {meta?.hasIcon ? (
                        <Image
                          src={`/items/${itemId}.png`}
                          alt={meta.name}
                          width={36}
                          height={24}
                          unoptimized
                          className={cn(
                            'h-6 w-9 object-contain [image-rendering:pixelated]',
                            obtained
                              ? 'opacity-100'
                              : 'opacity-30 grayscale-[45%]',
                          )}
                        />
                      ) : (
                        <span className="px-1 text-center text-[10px] text-[#b0aa9f]">
                          {meta?.name?.slice(0, 9) ?? `#${itemId}`}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
