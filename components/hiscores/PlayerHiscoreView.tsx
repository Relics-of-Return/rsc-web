'use client'

import { LayoutGrid, Table2 } from 'lucide-react'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'

import { ClanBadgePill } from '@/components/clans/ClanBadgePill'
import { CollectionLogCard } from '@/components/hiscores/CollectionLogCard'
import { VotesCard } from '@/components/hiscores/VotesCard'
import { RelicsProfileView } from '@/components/hiscores/relics-profile/RelicsProfileView'
import { PlayerAvatar } from '@/components/players/Avatar'
import { Crown } from '@/components/players/Crown'
import { DiaryCard } from '@/components/players/DiaryCard'
import { GameModeBadges } from '@/components/players/GameModeBadges'
import { IronBadge } from '@/components/players/IronBadge'
import { SkillIcon } from '@/components/skills/SkillIcon'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { skillLabel } from '@/data/skills'
import type { PlayerAppearance } from '@/lib/avatar'
import type { ProfileItemMeta } from '@/lib/profile-items'
import type {
  CollectionLogCatalogCategory,
  DiarySummary,
  GameMode,
  HiscoreMilestone,
  PlayerClanBadge,
  PlayerCollectionLog,
  PlayerProfileDetail,
  PlayerRank,
  WorldEntry,
} from '@/lib/types'
import { cn, formatNumber, formatShortDate, formatUsername } from '@/lib/utils'

export type PlayerInterfaceView = 'profile' | 'classic'

export const PLAYER_VIEW_COOKIE = 'ror_hiscores_view'

interface PlayerHiscoreViewProps {
  initialView: PlayerInterfaceView
  backHref: string
  worldSwitch: ReactNode
  username: string
  world: number
  worlds: WorldEntry[]
  ranks: Record<string, PlayerRank>
  rankEntries: [string, PlayerRank][]
  /** Each skill's hiscores link, keeping the current mode; built on the server with buildHref. */
  skillHrefs: Record<string, string>
  staffRank: number
  accountMode: number
  gameMode: GameMode | null | undefined
  questPoints: number
  diaries: DiarySummary | null
  milestones: Record<string, Partial<Record<HiscoreMilestone, number>>> | null
  collection: PlayerCollectionLog | null
  votes: number | null
  appearance: PlayerAppearance | null
  clan?: PlayerClanBadge | null
  profile: PlayerProfileDetail | null
  catalog: CollectionLogCatalogCategory[]
  itemMeta: Record<number, ProfileItemMeta>
}

export function PlayerHiscoreView({
  initialView,
  backHref,
  worldSwitch,
  username,
  world,
  worlds,
  ranks,
  rankEntries,
  skillHrefs,
  staffRank,
  accountMode,
  gameMode,
  questPoints,
  diaries,
  milestones,
  collection,
  votes,
  appearance,
  clan,
  profile,
  catalog,
  itemMeta,
}: PlayerHiscoreViewProps) {
  const [view, setView] = useState<PlayerInterfaceView>(initialView)

  const switchView = (next: PlayerInterfaceView) => {
    if (next === view) return
    setView(next)

    try {
      document.cookie = `${PLAYER_VIEW_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`
      const url = new URL(window.location.href)
      if (next === 'profile') {
        url.searchParams.delete('view')
      } else {
        url.searchParams.set('view', 'classic')
      }
      window.history.replaceState(window.history.state, '', url.toString())
    } catch {
      // ignore restricted environments
    }
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href={backHref}
          className="text-sm text-text-secondary hover:text-gold-400 transition-colors"
        >
          &laquo; Back to hiscores
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Player interface view"
            className="inline-flex items-center rounded-md border border-stone-700 bg-stone-900/80 p-0.5"
          >
            <button
              type="button"
              onClick={() => switchView('profile')}
              aria-pressed={view === 'profile'}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold transition-colors',
                view === 'profile'
                  ? 'bg-gold-500/15 text-gold-400 ring-1 ring-inset ring-gold-500/50'
                  : 'text-text-secondary hover:text-gold-400',
              )}
            >
              <LayoutGrid className="size-3.5" />
              Profile
            </button>
            <button
              type="button"
              onClick={() => switchView('classic')}
              aria-pressed={view === 'classic'}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold transition-colors',
                view === 'classic'
                  ? 'bg-gold-500/15 text-gold-400 ring-1 ring-inset ring-gold-500/50'
                  : 'text-text-secondary hover:text-gold-400',
              )}
            >
              <Table2 className="size-3.5" />
              Classic
            </button>
          </div>

          {worldSwitch}
        </div>
      </div>

      {view === 'profile' ? (
        <RelicsProfileView
          username={username}
          world={world}
          worlds={worlds}
          ranks={ranks}
          skillHrefs={skillHrefs}
          staffRank={staffRank}
          accountMode={accountMode}
          gameMode={gameMode}
          questPoints={questPoints}
          diaries={diaries}
          milestones={milestones}
          collection={collection}
          votes={votes}
          appearance={appearance}
          clan={clan}
          profile={profile}
          catalog={catalog}
          itemMeta={itemMeta}
          onSwitchClassic={() => switchView('classic')}
        />
      ) : (
        <>
          <SectionTitle
            eyebrow="Player Lookup"
            title={
              <span className="inline-flex flex-wrap items-center gap-2">
                <Crown rank={staffRank} className="w-[26px] h-[22px]" />
                <IronBadge
                  accountMode={accountMode}
                  temper={diaries?.temper}
                  className="w-[20px] h-[26px]"
                />
                <GameModeBadges gameMode={gameMode} height={22} />
                {formatUsername(username)}
                <ClanBadgePill clan={clan} world={world} />
              </span>
            }
            align="left"
          />

          <div className="mt-8 flex flex-col lg:flex-row lg:items-start gap-8 lg:gap-12">
            <div className="flex-shrink-0 space-y-6 lg:w-72">
              <PlayerAvatar
                appearance={appearance}
                className="w-full rounded-lg"
              />
              <DiaryCard diaries={diaries} accountMode={accountMode} />
              <CollectionLogCard collection={collection} />
              <VotesCard votes={votes} />
            </div>

            <div className="flex-1 min-w-0 overflow-x-auto rounded-lg border border-stone-700">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-700 bg-stone-800/80">
                    <th className="px-4 py-3 text-left font-adventure uppercase tracking-wide text-gold-400">
                      Skill
                    </th>
                    <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                      Rank
                    </th>
                    <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                      Level
                    </th>
                    <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                      Experience
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rankEntries.map(([skillKey, rank]) => {
                    const reached = milestones?.[skillKey]

                    return (
                      <tr
                        key={skillKey}
                        className="border-b border-stone-800 last:border-0 hover:bg-stone-800/50 transition-colors"
                      >
                        <td className="px-4 py-2.5">
                          <Link
                            href={skillHrefs[skillKey] ?? '/hiscores'}
                            className="inline-flex items-center gap-2 text-text-primary hover:text-gold-400 transition-colors"
                          >
                            <SkillIcon skill={skillKey} className="w-5 h-5" />
                            {skillLabel(skillKey)}
                          </Link>
                        </td>
                        <td className="px-4 py-2.5 text-right text-text-secondary">
                          {rank.rank > 0 ? formatNumber(rank.rank) : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right font-medium text-gold-400">
                          {formatNumber(rank.level)}
                          {reached?.['99'] ? (
                            <span className="ml-1.5 text-xs font-normal text-text-muted">
                              ({formatShortDate(reached['99'])})
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-2.5 text-right text-text-secondary">
                          {formatNumber(rank.experience)}
                          {reached?.['200m'] ? (
                            <span className="ml-1.5 text-xs text-text-muted">
                              ({formatShortDate(reached['200m'])})
                            </span>
                          ) : null}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  )
}
