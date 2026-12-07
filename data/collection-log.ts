import type { CollectionLogCatalogCategory } from '@/lib/types'

/**
 * Fallback collection log catalog mirroring `rsc-data-dev/collection-log.json`,
 * used when an older world data server does not return `collectionCatalog`.
 */
export const COLLECTION_LOG_CATALOG: CollectionLogCatalogCategory[] = [
  {
    id: 'bosses',
    name: 'Bosses',
    sources: [
      {
        id: 'king-black-dragon',
        name: 'King Black Dragon',
        items: [2509, 2585],
      },
      {
        id: 'general-graardor',
        name: 'General Graardor',
        items: [1363, 1364, 1362, 2608, 2610, 2611, 2612],
      },
      {
        id: 'kreearra',
        name: "Kree'arra",
        items: [2598, 2595, 2594, 2607, 2610, 2611, 2612],
      },
      {
        id: 'kril-tsutsaroth',
        name: "K'ril Tsutsaroth",
        items: [2604, 2606, 2603, 2618, 2610, 2611, 2612],
      },
      {
        id: 'commander-zilyana',
        name: 'Commander Zilyana',
        items: [2601, 2617, 2596, 2616, 2610, 2611, 2612],
      },
    ],
  },
  {
    id: 'other',
    name: 'Other',
    sources: [
      {
        id: 'agility-rooftop',
        name: 'Agility Rooftop',
        items: [2619, 2621, 2623, 2624, 2622, 2625, 2620, 2626, 2627, 2628],
      },
      {
        id: 'agility-guild',
        name: 'Agility Guild',
        items: [2659, 2660, 2661, 2662, 2663, 2664, 2665, 2647, 2667],
      },
      {
        id: 'evil-tree',
        name: 'Evil Tree',
        items: [],
      },
      {
        id: 'tcg',
        name: 'TCG',
        items: [],
        slots: [
          { id: 60001, name: 'Common' },
          { id: 60002, name: 'Uncommon' },
          { id: 60003, name: 'Rare' },
          { id: 60004, name: 'Epic' },
          { id: 60005, name: 'Legendary' },
          { id: 60006, name: 'Relic' },
        ],
      },
    ],
  },
]

export const TCG_SLOT_COLORS: Record<string, string> = {
  Common: '#c0c0c0',
  Uncommon: '#38b764',
  Rare: '#41a6f6',
  Epic: '#b066ff',
  Legendary: '#ffa030',
  Relic: '#e43b44',
  Mythic: '#73eff7',
  Godly: '#ffeb57',
}

/** Representative item or skill icon per source for the Hiscores drawer. */
export const COLLECTION_SOURCE_ICON_ITEM: Record<string, number> = {
  'king-black-dragon': 2509,
  'general-graardor': 1363,
  kreearra: 2595,
  'kril-tsutsaroth': 2606,
  'commander-zilyana': 2601,
}
