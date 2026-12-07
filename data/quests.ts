export interface QuestDefinition {
  key: string
  name: string
  type: 'free' | 'members'
  points: number
  difficulty: string
  length: string
  storyline?: string
  totalSteps: number
}

/**
 * Quests mirroring `rsc-client-dev/src/ui/_quests.js`.
 */
export const QUEST_CATALOG: QuestDefinition[] = [
  {
    key: 'theSilentBell',
    name: 'The Silent Bell',
    type: 'free',
    points: 1,
    difficulty: 'Novice',
    length: 'Short',
    storyline: 'Saltholm Wreck #1',
    totalSteps: 6,
  },
]

export const QUESTS_BY_KEY = new Map(
  QUEST_CATALOG.map((quest) => [quest.key, quest]),
)

export function formatQuestKey(key: string): string {
  const known = QUESTS_BY_KEY.get(key)
  if (known) return known.name

  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
}
