'use client'

import { useState } from 'react'
import useSWR from 'swr'

import {
  gameToMap,
  isOnMap,
  MAP_IMAGE_HEIGHT,
  MAP_IMAGE_WIDTH,
  planeLabel,
  TILE_SIZE,
} from '@/lib/world-map'

interface MapLabel {
  text: string
  x: number
  y: number
  size: number
}

const LABELS_URL = '/world-map/labels.json'

/** From this text size up a label names a region, not a place. */
const REGION_SIZE = 13

/** How far from a place still counts as near it, in tiles. */
const NEAR = 48

const WIDTH = 288
const HEIGHT = 192
const ZOOM = 2

async function getLabels(): Promise<MapLabel[]> {
  const res = await fetch(LABELS_URL)
  if (!res.ok) throw new Error(`${LABELS_URL}: ${res.status}`)
  return res.json()
}

/** Where something happened: the nearest named place, the tile, and a map of it. */
export function TradePlace({ x, y }: { x: number; y: number }) {
  const { data: labels = [] } = useSWR(LABELS_URL, getLabels, { revalidateOnFocus: false })
  const [open, setOpen] = useState(false)

  const point = gameToMap(x, y)
  const onMap = isOnMap(point)

  let place = ''
  let nearest = NEAR * TILE_SIZE

  // the names are the surface's, which the floors above it share
  for (const label of point.plane < 3 ? labels : []) {
    const distance = Math.hypot(label.x - point.x, label.y - point.y)

    if (label.size < REGION_SIZE && distance < nearest) {
      nearest = distance
      place = label.text.replace(/\n/g, ' ')
    }
  }

  return (
    <div className="mt-3 text-xs text-text-secondary">
      <p>
        {place && <span className="text-text-primary">Near {place} · </span>}
        <span className="font-mono">
          {x}, {y}
        </span>
        {point.plane > 0 && ` · ${planeLabel(point.plane)}`}
        {onMap && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="ml-3 text-gold-400 transition-colors hover:text-gold-500"
          >
            {open ? 'Hide map' : 'Show map'}
          </button>
        )}
      </p>

      {open && (
        <div
          role="img"
          aria-label={`Map around ${x}, ${y}`}
          className="relative mt-2 max-w-full overflow-hidden rounded border border-stone-700 bg-black [image-rendering:pixelated]"
          style={{
            width: WIDTH,
            height: HEIGHT,
            backgroundImage: `url(/world-map/plane-${point.plane}.png)`,
            backgroundSize: `${MAP_IMAGE_WIDTH * ZOOM}px ${MAP_IMAGE_HEIGHT * ZOOM}px`,
            backgroundPosition: `${WIDTH / 2 - point.x * ZOOM}px ${HEIGHT / 2 - point.y * ZOOM}px`,
          }}
        >
          <span
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-red-600"
            style={{ left: WIDTH / 2, top: HEIGHT / 2 }}
          />
        </div>
      )}
    </div>
  )
}
