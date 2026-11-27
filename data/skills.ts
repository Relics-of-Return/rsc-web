export const DEFAULT_SKILLS = [
  'attack',
  'defense',
  'strength',
  'hits',
  'ranged',
  'prayer',
  'magic',
  'cooking',
  'woodcutting',
  'fletching',
  'fishing',
  'firemaking',
  'crafting',
  'smithing',
  'mining',
  'herblaw',
  'agility',
  'thieving',
  'construction',
  'farming',
  'runecraft',
  'bard',
]

export const HISCORE_SKILLS = ['overall', ...DEFAULT_SKILLS]

const SKILL_LABEL_OVERRIDES: Record<string, string> = {
  overall: 'Overall',
  hits: 'Hitpoints',
  herblaw: 'Herblaw',
}

export function skillLabel(skill: string): string {
  const override = SKILL_LABEL_OVERRIDES[skill]
  if (override) return override
  return skill.charAt(0).toUpperCase() + skill.slice(1)
}

const SKILL_ICON_NAMES: Record<string, string> = { hits: 'hitpoints' }

export function skillIconPath(skill: string): string | undefined {
  if (skill !== 'overall' && !DEFAULT_SKILLS.includes(skill)) return undefined
  return `/skills/relics-${SKILL_ICON_NAMES[skill] ?? skill}.png`
}


export function combatLevel(levels: Partial<Record<string, number>>): number {
  const level = (skill: string, base = 1) => levels[skill] ?? base
  const offence = (level('attack') + level('strength')) * 0.25
  const defence = (level('defense') + level('hits', 10)) * 0.25
  const magic = (level('prayer') + level('magic')) * 0.125
  const ranged = level('ranged') * 0.375

  return Math.floor(defence + magic + Math.max(offence, ranged))
}

export const MAX_LEVEL = 99

export function experienceForLevel(level: number): number {
  let points = 0

  for (let lvl = 1; lvl < level; lvl += 1) {
    points += Math.floor(lvl + 300 * 2 ** (lvl / 7))
  }

  return Math.floor(points / 4)
}
