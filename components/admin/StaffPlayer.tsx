'use client'

import { createContext, useContext } from 'react'

import { PlayerName } from '@/components/players/PlayerName'

export interface HistoryTarget {
  username: string
  world: number
}

/** Opens the history window; StaffOnly provides it to both staff pages. */
export const OpenHistory = createContext<(target: HistoryTarget) => void>(() => {})

interface StaffPlayerProps {
  username: string
  rank?: number | null
  /** The world their history opens on; 0 is the website, which is World 1's. */
  world?: number
}

/** A player's name on a staff page: a click opens their history. */
export function StaffPlayer({ username, rank, world }: StaffPlayerProps) {
  const open = useContext(OpenHistory)

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      title="Show this player's history"
      onClick={() => open({ username, world: world || 1 })}
      className="text-gold-400 transition-colors hover:text-gold-500"
    >
      <PlayerName username={username} rank={rank} />
    </button>
  )
}
