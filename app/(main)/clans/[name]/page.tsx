import Link from 'next/link'

import { ClanRankIcon } from '@/components/clans/ClanBadgePill'
import { IronBadge } from '@/components/players/IronBadge'
import { StatTile } from '@/components/tradepost/StatTile'
import { WorldSwitch } from '@/components/tradepost/WorldSwitch'
import { Container } from '@/components/ui/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { clanHref, clanMotifColour, type ClanDetailData } from '@/lib/clans'
import { clanProblemMessage, clanProblemOf, getClanWorlds, type ClanProblem } from '@/lib/clans-server'
import { parseWorld, worldQuery } from '@/lib/tradepost'
import {
  cn,
  formatNumber,
  formatShortDate,
  formatUnixDateTime,
  formatUsername,
} from '@/lib/utils'
import { fetchWwwJson, pageHiscoreHeaders } from '@/lib/www'

interface ClanDetailPageProps {
  params: Promise<{ name: string }>
  searchParams: Promise<{ world?: string }>
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export async function generateMetadata({ params }: ClanDetailPageProps) {
  const { name } = await params
  return {
    title: `${safeDecode(name)} - Clan`,
  }
}

export default async function ClanDetailPage({ params, searchParams }: ClanDetailPageProps) {
  const { name: rawName } = await params
  const { world: rawWorld } = await searchParams

  const clanName = safeDecode(rawName).trim()
  const world = parseWorld(rawWorld)
  const visitor = await pageHiscoreHeaders()
  const worldsPromise = getClanWorlds(visitor)

  let detail: ClanDetailData | null = null
  let problem: ClanProblem | null = null

  try {
    const query = new URLSearchParams({
      world: String(world),
      name: clanName,
    })
    detail = await fetchWwwJson<ClanDetailData>(`/api/clans/detail?${query}`, { headers: visitor })
  } catch (error) {
    problem = clanProblemOf(error)
  }

  const worlds = await worldsPromise
  const backHref = `/clans${worldQuery(world)}`
  const worldSwitch = (
    <WorldSwitch
      worlds={worlds}
      world={world}
      path={`/clans/${encodeURIComponent(clanName)}`}
      hrefFor={(id) => clanHref(clanName, id)}
    />
  )

  if (problem || !detail?.clan) {
    return (
      <Container className="py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={backHref}
            className="text-sm text-text-secondary hover:text-gold-400 transition-colors"
          >
            &laquo; Back to clans
          </Link>
          {worldSwitch}
        </div>

        <SectionTitle eyebrow="Clan Profile" title={clanName || 'Clan'} align="left" />

        <p className="mt-10 text-center text-text-secondary">
          {problem ? clanProblemMessage(problem, 'clan') : 'No clan with that name was found.'}
        </p>
      </Container>
    )
  }

  const clan = detail.clan
  const motif = clanMotifColour(clan.motif?.colour)
  const playerWorldQuery = world !== 1 ? `&world=${world}` : ''
  const sortedMembers = [...clan.members].sort((a, b) => {
    if (a.rank !== b.rank) return b.rank - a.rank
    return a.username.localeCompare(b.username)
  })

  return (
    <Container className="py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href={backHref}
          className="text-sm text-text-secondary hover:text-gold-400 transition-colors"
        >
          &laquo; Back to clans
        </Link>
        {worldSwitch}
      </div>

      <section className="rounded-lg border border-stone-700 bg-stone-900/75 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-block h-5 w-5 rounded border border-black/50 shrink-0"
                style={{ backgroundColor: motif.hex }}
                title={`Motif colour: ${motif.name}`}
              />
              <h1 className="font-adventure text-3xl sm:text-4xl font-bold text-gold-400 tracking-wide">
                {clan.name}
              </h1>
            </div>
            <p className="mt-2 text-sm text-text-secondary">
              Founded {formatShortDate(clan.createdDate) || '—'} · Owner:{' '}
              {clan.ownerName ? (
                <Link
                  href={`/hiscores?username=${encodeURIComponent(clan.ownerName)}${playerWorldQuery}`}
                  className="text-text-primary hover:text-gold-400 font-medium"
                >
                  {formatUsername(clan.ownerName)}
                </Link>
              ) : (
                'None'
              )}
              {clan.homeWorld ? ` · Home World ${clan.homeWorld}` : ''}
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5">
            <span
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide',
                clan.recruiting
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-stone-700 bg-stone-800/80 text-text-muted',
              )}
            >
              {clan.recruiting ? 'Recruiting' : 'Closed Recruitment'}
            </span>
            {clan.minCombat > 0 || clan.minTotal > 0 ? (
              <span className="text-xs text-text-muted">
                Min Combat {clan.minCombat} · Min Total {clan.minTotal}
              </span>
            ) : null}
          </div>
        </div>

        {clan.interests.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {clan.interests.map((tag) => (
              <span
                key={tag}
                className={cn(
                  'rounded border px-2.5 py-0.5 text-xs font-medium',
                  motif.borderClass,
                  motif.bgClass,
                  motif.textClass,
                )}
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        {clan.motd ? (
          <blockquote className="mt-5 rounded-md border border-stone-800 bg-stone-950/60 px-4 py-3 text-sm text-text-secondary italic">
            “{clan.motd}”
          </blockquote>
        ) : null}
      </section>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatTile label="Clan Level" value={formatNumber(clan.level)} />
        <StatTile label="Members" value={formatNumber(clan.members.length)} detail="max 500" />
        <StatTile label="Total XP" value={formatNumber(clan.xp)} />
        <StatTile label="Weekly XP" value={formatNumber(clan.weeklyXp)} />
        <StatTile label="Renown" value={formatNumber(clan.renown)} />
      </div>

      {clan.activePerks.length > 0 || clan.events.length > 0 ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-stone-700 bg-stone-900/60 p-5">
            <h2 className="font-adventure text-lg uppercase tracking-wide text-gold-400">
              Active Clan Perks
            </h2>
            {clan.activePerks.length === 0 ? (
              <p className="mt-3 text-sm text-text-muted">No clan perks are currently active.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {clan.activePerks.map((perk) => (
                  <li
                    key={perk.id}
                    className="rounded-md border border-stone-800 bg-stone-950/50 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-gold-300">{perk.name}</span>
                      <span className="text-xs text-text-muted">
                        Until {formatUnixDateTime(perk.expiresAt, "UTC")} UTC
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">{perk.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-stone-700 bg-stone-900/60 p-5">
            <h2 className="font-adventure text-lg uppercase tracking-wide text-gold-400">
              Upcoming Events
            </h2>
            {clan.events.length === 0 ? (
              <p className="mt-3 text-sm text-text-muted">No events scheduled.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {clan.events.map((ev) => (
                  <li
                    key={ev.id}
                    className="rounded-md border border-stone-800 bg-stone-950/50 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-text-primary">{ev.title}</span>
                      <span className="text-xs text-gold-400">
                        {formatUnixDateTime(ev.startsDate, "UTC")} UTC
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}

      <section className="mt-10">
        <h2 className="font-adventure text-xl uppercase tracking-wide text-gold-400">
          Member Roster ({formatNumber(sortedMembers.length)})
        </h2>

        <div className="mt-4 overflow-x-auto rounded-lg border border-stone-700">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-700 bg-stone-800/80">
                <th className="px-4 py-3 text-left font-adventure uppercase tracking-wide text-gold-400">
                  Member
                </th>
                <th className="px-4 py-3 text-left font-adventure uppercase tracking-wide text-gold-400">
                  Rank
                </th>
                <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                  Combat
                </th>
                <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                  Total
                </th>
                <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                  Status
                </th>
                <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedMembers.map((member) => (
                <tr
                  key={member.username}
                  className="border-b border-stone-800 last:border-0 hover:bg-stone-800/50 transition-colors"
                >
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5">
                      <IronBadge
                        accountMode={member.accountMode}
                        className="w-[10px] h-[13px]"
                      />
                      <Link
                        href={`/hiscores?username=${encodeURIComponent(member.username)}${playerWorldQuery}`}
                        className="font-medium text-text-primary hover:text-gold-400 transition-colors"
                      >
                        {formatUsername(member.username)}
                      </Link>
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-text-secondary">
                      <ClanRankIcon
                        iconSlug={member.iconSlug}
                        iconId={member.iconId}
                        rankTitle={member.rankTitle}
                        className="w-[15px] h-[15px]"
                      />
                      {member.rankTitle}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right text-text-secondary">
                    {formatNumber(member.combatLevel)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-text-primary">
                    {formatNumber(member.totalLevel)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {member.world > 0 ? (
                      <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                        World {member.world}
                      </span>
                    ) : (
                      <span className="text-xs text-text-muted">Offline</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right text-xs text-text-muted">
                    {formatShortDate(member.joinedDate) || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Container>
  )
}
