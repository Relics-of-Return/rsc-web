export const ACCOUNT_MODES = {
  standard: 0,
  ironman: 1,
} as const

export interface Helm {
  metal: string
  image: string
  earnedBy: string
}

export const HELMS: Helm[] = [
  { metal: 'iron', image: '/gamemodes/Ironman_badge.webp', earnedBy: 'Choosing Ironman' },
  { metal: 'steel', image: '/gamemodes/Ironman_steel.png', earnedBy: '4 starter Easy diaries' },
  { metal: 'mithril', image: '/gamemodes/Ironman_mithril.png', earnedBy: '4 starter Medium diaries' },
  { metal: 'adamant', image: '/gamemodes/Ironman_adamant.png', earnedBy: '4 starter Hard diaries' },
  { metal: 'rune', image: '/gamemodes/Ironman_rune.png', earnedBy: '4 starter Elite diaries' },
]

export function isIronman(accountMode: number | null | undefined): boolean {
  return Number(accountMode) === ACCOUNT_MODES.ironman
}

export function helmFor(
  accountMode: number | null | undefined,
  temper: number | null | undefined,
): Helm | null {
  if (!isIronman(accountMode)) return null

  const index = Math.max(0, Math.min(HELMS.length - 1, Number(temper) || 0))
  return HELMS[index]
}

export const DIARY_AREAS = [
  { id: 'lumbridge', name: 'Lumbridge & Draynor', taskmaster: 'Hatius Cosaintus', temper: true, expansion: false },
  { id: 'varrock', name: 'Varrock', taskmaster: 'Toby', temper: true, expansion: false },
  { id: 'falador', name: 'Falador', taskmaster: 'Sir Rebral', temper: true, expansion: false },
  { id: 'karamja', name: 'Karamja', taskmaster: 'Pirate Jackie the Fruit', temper: true, expansion: false },
  { id: 'kandarin', name: 'Kandarin', taskmaster: 'Wedge', temper: false, expansion: false },
  { id: 'solmara', name: 'Solmara', taskmaster: 'Herald Lyra', temper: false, expansion: true },
] as const

export const DIARY_TIERS = ['Easy', 'Medium', 'Hard', 'Elite'] as const
