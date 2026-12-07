import 'server-only'

import fs from 'node:fs'
import path from 'node:path'

import itemsJson from '@2003scape/rsc-data/config/items.json'

import type { CollectionLogCatalogCategory } from '@/lib/types'

export interface ProfileItemMeta {
  id: number
  name: string
  description: string
  hasIcon: boolean
}

interface RawItemDef {
  name?: string
  description?: string
}

const ITEMS_DIR = path.join(process.cwd(), 'public', 'items')
const itemDefs = itemsJson as RawItemDef[]

const iconExistsCache = new Map<number, boolean>()

function hasPublicItemIcon(id: number): boolean {
  const cached = iconExistsCache.get(id)
  if (cached !== undefined) return cached

  const exists = fs.existsSync(path.join(ITEMS_DIR, `${id}.png`))
  iconExistsCache.set(id, exists)
  return exists
}

/**
 * Resolves display names, descriptions, and whether `/items/{id}.png` exists
 * for all items in the given catalog (filtering out empty sources only for icon lookup).
 */
export function resolveCollectionItemMeta(
  catalog: CollectionLogCatalogCategory[],
  extraItemIds: number[] = [],
): Record<number, ProfileItemMeta> {
  const meta: Record<number, ProfileItemMeta> = {}
  const ids = new Set<number>(extraItemIds)

  for (const category of catalog) {
    for (const source of category.sources) {
      for (const id of source.items) {
        if (Number.isInteger(id) && id > 0) ids.add(id)
      }
      for (const slot of source.slots ?? []) {
        if (Number.isInteger(slot.id) && slot.id > 0) {
          meta[slot.id] = {
            id: slot.id,
            name: slot.name,
            description: `TCG Card Rarity: ${slot.name}`,
            hasIcon: hasPublicItemIcon(slot.id),
          }
        }
      }
    }
  }

  for (const id of ids) {
    if (meta[id]) continue
    const def = itemDefs[id]
    meta[id] = {
      id,
      name: def?.name ?? `Item #${id}`,
      description: def?.description ?? '',
      hasIcon: hasPublicItemIcon(id),
    }
  }

  return meta
}
