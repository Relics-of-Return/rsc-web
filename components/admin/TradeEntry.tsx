import { StaffPlayer } from '@/components/admin/StaffPlayer'
import { TradePlace } from '@/components/admin/TradePlace'
import type { PlayerTrade, PlayerTradeSide } from '@/lib/types'
import { cn, formatNumber, formatUnixDateTime } from '@/lib/utils'

/** One entry of the trade log, as a list item. */
export function TradeEntry({ trade, world }: { trade: PlayerTrade; world: number }) {
  return (
    <li className="border-b border-stone-700/60 px-5 py-4 last:border-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
        <time dateTime={new Date(trade.date * 1000).toISOString()} className="text-text-primary">
          {formatUnixDateTime(trade.date)}
        </time>
        {trade.kind === 'duel' && <Tag>Duel stake</Tag>}
        {trade.oneSided && <Tag alert>One-sided</Tag>}
        {trade.sameNetwork && <Tag alert>Same connection</Tag>}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {trade.sides.map((side) => (
          <Side key={side.username} side={side} world={world} />
        ))}
      </div>

      <TradePlace x={trade.x} y={trade.y} />
    </li>
  )
}

function Side({ side, world }: { side: PlayerTradeSide; world: number }) {
  return (
    <div className="rounded-md border border-stone-700 bg-stone-900/50 p-3">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="text-text-secondary">
          <StaffPlayer username={side.username} world={world} /> gave
        </span>
        <span className="text-xs text-text-secondary">{formatNumber(side.value)} gp</span>
      </p>

      {side.connection !== '' && (
        <p className="mt-0.5 font-mono text-xs text-text-secondary">
          {side.connection ?? 'Connection hidden'}
        </p>
      )}

      {side.gave.length === 0 ? (
        <p className="mt-2 text-sm text-text-secondary">Nothing</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {side.gave.map((item) => (
            <li key={item.id} className="flex items-center gap-2 text-sm text-text-primary">
              <span className="flex h-6 w-8 shrink-0 items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- a small pixel sprite: nothing for the image optimiser to do */}
                <img
                  src={`/items/${item.id}.png`}
                  alt=""
                  loading="lazy"
                  className="max-h-6 max-w-8 [image-rendering:pixelated]"
                />
              </span>
              {item.amount > 1 && (
                <span className="text-gold-400">{formatNumber(item.amount)} ×</span>
              )}
              {item.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Tag({ alert = false, children }: { alert?: boolean; children: string }) {
  return (
    <span
      className={cn(
        'rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide',
        alert ? 'bg-rune-red/20 text-ember' : 'bg-stone-700/70 text-text-secondary',
      )}
    >
      {children}
    </span>
  )
}
