const RES_PATH = '/res/avatar'

const AVATAR_WIDTH = 86
const AVATAR_HEIGHT = 115
const DEFAULTS = {
  angle: 1,
  headSprite: 1,
  bodySprite: 2,
  legsSprite: 3,
  handsSprite: 0,
  feetSprite: 0,
  hairColour: 2,
  topColour: 8,
  trouserColour: 14,
  skinColour: 0,
  wielding: [] as number[],
  scale: 1,
}

const LEGS_ANIMATION = 3

const SKIN_COLOURS = [0xecded0, 0xccb366, 0xb38c40, 0x997326, 0x906020]

const HAIR_COLOURS = [
  0xffc030, 0xffa040, 0x805030, 0x604020, 0x303030, 0xff6020, 0xff4000,
  0xffffff, 0x00ff00, 0x00ffff,
]

const TOP_COLOURS = [
  0xff0000, 0xff8000, 0xffe000, 0xa0e000, 0x00e000, 0x008000, 0x00a080,
  0x00b0ff, 0x0080ff, 0x0030f0, 0xe000e0, 0x303030, 0x604000, 0x805000,
  0xffffff,
]

const SLOT_NAMES: Record<number, string> = {
  0: 'head',
  1: 'body',
  2: 'legs',
  3: 'left',
  4: 'right',
  5: 'med',
  6: 'chain',
  7: 'skirt',
  8: 'neck',
  9: 'boots',
  11: 'cape',
}

const SPRITE_ORDER = {
  FRONT: [
    'cape', 'legs', 'skirt', 'body', 'neck', 'head', 'med', 'chain',
    'hands', 'left', 'right', 'boots',
  ],
  BACK: [
    'left', 'right', 'legs', 'skirt', 'body', 'neck', 'head', 'med',
    'chain', 'hands', 'cape', 'boots',
  ],
  COMBAT: [
    'cape', 'legs', 'skirt', 'body', 'neck', 'head', 'med', 'chain',
    'boots', 'hands', 'left', 'right',
  ],
}

const MAX_OVERLAY_MARKER = 5

const FEMALE_PLATEBODY_SPRITE = 486

const BACK_ANGLE = 8
const COMBAT_ANGLE = 15

interface Animation {
  sprite: number
  overlay: number
  gameId?: number
  skin?: boolean
}

interface Shift {
  x: number
  y: number
}

interface Wieldable {
  animation: number
  position: number
}

interface Definitions {
  animations: Animation[]
  byGameId: Map<number, Animation>
  shifts: Record<string, Shift>
  wieldable: Record<string, Wieldable>
}

interface Slot {
  animation: number
  colour?: number
  byGameId?: boolean
}

interface DrawnPart {
  image: CanvasImageSource
  shift: Shift
}

interface RGB {
  r: number
  g: number
  b: number
}

export interface PlayerAppearance {
  headSprite: number
  bodySprite: number
  legsSprite?: number
  handsSprite?: number
  feetSprite?: number
  hairColour: number
  topColour: number
  trouserColour: number
  skinColour: number
  wielding: number[]
}

interface PlayerOptions extends Partial<PlayerAppearance> {
  angle?: number
  scale?: number
}

type Character = typeof DEFAULTS

let definitions: Definitions | null = null
const spriteCache = new Map<number, Promise<HTMLImageElement | null>>()

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')

  canvas.width = width
  canvas.height = height

  return canvas
}

async function loadDefinitions(): Promise<Definitions> {
  if (definitions) {
    return definitions
  }

  const [animations, shifts, wieldable] = await Promise.all(
    ['animations', 'shifts', 'wieldable'].map(async (name) => {
      const res = await fetch(`${RES_PATH}/${name}.json`)

      if (!res.ok) {
        throw new Error(`unable to load ${name} definitions`)
      }

      return res.json()
    }),
  )

  const byGameId = new Map<number, Animation>()

  for (const animation of animations as Animation[]) {
    if (animation.gameId) {
      byGameId.set(animation.gameId, animation)
    }
  }

  definitions = { animations, byGameId, shifts, wieldable }

  return definitions
}

function fetchSprite(id: number): Promise<HTMLImageElement | null> {
  const cached = spriteCache.get(id)

  if (cached) {
    return cached
  }

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image()

    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = `${RES_PATH}/sprites/${id}.png`
  })

  spriteCache.set(id, promise)

  return promise
}

function splitColour(colour: number): RGB {
  return {
    r: (colour >> 16) & 0xff,
    g: (colour >> 8) & 0xff,
    b: colour & 0xff,
  }
}

function colourizeSprite(
  sprite: CanvasImageSource,
  width: number,
  height: number,
  overlay: number | null | undefined,
  skin: number | null | undefined,
): HTMLCanvasElement {
  const canvas = makeCanvas(width, height)
  const context = canvas.getContext('2d')!

  context.drawImage(sprite, 0, 0)

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
  const data = pixels.data

  const overlayRGB = overlay ? splitColour(overlay) : null
  const skinRGB = skin ? splitColour(skin) : null

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    if (skinRGB && r === 255 && g === b) {
      data[i] = (r * skinRGB.r) >> 8
      data[i + 1] = (g * skinRGB.g) >> 8
      data[i + 2] = (b * skinRGB.b) >> 8
    }

    if (overlayRGB && r === g && g === b) {
      data[i] = (r * overlayRGB.r) >> 8
      data[i + 1] = (g * overlayRGB.g) >> 8
      data[i + 2] = (b * overlayRGB.b) >> 8
    }
  }

  context.putImageData(pixels, 0, 0)

  return canvas
}

function getSlots(
  player: Character,
  wieldable: Record<string, Wieldable>,
): Record<string, Slot> {
  const slots: Record<string, Slot> = {}
  let wearingGloves = false

  for (const id of player.wielding) {
    const wield = wieldable[id]

    if (!wield || !wield.animation) {
      continue
    }

    if (wield.position === 10) {
      wearingGloves = true
    }

    const name = SLOT_NAMES[wield.position]

    if (name) {
      slots[name] = { animation: wield.animation }
    }
  }

  if (!slots.head) {
    slots.head = {
      animation: player.headSprite,
      colour: HAIR_COLOURS[player.hairColour],
      byGameId: true,
    }
  }

  if (!slots.body) {
    slots.body = {
      animation: player.bodySprite,
      colour: TOP_COLOURS[player.topColour],
      byGameId: true,
    }
  }

  if (!slots.legs) {
    slots.legs = {
      animation: player.legsSprite || LEGS_ANIMATION,
      colour: TOP_COLOURS[player.trouserColour],
      byGameId: true,
    }
  }

  if (!slots.hands && !wearingGloves && player.handsSprite > 0) {
    slots.hands = {
      animation: player.handsSprite,
      byGameId: true,
    }
  }

  if (!slots.boots && player.feetSprite > 0) {
    slots.boots = {
      animation: player.feetSprite,
      byGameId: true,
    }
  }

  return slots
}

async function drawSlot(
  slot: Slot,
  player: Character,
  { animations, byGameId, shifts }: Definitions,
): Promise<DrawnPart | null> {
  const animation = slot.byGameId
    ? byGameId.get(slot.animation) || animations[slot.animation - 1]
    : animations[slot.animation - 1]

  if (!animation) {
    return null
  }

  const spriteID = animation.sprite + player.angle
  const sprite = await fetchSprite(spriteID)

  if (!sprite) {
    return null
  }

  const skin = SKIN_COLOURS[player.skinColour]

  let image: CanvasImageSource = sprite

  if (slot.colour) {
    image = colourizeSprite(image, sprite.width, sprite.height, slot.colour, skin)
  } else if (animation.overlay > MAX_OVERLAY_MARKER) {
    image = colourizeSprite(image, sprite.width, sprite.height, animation.overlay, null)
  }

  if (!slot.colour && (animation.sprite === FEMALE_PLATEBODY_SPRITE || animation.skin)) {
    image = colourizeSprite(image, sprite.width, sprite.height, null, skin)
  }

  return { image, shift: shifts[spriteID] || { x: 0, y: 0 } }
}

function centreContent(composite: HTMLCanvasElement): HTMLCanvasElement {
  const context = composite.getContext('2d')!

  const { data } = context.getImageData(0, 0, composite.width, composite.height)

  let minX = composite.width
  let minY = composite.height
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < composite.height; y++) {
    for (let x = 0; x < composite.width; x++) {
      if (data[(y * composite.width + x) * 4 + 3] === 0) {
        continue
      }

      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }
  }

  if (maxX < 0) {
    return composite
  }

  const width = maxX - minX + 1
  const height = maxY - minY + 1

  const centred = makeCanvas(AVATAR_WIDTH, AVATAR_HEIGHT)
  const centredContext = centred.getContext('2d')!

  centredContext.drawImage(
    composite,
    minX,
    minY,
    width,
    height,
    Math.round((AVATAR_WIDTH - width) / 2),
    Math.round((AVATAR_HEIGHT - height) / 2),
    width,
    height,
  )

  return centred
}

async function player(options: PlayerOptions): Promise<HTMLCanvasElement> {
  const loaded = await loadDefinitions()

  const character: Character = { ...DEFAULTS, ...options }

  character.wielding = Array.isArray(character.wielding)
    ? character.wielding
    : []

  const slots = getSlots(character, loaded.wieldable)
  const drawn: Record<string, DrawnPart | null> = {}

  await Promise.all(
    Object.keys(slots).map(async (name) => {
      drawn[name] = await drawSlot(slots[name], character, loaded)
    }),
  )

  let order: string[]

  if (character.angle < COMBAT_ANGLE) {
    order =
      character.angle >= BACK_ANGLE
        ? SPRITE_ORDER.BACK
        : SPRITE_ORDER.FRONT
  } else {
    order = SPRITE_ORDER.COMBAT
  }

  const composite = makeCanvas(AVATAR_WIDTH, AVATAR_HEIGHT)
  const context = composite.getContext('2d')!

  for (const name of order) {
    const part = drawn[name]

    if (part) {
      context.drawImage(part.image, part.shift.x, part.shift.y)
    }
  }

  const centred = centreContent(composite)
  const scale = Math.max(1, Math.floor(character.scale) || 1)

  if (scale === 1) {
    return centred
  }

  const scaled = makeCanvas(AVATAR_WIDTH * scale, AVATAR_HEIGHT * scale)
  const scaledContext = scaled.getContext('2d')!

  scaledContext.imageSmoothingEnabled = false
  scaledContext.drawImage(centred, 0, 0, scaled.width, scaled.height)

  return scaled
}

export const RSCAvatar = { player, WIDTH: AVATAR_WIDTH, HEIGHT: AVATAR_HEIGHT }
