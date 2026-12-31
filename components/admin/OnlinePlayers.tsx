'use client'

import { useState } from 'react'
import useSWR from 'swr'

import { StaffPlayer } from '@/components/admin/StaffPlayer'
import { WorldPicker } from '@/components/admin/WorldPicker'
import { Input } from '@/components/ui/Input'
import { usePlayerPositions } from '@/hooks/usePlayerPositions'
import { getWorlds } from '@/lib/api'

/** The in-game staff panel's player list, for every world at once. */
export function OnlinePlayers() {
  const { data } = useSWR('/api/worlds', getWorlds)
  const [world, setWorld] = useState(1)

  return (
    <section className="rounded-lg border border-stone-700 bg-stone-800/60">
      <header className="flex flex-col gap-4 border-b border-stone-700 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-adventure text-lg uppercase tracking-wide text-gold-400">
            Online Now
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Commands only reach players on the world you are logged in to.
          </p>
        </div>

        <WorldPicker worlds={data?.worlds ?? []} world={world} onPick={setWorld} />
      </header>

      {/* keyed so one world's players are never shown under another's name */}
      <Roster key={world} world={world} />
    </section>
  )
}

function Roster({ world }: { world: number }) {
  const { players, updatedAt, error } = usePlayerPositions([], world)
  const [search, setSearch] = useState('')

  const query = search.trim().toLowerCase()
  const shown = players
    .filter((player) => player.username.toLowerCase().includes(query))
    .sort((a, b) => a.username.localeCompare(b.username))

  return (
    <>
      <div className="flex flex-wrap items-center gap-4 border-b border-stone-700 px-5 py-4">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search player"
          maxLength={12}
          aria-label="Search online players"
          className="max-w-xs"
        />
        {updatedAt && (
          <p className="text-xs text-text-secondary">
            {shown.length} of {players.length} shown
          </p>
        )}
      </div>

      {error && (
        <p className="border-b border-stone-700 bg-rune-red/10 px-5 py-3 text-sm text-parchment">
          Unable to load this world&apos;s players.
        </p>
      )}

      {shown.length > 0 ? (
        <div className="max-h-96 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-700 text-xs uppercase tracking-wide text-text-muted">
                <th scope="col" className="px-5 py-3 font-medium">
                  Player
                </th>
                <th scope="col" className="px-5 py-3 text-right font-medium">
                  Tile
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((player) => (
                <tr key={player.username} className="border-b border-stone-800 last:border-0">
                  <td className="px-5 py-2.5">
                    <StaffPlayer username={player.username} rank={player.rank} world={world} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-2.5 text-right font-mono text-xs text-text-secondary">
                    {player.x}, {player.y}
                    {player.plane > 0 && ` · floor ${player.plane}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !error && (
          <p className="px-5 py-10 text-center text-sm text-text-secondary">
            {!updatedAt ? 'Loading…' : query ? 'No matching players.' : 'No players online.'}
          </p>
        )
      )}
    </>
  )
}
