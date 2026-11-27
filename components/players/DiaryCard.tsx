import { DIARY_AREAS, DIARY_TIERS, helmFor } from '@/data/ironman'
import type { DiarySummary } from '@/lib/types'
import { cn } from '@/lib/utils'

import { IronBadge } from './IronBadge'

interface DiaryCardProps {
  diaries: DiarySummary | null | undefined
  accountMode: number | null | undefined
}

export function DiaryCard({ diaries, accountMode }: DiaryCardProps) {
  const complete = diaries?.complete ?? {}
  const claimed = diaries?.claimed ?? {}
  const temper = diaries?.temper ?? 0
  const helm = helmFor(accountMode, temper)
  const allEliteClaimed = DIARY_AREAS.every((area) => Number(claimed[area.id] ?? 0) >= 4)

  return (
    <section className="rounded-lg border border-stone-700 bg-stone-800/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-adventure text-lg uppercase tracking-wide text-gold-400">
          Achievement Diaries
        </h2>
        {(diaries?.capeClaimed || allEliteClaimed) && (
          <span className="rounded border border-gold-500/50 bg-gold-500/15 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-gold-300">
            Master Diary Cape
          </span>
        )}
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {DIARY_AREAS.map((area) => {
          const done = Number(complete[area.id] ?? 0)
          const got = Number(claimed[area.id] ?? 0)

          return (
            <li key={area.id} className="rounded border border-stone-700/70 bg-stone-900/40 p-2.5">
              <div className="flex items-center justify-between gap-2 text-sm text-text-primary">
                <span>{area.name}</span>
                {!area.temper && (
                  <span className="text-[10px] uppercase tracking-wide text-text-muted">
                    Expansion
                  </span>
                )}
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1">
                {DIARY_TIERS.map((tier, index) => (
                  <span
                    key={tier}
                    title={
                      index < got ? `${tier}: claimed` : index < done ? `${tier}: complete` : `${tier}: not done`
                    }
                    className={cn(
                      'rounded px-1 py-0.5 text-center text-[10px] font-medium uppercase tracking-wide border',
                      index < got
                        ? 'border-moss/60 bg-moss/20 text-text-primary'
                        : index < done
                          ? 'border-gold-500/60 bg-gold-500/10 text-gold-400'
                          : 'border-stone-700 text-text-muted',
                    )}
                  >
                    {tier}
                  </span>
                ))}
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 text-xs text-text-muted">
        Starter regions (Lumbridge, Varrock, Falador, Karamja) temper Ironman helms; all six regions unlock the Achievement Diary Cape.
      </p>

      {helm && (
        <p className="mt-3 flex items-center gap-2 text-sm text-text-secondary">
          <IronBadge accountMode={accountMode} temper={temper} className="w-[20px] h-[26px]" />
          <span>
            Ironman, <span className="text-text-primary">{helm.metal}</span> helm
            {temper < 4 ? ' — starter diary tiers temper it further.' : ' — fully tempered.'}
          </span>
        </p>
      )}
    </section>
  )
}
