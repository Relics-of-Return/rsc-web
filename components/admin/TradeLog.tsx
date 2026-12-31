'use client'

import { useState } from 'react'
import useSWR from 'swr'

import { TradeEntry } from '@/components/admin/TradeEntry'
import { WorldPicker } from '@/components/admin/WorldPicker'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { getPlayerTrades, type TradeSearch } from '@/lib/api'

const REFRESH_INTERVAL = 30000

const SHOW = [
  { id: '', label: 'Trades and duel stakes' },
  { id: 'oneSided', label: 'One-sided trades' },
  { id: 'sameNetwork', label: 'Same connection' },
  { id: 'duel', label: 'Duel stakes' },
]

/** A date and time field as unix seconds, in the reader's own time zone. */
function toUnix(value: string): number | undefined {
  const ms = new Date(value).getTime()
  return Number.isNaN(ms) ? undefined : Math.floor(ms / 1000)
}

/**
 * What players gave each other on one world: finished trades, and stakes lost
 * in duels. For every staff rank, which rsc-www checks on each request.
 */
export function TradeLog() {
  const [search, setSearch] = useState<TradeSearch>({ world: 1 })
  const { data, error } = useSWR(['/api/admin/trades', search], () => getPlayerTrades(search), {
    refreshInterval: REFRESH_INTERVAL,
  })

  // the picker keeps its worlds while another world loads
  const { data: worlds } = useSWR(data ? null : ['/api/admin/trades', { world: 1 }], () =>
    getPlayerTrades({ world: 1 }),
  )

  const page = search.page ?? 0

  const onSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = new FormData(event.currentTarget)
    const text = (key: string) => String(form.get(key) ?? '').trim()
    const to = toUnix(text('to'))

    setSearch({
      world: search.world,
      player: text('player'),
      partner: text('partner'),
      item: text('item'),
      show: text('show'),
      from: toUnix(text('from')),
      // the whole of the last minute
      to: to && to + 59,
    })
  }

  return (
    <section className="rounded-lg border border-stone-700 bg-stone-800/60">
      <header className="flex flex-col gap-4 border-b border-stone-700 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-adventure text-lg uppercase tracking-wide text-gold-400">
            Player Trades
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Every finished trade and every stake lost in a duel, newest first. Values are shop
            prices. Items dropped for someone are not recorded.
          </p>
        </div>

        <WorldPicker
          worlds={(data ?? worlds)?.worlds ?? []}
          world={search.world}
          onPick={(world) => setSearch({ ...search, world, page: 0 })}
        />
      </header>

      <form
        onSubmit={onSearch}
        onReset={() => setSearch({ world: search.world })}
        className="grid gap-3 border-b border-stone-700 px-5 py-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <Input name="player" placeholder="Player" maxLength={12} aria-label="Player" />
        <Input name="partner" placeholder="Traded with" maxLength={12} aria-label="Traded with" />
        <Input name="item" placeholder="Item" maxLength={40} aria-label="Item" />
        <select
          name="show"
          aria-label="Show"
          className="w-full rounded-md border border-stone-700 bg-stone-900 px-3.5 py-2.5 text-sm text-text-primary transition-colors focus:border-gold-500/60 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
        >
          {SHOW.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        {['From', 'To'].map((label) => (
          <label key={label} className="flex items-center gap-3 text-sm text-text-secondary">
            {label}
            <Input name={label.toLowerCase()} type="datetime-local" />
          </label>
        ))}

        <div className="flex gap-3 sm:col-span-2 lg:col-span-3">
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
          <Button type="reset" variant="ghost" size="sm">
            Clear
          </Button>
        </div>
      </form>

      {(error || data?.trades === null) && (
        <p className="border-b border-stone-700 bg-rune-red/10 px-5 py-3 text-sm text-parchment">
          Unable to load this world&apos;s trades. Its data server may be offline or not updated
          yet.
        </p>
      )}

      {!data ? (
        !error && (
          <div className="space-y-3 px-5 py-5" aria-busy="true">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )
      ) : data.trades?.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-text-secondary">No trades found.</p>
      ) : (
        <ol>
          {data.trades?.map((trade) => (
            <TradeEntry key={trade.id} trade={trade} world={search.world} />
          ))}
        </ol>
      )}

      {(page > 0 || data?.more) && (
        <nav
          className="flex items-center justify-center gap-4 border-t border-stone-700 px-5 py-4 text-sm"
          aria-label="Trade pagination"
        >
          <Button
            variant="ghost"
            size="sm"
            disabled={page === 0}
            onClick={() => setSearch({ ...search, page: page - 1 })}
          >
            &laquo; Newer
          </Button>
          <span className="text-text-muted">Page {page + 1}</span>
          <Button
            variant="ghost"
            size="sm"
            disabled={!data?.more}
            onClick={() => setSearch({ ...search, page: page + 1 })}
          >
            Older &raquo;
          </Button>
        </nav>
      )}
    </section>
  )
}
