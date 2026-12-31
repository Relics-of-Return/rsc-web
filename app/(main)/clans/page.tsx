import Link from 'next/link'

import { ClanNav } from '@/components/clans/ClanNav'
import { Pagination } from '@/components/shared/Pagination'
import { WorldSwitch } from '@/components/tradepost/WorldSwitch'
import { Container } from '@/components/ui/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { clanHref, clanMotifColour, type ClanDirectoryData } from '@/lib/clans'
import { clanProblemMessage, clanProblemOf, getClanWorlds, type ClanProblem } from '@/lib/clans-server'
import { parseWorld } from '@/lib/tradepost'
import { cn, formatNumber, formatUsername } from '@/lib/utils'
import { fetchWwwJson, pageHiscoreHeaders } from '@/lib/www'

interface ClansPageProps {
  searchParams: Promise<{ world?: string; search?: string; page?: string }>
}

export const metadata = {
  title: 'Clans',
  description: 'Browse active clans across Relics of Return, check recruitment requirements, and view rosters.',
}

export default async function ClansPage({ searchParams }: ClansPageProps) {
  const { world: rawWorld, search: rawSearch, page: rawPage } = await searchParams
  const world = parseWorld(rawWorld)
  const search = (rawSearch ?? '').trim().slice(0, 32)
  const page = Math.max(0, Number.parseInt(rawPage ?? '0', 10) || 0)

  const visitor = await pageHiscoreHeaders()
  const worldsPromise = getClanWorlds(visitor)

  let data: ClanDirectoryData | null = null
  let problem: ClanProblem | null = null

  try {
    const query = new URLSearchParams({
      world: String(world),
      search,
      page: String(page),
    })
    data = await fetchWwwJson<ClanDirectoryData>(`/api/clans?${query}`, { headers: visitor })
  } catch (error) {
    problem = clanProblemOf(error)
  }

  const worlds = await worldsPromise
  const worldName = worlds.length > 1 ? worlds.find((w) => w.id === world)?.name : undefined

  const buildHref = (opts: { world?: number; search?: string; page?: number }) => {
    const sp = new URLSearchParams()
    const w = opts.world ?? world
    const s = opts.search !== undefined ? opts.search : search
    const p = opts.page ?? page
    if (w !== 1) sp.set('world', String(w))
    if (s) sp.set('search', s)
    if (p > 0) sp.set('page', String(p))
    const qs = sp.toString()
    return qs ? `/clans?${qs}` : '/clans'
  }

  const clans = data?.clans ?? []
  const totalPages = data?.pages ?? 0

  return (
    <Container className="py-16">
      <SectionTitle
        eyebrow={worldName ?? 'Community'}
        title="Clans"
        description="Find a clan to adventure alongside, share a Clan Hall, earn weekly perks, and set shared respawn beds."
      />

      <div className="mt-8 flex justify-center">
        <WorldSwitch
          worlds={worlds}
          world={world}
          path="/clans"
          hrefFor={(id) => buildHref({ world: id, page: 0 })}
        />
      </div>

      <ClanNav active="directory" world={world} />

      <form
        action="/clans"
        method="GET"
        className="mt-8 mx-auto flex max-w-md items-center gap-2"
      >
        {world !== 1 ? <input type="hidden" name="world" value={String(world)} /> : null}
        <input
          type="text"
          name="search"
          defaultValue={search}
          maxLength={32}
          placeholder="Search clan name..."
          className="h-10 flex-1 rounded-md border border-stone-700 bg-stone-900 px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-gold-500 focus:outline-none"
        />
        <button
          type="submit"
          className="h-10 rounded-md border border-gold-500/60 bg-gold-500/15 px-4 text-xs font-semibold uppercase tracking-wide text-gold-400 transition-colors hover:bg-gold-500/25 cursor-pointer"
        >
          Search
        </button>
        {search ? (
          <Link
            href={buildHref({ search: '', page: 0 })}
            className="h-10 inline-flex items-center rounded-md border border-stone-700 px-3 text-xs text-text-secondary hover:border-gold-500/40 hover:text-gold-400"
          >
            Clear
          </Link>
        ) : null}
      </form>

      {problem ? (
        <p className="mt-12 text-center text-text-secondary">
          {clanProblemMessage(problem, 'the clan directory')}
        </p>
      ) : clans.length === 0 ? (
        <p className="mt-12 text-center text-text-secondary">
          {search ? `No clans matched "${search}".` : 'No clans have been founded on this world yet.'}
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clans.map((clan) => {
              const motif = clanMotifColour(clan.motif?.colour)
              return (
                <article
                  key={clan.id}
                  className="flex flex-col justify-between rounded-lg border border-stone-700/80 bg-stone-900/70 p-5 transition-colors hover:border-gold-500/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={clanHref(clan.name, world)}
                          className="inline-flex items-center gap-2 font-adventure text-lg font-bold text-gold-400 hover:text-gold-300 transition-colors truncate"
                        >
                          <span
                            aria-hidden="true"
                            className="inline-block h-3 w-3 rounded-sm border border-black/40 shrink-0"
                            style={{ backgroundColor: motif.hex }}
                          />
                          <span className="truncate">{clan.name}</span>
                        </Link>
                        <p className="mt-0.5 text-xs text-text-muted">
                          Founder:{' '}
                          {clan.ownerName ? (
                            <Link
                              href={`/hiscores?username=${encodeURIComponent(clan.ownerName)}${world !== 1 ? `&world=${world}` : ''}`}
                              className="text-text-secondary hover:text-gold-400"
                            >
                              {formatUsername(clan.ownerName)}
                            </Link>
                          ) : (
                            'Unknown'
                          )}
                        </p>
                      </div>

                      <span
                        className={cn(
                          'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                          clan.recruiting
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                            : 'border-stone-700 bg-stone-800/70 text-text-muted',
                        )}
                      >
                        {clan.recruiting ? 'Recruiting' : 'Closed'}
                      </span>
                    </div>

                    {clan.interests.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {clan.interests.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-stone-700/70 bg-stone-800/70 px-2 py-0.5 text-[11px] text-text-secondary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-stone-800 pt-3 text-xs">
                    <div>
                      <dt className="text-text-muted">Level</dt>
                      <dd className="font-semibold text-gold-400">{formatNumber(clan.level)}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Members</dt>
                      <dd className="font-semibold text-text-primary">{formatNumber(clan.memberCount)}</dd>
                    </div>
                    <div className="text-right">
                      <dt className="text-text-muted">Total XP</dt>
                      <dd className="font-semibold text-text-secondary">{formatNumber(clan.xp)}</dd>
                    </div>
                  </dl>
                </article>
              )
            })}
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
