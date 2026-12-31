import Link from 'next/link'

import { worldQuery } from '@/lib/tradepost'
import { cn } from '@/lib/utils'

interface ClanNavProps {
  active: 'directory' | 'hiscores'
  world: number
}

export function ClanNav({ active, world }: ClanNavProps) {
  const qs = worldQuery(world)
  const tabs: { id: ClanNavProps['active']; label: string; href: string }[] = [
    { id: 'directory', label: 'Clan Directory', href: `/clans${qs}` },
    { id: 'hiscores', label: 'Clan Hiscores', href: `/clans/hiscores${qs}` },
  ]

  return (
    <nav
      className="mt-8 grid grid-cols-2 overflow-hidden rounded-lg border border-stone-700 bg-stone-900/60 max-w-md mx-auto"
      aria-label="Clans"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === active ? 'page' : undefined}
          className={cn(
            'inline-flex items-center justify-center px-4 py-2.5 text-center font-adventure text-sm sm:text-base uppercase tracking-wide transition-colors',
            tab.id === active
              ? 'bg-stone-800 text-gold-400'
              : 'text-text-secondary hover:bg-stone-800/50 hover:text-gold-400',
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
