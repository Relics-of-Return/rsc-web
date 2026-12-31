import Image from 'next/image'
import Link from 'next/link'

import { clanHref, clanMotifColour, clanRankIconSrc } from '@/lib/clans'
import type { PlayerClanBadge } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ClanRankIconProps {
  iconSlug?: string | null
  iconId?: number | null
  rankTitle?: string | null
  className?: string
}

export function ClanRankIcon({ iconSlug, iconId, rankTitle, className }: ClanRankIconProps) {
  const label = rankTitle || 'Clan member'

  return (
    <span
      className={cn('relative inline-block shrink-0 align-[-0.1em] w-[13px] h-[13px]', className)}
      title={label}
    >
      <Image
        src={clanRankIconSrc(iconSlug, iconId)}
        alt={`${label} icon`}
        fill
        unoptimized
        className="object-contain [image-rendering:pixelated]"
        sizes="13px"
      />
    </span>
  )
}

interface ClanBadgePillProps {
  clan: PlayerClanBadge | null | undefined
  world?: number
  compact?: boolean
  className?: string
}

export function ClanBadgePill({ clan, world, compact = false, className }: ClanBadgePillProps) {
  if (!clan) return null

  const motif = clanMotifColour(clan.motifColour)

  return (
    <Link
      href={clanHref(clan.name, world)}
      title={`${clan.name} — ${clan.rankTitle}`}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-stone-700/90 bg-stone-900/90 text-text-primary transition-colors hover:border-gold-500/60 hover:text-gold-400',
        compact ? 'px-2.5 py-0.5 text-xs font-medium' : 'px-3 py-1 text-xs font-semibold',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-block h-2 w-2 rounded-full border border-black/40 shrink-0"
        style={{ backgroundColor: motif.hex }}
      />
      <ClanRankIcon
        iconSlug={clan.iconSlug}
        iconId={clan.iconId}
        rankTitle={clan.rankTitle}
        className={compact ? 'w-[13px] h-[13px]' : 'w-[15px] h-[15px]'}
      />
      <span className="truncate max-w-[140px]">{clan.name}</span>
    </Link>
  )
}
