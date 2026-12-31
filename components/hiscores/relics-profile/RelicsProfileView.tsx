'use client'

import './relics-profile.css'

import { useMemo, useState } from 'react'

import { combatLevel as computeCombatLevel } from '@/data/skills'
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

import { CharacterCard } from './CharacterCard'
import { CollectionLogPanel } from './CollectionLogPanel'
import { DataTabsCard, type LeftCardTab } from './DataTabsCard'
import { DiaryTasksPanel } from './DiaryTasksPanel'
import { buildActivityFeed, catalogItemTotal } from './helpers'
import { ProfileSideDock, type SideDrawerKind } from './ProfileSideDock'
import { RecentStrips } from './RecentStrips'

export interface RelicsProfileViewProps {
  username: string
  world: number
  worlds: WorldEntry[]
  ranks: Record<string, PlayerRank>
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
  onSwitchClassic?: () => void
}

export function RelicsProfileView({
  username,
  world,
  worlds,
  ranks,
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
  onSwitchClassic,
}: RelicsProfileViewProps) {
  const firstSourceId =
    catalog
      .flatMap((c) => c.sources)
      .find((s) => s.items.length > 0 || (s.slots?.length ?? 0) > 0)?.id ??
    'king-black-dragon'

  const [leftTab, setLeftTab] = useState<LeftCardTab>('skills')
  const [rightPanel, setRightPanel] = useState<'clog' | 'tasks'>('clog')
  const [selectedSourceId, setSelectedSourceId] =
    useState<string>(firstSourceId)
  const [regionFilter, setRegionFilter] = useState<string>('all')
  const [tierFilter, setTierFilter] = useState<number | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'completed' | 'incomplete'
  >('all')
  const [activeDrawer, setActiveDrawer] = useState<SideDrawerKind>('none')

  const skillLevels = useMemo(() => {
    const out: Record<string, number> = {}
    for (const [k, v] of Object.entries(ranks)) {
      out[k] = v.level
    }
    return out
  }, [ranks])

  const combatLvl = useMemo(
    () => computeCombatLevel(skillLevels),
    [skillLevels],
  )

  const activities = useMemo(
    () =>
      buildActivityFeed({
        ranks,
        milestones,
        collection,
        diaries,
        profile,
        catalog,
        itemNames: itemMeta,
      }),
    [ranks, milestones, collection, diaries, profile, catalog, itemMeta],
  )

  const recentCollections = useMemo(() => {
    if (!profile?.collectionEntries?.length) return []
    return [...profile.collectionEntries].sort(
      (a, b) => b.firstDate - a.firstDate,
    )
  }, [profile])

  const currentWorldObj = worlds.find((w) => w.id === world)
  const worldName = currentWorldObj?.name ?? `World ${world}`

  const handleSelectDiaryFilter = ({
    region,
    tier,
  }: {
    region?: string
    tier?: number
  }) => {
    if (region !== undefined) setRegionFilter(region)
    if (tier !== undefined) setTierFilter(tier)
    setRightPanel('tasks')
  }

  return (
    <div className="ror-root mt-8">
      <div className="flex w-full flex-col items-center justify-center gap-6 lg:flex-row lg:items-start lg:gap-4">
        <div className="flex w-full flex-col items-center gap-6 sm:flex-row sm:flex-wrap sm:justify-center lg:w-auto lg:flex-col lg:flex-nowrap lg:gap-5">
          <CharacterCard
            username={username}
            world={world}
            worldName={worldName}
            staffRank={staffRank}
            accountMode={accountMode}
            gameMode={gameMode}
            clan={clan}
            diaries={diaries}
            collection={collection}
            votes={votes}
            appearance={appearance}
            createdAt={profile?.createdAt}
            lastLogin={profile?.lastLogin}
            timePlayed={profile?.timePlayed}
          />

          <DataTabsCard
            activeTab={leftTab}
            onTabChange={(tab) => {
              setLeftTab(tab)
              if (tab === 'tiers') setRightPanel('tasks')
            }}
            ranks={ranks}
            combatLevel={combatLvl}
            catalogTotal={catalogItemTotal(catalog)}
            milestones={milestones}
            questPoints={questPoints}
            diaries={diaries}
            collection={collection}
            profile={profile}
            onSelectDiaryFilter={handleSelectDiaryFilter}
          />
        </div>

        <div className="flex w-full min-w-0 max-w-[690px] flex-1 flex-col items-center gap-5">
          {rightPanel === 'clog' ? (
            <CollectionLogPanel
              catalog={catalog}
              collection={collection}
              entries={profile ? profile.collectionEntries : null}
              itemMeta={itemMeta}
              selectedSourceId={selectedSourceId}
              onSelectSource={setSelectedSourceId}
              onViewTasks={() => setRightPanel('tasks')}
            />
          ) : (
            <DiaryTasksPanel
              diaries={diaries}
              profile={profile}
              regionFilter={regionFilter}
              tierFilter={tierFilter}
              statusFilter={statusFilter}
              onRegionChange={setRegionFilter}
              onTierChange={setTierFilter}
              onStatusChange={setStatusFilter}
              onResetFilters={() => {
                setRegionFilter('all')
                setTierFilter('all')
                setStatusFilter('all')
              }}
              onViewClog={() => setRightPanel('clog')}
            />
          )}

          <RecentStrips
            recentCollections={recentCollections}
            activities={activities}
            catalog={catalog}
            itemMeta={itemMeta}
            onSelectSource={(sourceId) => {
              setSelectedSourceId(sourceId)
              setRightPanel('clog')
            }}
            onOpenActivitiesDrawer={() => setActiveDrawer('activities')}
          />
        </div>

        <ProfileSideDock
          username={username}
          world={world}
          worlds={worlds}
          activeDrawer={activeDrawer}
          onToggleDrawer={setActiveDrawer}
          ranks={ranks}
          skillHrefs={skillHrefs}
          combatLevel={combatLvl}
          questPoints={questPoints}
          diaries={diaries}
          collection={collection}
          votes={votes}
          catalog={catalog}
          collectionEntries={profile ? profile.collectionEntries : null}
          activities={activities}
          itemMeta={itemMeta}
          onSelectCollectionSource={(sourceId) => {
            setSelectedSourceId(sourceId)
            setRightPanel('clog')
          }}
          onSwitchClassic={onSwitchClassic}
        />
      </div>
    </div>
  )
}
