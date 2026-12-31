import Link from 'next/link'

import { ClanNav } from '@/components/clans/ClanNav'
import { Pagination } from '@/components/shared/Pagination'
import { WorldSwitch } from '@/components/tradepost/WorldSwitch'
import { Container } from '@/components/ui/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { clanHref, clanMotifColour, type ClanHiscoresData } from '@/lib/clans'
import { clanProblemMessage, clanProblemOf, getClanWorlds, type ClanProblem } from '@/lib/clans-server'
import { parseWorld } from '@/lib/tradepost'
import { formatNumber, formatShortDate } from '@/lib/utils'
import { fetchWwwJson, pageHiscoreHeaders } from '@/lib/www'

interface ClanHiscoresPageProps {
  searchParams: Promise<{ world?: string; page?: string }>
}

export const metadata = {
  title: 'Clan Hiscores',
  description: 'Weekly and all-time Clan experience rankings in Relics of Return.',
}

export default async function ClanHiscoresPage({ searchParams }: ClanHiscoresPageProps) {
  const { world: rawWorld, page: rawPage } = await searchParams
  const world = parseWorld(rawWorld)
  const page = Math.max(0, Number.parseInt(rawPage ?? '0', 10) || 0)

  const visitor = await pageHiscoreHeaders()
  const worldsPromise = getClanWorlds(visitor)

  let data: ClanHiscoresData | null = null
  let problem: ClanProblem | null = null

  try {
    const query = new URLSearchParams({
      world: String(world),
      page: String(page),
    })
    data = await fetchWwwJson<ClanHiscoresData>(`/api/clans/hiscores?${query}`, { headers: visitor })
  } catch (error) {
    problem = clanProblemOf(error)
  }

  const worlds = await worldsPromise
  const worldName = worlds.length > 1 ? worlds.find((w) => w.id === world)?.name : undefined

  const buildHref = (opts: { world?: number; page?: number }) => {
    const sp = new URLSearchParams()
    const w = opts.world ?? world
    const p = opts.page ?? page
    if (w !== 1) sp.set('world', String(w))
    if (p > 0) sp.set('page', String(p))
    const qs = sp.toString()
    return qs ? `/clans/hiscores?${qs}` : '/clans/hiscores'
  }

  const clans = data?.clans ?? []
  const totalPages = data?.pages ?? 0

  return (
    <Container className="py-16">
      <SectionTitle
        eyebrow={worldName ?? 'Leaderboard'}
        title="Clan Hiscores"
        description={
          data?.weekStart
            ? `Ranked by weekly Clan XP gained since ${formatShortDate(data.weekStart)}, with total Clan XP as tiebreaker.`
            : 'Clans ranked by weekly XP gained and total Clan experience.'
        }
      />

      <div className="mt-8 flex justify-center">
        <WorldSwitch
          worlds={worlds}
          world={world}
          path="/clans/hiscores"
          hrefFor={(id) => buildHref({ world: id, page: 0 })}
        />
      </div>

      <ClanNav active="hiscores" world={world} />

      {problem ? (
        <p className="mt-12 text-center text-text-secondary">
          {clanProblemMessage(problem, 'the clan hiscores')}
        </p>
      ) : clans.length === 0 ? (
        <p className="mt-12 text-center text-text-secondary">
          No clans have recorded experience on this world yet.
        </p>
      ) : (
        <>
          <div className="mt-8 overflow-x-auto rounded-lg border border-stone-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-700 bg-stone-800/80">
                  <th className="px-4 py-3 text-left font-adventure uppercase tracking-wide text-gold-400">
                    Rank
                  </th>
                  <th className="px-4 py-3 text-left font-adventure uppercase tracking-wide text-gold-400">
                    Clan
                  </th>
                  <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                    Level
                  </th>
                  <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                    Members
                  </th>
                  <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                    Weekly XP
                  </th>
                  <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                    Total XP
                  </th>
                </tr>
              </thead>
              <tbody>
                {clans.map((entry) => {
                  const motif = clanMotifColour(entry.motif?.colour)
                  return (
                    <tr
                      key={entry.id}
                      className="border-b border-stone-800 last:border-0 hover:bg-stone-800/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-text-secondary font-medium">
                        #{formatNumber(entry.rank)}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={clanHref(entry.name, world)}
                          className="inline-flex items-center gap-2 font-semibold text-text-primary hover:text-gold-400 transition-colors"
                        >
                          <span
                            aria-hidden="true"
                            className="inline-block h-2.5 w-2.5 rounded-sm border border-black/40 shrink-0"
                            style={{ backgroundColor: motif.hex }}
                          />
                          {entry.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-right text-text-primary">
                        {formatNumber(entry.level)}
                      </td>
                      <td className="px-4 py-3 text-right text-text-secondary">
                        {formatNumber(entry.memberCount)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gold-400">
                        {formatNumber(entry.weeklyXp)}
                      </td>
                      <td className="px-4 py-3 text-right text-text-secondary">
                        {formatNumber(entry.xp)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            buildHref={(p) => buildHref({ page: p })}
          />
        </>
      )}
    </Container>
  )
}
