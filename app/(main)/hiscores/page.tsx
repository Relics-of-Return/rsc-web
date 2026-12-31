import { cookies } from "next/headers";
import Link from "next/link";

import { HiscoreCollection } from "@/components/hiscores/HiscoreCollection";
import { HiscoreVotes } from "@/components/hiscores/HiscoreVotes";
import {
  HiscoreRecords,
  type RecordsLink,
  type RecordsProblem,
} from "@/components/hiscores/HiscoreRecords";
import { HiscoresIcons } from "@/components/hiscores/HiscoresIcons";
import {
  PLAYER_VIEW_COOKIE,
  PlayerHiscoreView,
  type PlayerInterfaceView,
} from "@/components/hiscores/PlayerHiscoreView";
import { Crown } from "@/components/players/Crown";
import { GameModeBadges } from "@/components/players/GameModeBadges";
import { IronBadge } from "@/components/players/IronBadge";
import { Pagination } from "@/components/shared/Pagination";
import { SkillIcon } from "@/components/skills/SkillIcon";
import { WorldSwitch } from "@/components/tradepost/WorldSwitch";
import { Container } from "@/components/ui/Container";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { COLLECTION_LOG_CATALOG } from "@/data/collection-log";
import { hiscoreModeOf, type HiscoreModeId } from "@/data/game-modes";
import { HISCORE_SKILLS, experienceForLevel, skillLabel } from "@/data/skills";
import { resolveCollectionItemMeta } from "@/lib/profile-items";
import { parseWorld } from "@/lib/tradepost";
import type {
  HiscoreCollectionData,
  HiscoreMilestone,
  HiscoreRecordsData,
  HiscoreVotesData,
  VotePeriod,
  HiscoresData,
  PlayerProfileData,
  PlayerRank,
  PlayerRanksData,
  WorldEntry,
  WorldsData,
} from "@/lib/types";
import { cn, formatNumber, formatShortDate, formatUsername } from "@/lib/utils";
import { WwwError, fetchWwwJson, pageHiscoreHeaders } from "@/lib/www";

export const dynamic = "force-dynamic";

const RANKS_PER_PAGE = 16;

type Tab = "skills" | "records" | "collection" | "votes";

interface HiscoresPageProps {
  searchParams: Promise<{
    skill?: string;
    page?: string;
    username?: string;
    mode?: string;
    world?: string;
    tab?: string;
    milestone?: string;
    period?: string;
    view?: string;
  }>;
}

const MODES: { id: HiscoreModeId; label: string; tier?: number }[] = [
  { id: "all", label: "All" },
  { id: "normal", label: "Normal", tier: 0 },
  { id: "hard", label: "Hard", tier: 1 },
  { id: "extreme", label: "Extreme", tier: 2 },
  { id: "realism", label: "Realism", tier: 3 },
  { id: "ironman", label: "Ironman" },
];

const modeLabel = (id: HiscoreModeId) =>
  id === "all" ? "" : (MODES.find((m) => m.id === id)?.label ?? "");

const XP_RATE_MENU = {
  label: "XP rate",
  options: MODES.filter((m) => m.tier !== undefined),
};
const MODE_MENUS = [
  XP_RATE_MENU,
  { label: "Game mode", options: MODES.filter((m) => m.id === "ironman") },
];

const modeIcon = (m: (typeof MODES)[number]) =>
  m.tier !== undefined ? (
    <GameModeBadges gameMode={{ tier: m.tier, path: 0 }} />
  ) : m.id === "ironman" ? (
    <IronBadge accountMode={1} temper={0} />
  ) : null;

const MODE_BUTTON =
  "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wide border transition-colors";
const MODE_ON = "border-gold-500/60 bg-gold-500/10 text-gold-400";
const MODE_OFF =
  "border-stone-700 text-text-secondary hover:border-gold-500/40 hover:text-gold-400";

const TABS = [
  { id: "skills", label: "Skills" },
  { id: "records", label: "Records" },
  { id: "collection", label: "Collection log" },
  { id: "votes", label: "Votes" },
] as const;

const RECORD_SKILLS = HISCORE_SKILLS.filter((skill) => skill !== "overall");

interface HiscoresLink extends RecordsLink {
  period?: VotePeriod;
  tab?: Tab;
  mode?: string;
  world?: number;
}

export async function generateMetadata({ searchParams }: HiscoresPageProps) {
  const { skill, username, mode, tab } = await searchParams;

  if (username) {
    return { title: `${formatUsername(username)} - Hiscores` };
  }

  if (tab === "records") {
    return { title: "Hiscore Records" };
  }

  if (tab === "collection") {
    return { title: "Collection Log Hiscores" };
  }

  if (tab === "votes") {
    return { title: "Vote Hiscores" };
  }

  return {
    title:
      `${modeLabel(hiscoreModeOf(mode))} ${skillLabel(skill ?? "overall")} Hiscores`.trim(),
  };
}

async function getHiscoreWorlds(
  visitor: Record<string, string>,
): Promise<WorldEntry[]> {
  try {
    const { worlds } = await fetchWwwJson<WorldsData>("/api/hiscores/worlds", {
      headers: visitor,
    });
    return worlds ?? [];
  } catch {
    return [];
  }
}

function problemOf(error: unknown): RecordsProblem {
  if (error instanceof WwwError && error.status === 429) return "busy";
  if (
    error instanceof WwwError &&
    (error.status === 503 || error.status === 404)
  )
    return "unavailable";
  return "offline";
}

export default async function HiscoresPage({
  searchParams,
}: HiscoresPageProps) {
  const {
    skill: rawSkill,
    page: rawPage,
    username,
    mode: rawMode,
    world: rawWorld,
    tab: rawTab,
    milestone: rawMilestone,
    period: rawPeriod,
    view: rawView,
  } = await searchParams;

  const world = parseWorld(rawWorld);
  const tab: Tab =
    rawTab === "records" || rawTab === "collection" || rawTab === "votes"
      ? rawTab
      : "skills";
  const page = Math.max(0, Number.parseInt(rawPage ?? "0", 10) || 0);
  const mode = hiscoreModeOf(rawMode);
  const recordMode: HiscoreModeId = XP_RATE_MENU.options.some(
    (r) => r.id === mode,
  )
    ? mode
    : "all";
  const milestone: HiscoreMilestone = rawMilestone === "200m" ? "200m" : "99";
  const period: VotePeriod = rawPeriod === "all" ? "all" : "month";
  const skill =
    rawSkill && HISCORE_SKILLS.includes(rawSkill) ? rawSkill : "overall";
  const recordSkill =
    rawSkill && RECORD_SKILLS.includes(rawSkill) ? rawSkill : "";

  const buildHref = (params: HiscoresLink) => {
    const sp = new URLSearchParams();
    const w = params.world ?? world;

    if (w !== 1) sp.set("world", String(w));

    if (params.username) {
      sp.set("username", params.username);
      return `/hiscores?${sp}`;
    }

    const t = params.tab ?? tab;

    if (t === "records") {
      sp.set("tab", "records");
      const rm = params.mode ?? recordMode;
      if (rm !== "all") sp.set("mode", rm);
      const ms = params.milestone ?? milestone;
      if (ms !== "99") sp.set("milestone", ms);
      const s = params.skill ?? recordSkill;
      if (s) sp.set("skill", s);
    } else if (t === "collection") {
      sp.set("tab", t);
    } else if (t === "votes") {
      sp.set("tab", t);
      if ((params.period ?? period) === "all") sp.set("period", "all");
    } else {
      const m = params.mode ?? mode;
      if (m !== "all") sp.set("mode", m);
      const s = params.skill ?? skill;
      if (s !== "overall") sp.set("skill", s);
    }

    const p = params.page ?? page;
    if (p > 0) sp.set("page", String(p));

    const qs = sp.toString();
    return qs ? `/hiscores?${qs}` : "/hiscores";
  };

  const modeFilter = (menus: typeof MODE_MENUS, current: HiscoreModeId) => (
    <div className="mt-8 flex flex-wrap justify-center gap-2">
      <Link
        href={buildHref({ mode: "all", page: 0 })}
        aria-current={current === "all" ? "page" : undefined}
        className={cn(MODE_BUTTON, current === "all" ? MODE_ON : MODE_OFF)}
      >
        All
      </Link>

      {menus.map(({ label, options }) => {
        const picked = options.find((o) => o.id === current);

        return (
          <details key={`${label}-${current}`} className="relative">
            <summary
              className={cn(
                MODE_BUTTON,
                "cursor-pointer list-none [&::-webkit-details-marker]:hidden",
                picked ? MODE_ON : MODE_OFF,
              )}
            >
              {picked ? (
                <>
                  {modeIcon(picked)}
                  {picked.label}
                </>
              ) : (
                label
              )}
              <span aria-hidden>▾</span>
            </summary>
            <div className="absolute left-0 z-20 mt-1 flex min-w-full flex-col overflow-hidden rounded-md border border-stone-700 bg-stone-900 shadow-lg">
              {options.map((o) => (
                <Link
                  key={o.id}
                  href={buildHref({ mode: o.id, page: 0 })}
                  aria-current={o.id === current ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 text-xs font-semibold uppercase tracking-wide transition-colors",
                    o.id === current
                      ? "bg-gold-500/10 text-gold-400"
                      : "text-text-secondary hover:bg-stone-800 hover:text-gold-400",
                  )}
                >
                  {modeIcon(o)}
                  {o.label}
                </Link>
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );

  const visitor = await pageHiscoreHeaders();
  const worldsPromise = getHiscoreWorlds(visitor);
  const worldQuery = world === 1 ? "" : `&world=${world}`;

  const worldSwitch = (worlds: WorldEntry[]) => (
    <WorldSwitch
      worlds={worlds}
      world={world}
      path="/hiscores"
      hrefFor={(id) =>
        buildHref({ world: id, page: 0, ...(username ? { username } : {}) })
      }
    />
  );

  if (username) {
    let ranks: PlayerRanksData["ranks"] = null;
    let staffRank = 0;
    let accountMode = 0;
    let questPoints = 0;
    let diaries: PlayerRanksData["diaries"] = null;
    let milestones: PlayerRanksData["milestones"] = null;
    let collection: PlayerRanksData["collection"] = null;
    let votes: PlayerRanksData["votes"] = null;
    let appearance: PlayerRanksData["appearance"] = null;
    let gameMode: PlayerRanksData["gameMode"];
    let clan: PlayerRanksData["clan"] = null;
    let profileData: PlayerProfileData | null = null;
    let problem: RecordsProblem | null = null;

    const playerPromise = fetchWwwJson<PlayerRanksData>(
      `/api/hiscores/player?username=${encodeURIComponent(username)}${worldQuery}`,
      { headers: visitor },
    );
    const detailPromise = fetchWwwJson<PlayerProfileData>(
      `/api/hiscores/profile?username=${encodeURIComponent(username)}${worldQuery}`,
      { headers: visitor },
    ).catch(() => null);

    let worlds: WorldEntry[] = [];
    try {
      const [data, detailReply, worldList] = await Promise.all([
        playerPromise,
        detailPromise,
        worldsPromise,
      ]);
      ranks = data.ranks;
      staffRank = data.staffRank ?? 0;
      accountMode = data.accountMode ?? 0;
      questPoints = data.questPoints ?? 0;
      diaries = data.diaries ?? null;
      milestones = data.milestones ?? null;
      collection = data.collection ?? null;
      votes = data.votes ?? null;
      appearance = data.appearance ?? null;
      gameMode = data.gameMode;
      clan = data.clan ?? null;
      profileData = detailReply;
      worlds = worldList;
    } catch (error) {
      problem = problemOf(error);
      worlds = await worldsPromise;
    }

    const cookieView = (await cookies()).get(PLAYER_VIEW_COOKIE)?.value;
    const initialView: PlayerInterfaceView =
      rawView === "classic"
        ? "classic"
        : rawView === "profile"
          ? "profile"
          : cookieView === "classic"
            ? "classic"
            : "profile";

    const rankEntries: [string, PlayerRank][] | null = ranks
      ? [
          ...HISCORE_SKILLS.map((entry): [string, PlayerRank] => [
            entry,
            (ranks as Record<string, PlayerRank>)[entry] ??
              (entry === "hits"
                ? { rank: 0, level: 10, experience: experienceForLevel(10) }
                : { rank: 0, level: 1, experience: 0 }),
          ]),
          ...Object.entries(ranks as Record<string, PlayerRank>).filter(
            ([entry]) => !HISCORE_SKILLS.includes(entry),
          ),
        ]
      : null;

    if (problem || !rankEntries) {
      return (
        <Container className="py-16">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href={buildHref({ username: undefined })}
              className="text-sm text-text-secondary hover:text-gold-400 transition-colors"
            >
              &laquo; Back to hiscores
            </Link>
            {worldSwitch(worlds)}
          </div>

          <SectionTitle
            eyebrow="Player Lookup"
            title={formatUsername(username)}
            align="left"
          />

          {problem === "busy" ? (
            <p className="mt-10 text-center text-text-secondary">
              Too many lookups from your address. Try again in a minute.
            </p>
          ) : problem ? (
            <p className="mt-10 text-center text-text-secondary">
              Unable to load player ranks. The game server may be offline.
            </p>
          ) : (
            <p className="mt-10 text-center text-text-secondary">
              No player with that name was found.
            </p>
          )}
        </Container>
      );
    }

    const normalizedRanks: Record<string, PlayerRank> =
      Object.fromEntries(rankEntries);
    const profile = profileData?.profile ?? null;
    const catalog =
      profile?.collectionCatalog && profile.collectionCatalog.length > 0
        ? profile.collectionCatalog
        : COLLECTION_LOG_CATALOG;
    const extraItemIds = (profile?.collectionEntries ?? []).map(
      (e) => e.itemID,
    );
    const itemMeta = resolveCollectionItemMeta(catalog, extraItemIds);
    const skillHrefs: Record<string, string> = Object.fromEntries(
      rankEntries.map(([skillKey]) => [
        skillKey,
        buildHref({
          tab: "skills",
          skill: skillKey,
          page: 0,
          username: undefined,
        }),
      ]),
    );

    return (
      <Container className="py-16">
        <PlayerHiscoreView
          initialView={initialView}
          backHref={buildHref({ username: undefined })}
          worldSwitch={worldSwitch(worlds)}
          username={username}
          world={world}
          worlds={worlds}
          ranks={normalizedRanks}
          rankEntries={rankEntries}
          skillHrefs={skillHrefs}
          staffRank={staffRank}
          accountMode={accountMode}
          gameMode={gameMode}
          questPoints={questPoints}
          diaries={diaries}
          milestones={milestones}
          collection={collection}
          votes={votes}
          appearance={appearance}
          clan={clan}
          profile={profile}
          catalog={catalog}
          itemMeta={itemMeta}
        />
      </Container>
    );
  }

  const worldName = (worlds: WorldEntry[]) =>
    worlds.length > 1 ? worlds.find(({ id }) => id === world)?.name : undefined;

  const header = (worlds: WorldEntry[]) => (
    <>
      <div className="mt-8 flex justify-center">{worldSwitch(worlds)}</div>

      <nav
        className="mt-8 grid grid-cols-2 sm:grid-cols-4 overflow-hidden rounded-lg border border-stone-700 bg-stone-900/60"
        aria-label="Hiscores"
      >
        {TABS.map(({ id, label }) => (
          <Link
            key={id}
            href={buildHref({
              tab: id,
              skill: id === "skills" ? "overall" : "",
              page: 0,
            })}
            aria-current={id === tab ? "page" : undefined}
            className={cn(
              "inline-flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-center font-adventure text-sm uppercase tracking-wide transition-colors sm:flex-row sm:gap-2 sm:px-4 sm:py-3 sm:text-lg",
              id === tab
                ? "bg-stone-800 text-gold-400"
                : "text-text-secondary hover:bg-stone-800/50 hover:text-gold-400",
            )}
          >
            <HiscoresIcons tab={id} className="w-5 h-5" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );

  if (tab === "records") {
    let records: HiscoreRecordsData | null = null;
    let problem: RecordsProblem | null = null;

    try {
      const query = new URLSearchParams({ milestone, page: String(page) });
      if (recordSkill) query.set("skill", recordSkill);
      if (world !== 1) query.set("world", String(world));
      if (recordMode !== "all") query.set("mode", recordMode);

      records = await fetchWwwJson<HiscoreRecordsData>(
        `/api/hiscores/records?${query}`,
        {
          headers: visitor,
        },
      );
    } catch (error) {
      problem = problemOf(error);
    }

    const worlds = await worldsPromise;

    return (
      <Container className="py-16">
        <SectionTitle
          eyebrow={worldName(worlds) ?? "Records"}
          title={`${modeLabel(recordMode)} Records`.trim()}
          description=""
        />

        {header(worlds)}

        {modeFilter([XP_RATE_MENU], recordMode)}

        <HiscoreRecords
          data={records}
          problem={problem}
          milestone={milestone}
          mode={recordMode}
          skill={recordSkill}
          page={page}
          skills={RECORD_SKILLS}
          href={(link) => buildHref({ tab: "records", ...link })}
        />
      </Container>
    );
  }

  if (tab === "collection") {
    let collection: HiscoreCollectionData | null = null;
    let problem: RecordsProblem | null = null;

    try {
      const query = new URLSearchParams({ page: String(page) });
      if (world !== 1) query.set("world", String(world));

      collection = await fetchWwwJson<HiscoreCollectionData>(
        `/api/hiscores/collection?${query}`,
        { headers: visitor },
      );
    } catch (error) {
      problem = problemOf(error);
    }

    const worlds = await worldsPromise;

    return (
      <Container className="py-16">
        <SectionTitle
          eyebrow={worldName(worlds) ?? "Leaderboard"}
          title="Collection Log"
          description="Every item worth collecting, and how much of the log each player has found."
        />

        {header(worlds)}

        <HiscoreCollection
          data={collection}
          problem={problem}
          page={page}
          href={(link) => buildHref({ tab: "collection", ...link })}
        />
      </Container>
    );
  }

  if (tab === "votes") {
    let votes: HiscoreVotesData | null = null;
    let problem: RecordsProblem | null = null;

    try {
      const query = new URLSearchParams({ page: String(page), period });
      if (world !== 1) query.set("world", String(world));

      votes = await fetchWwwJson<HiscoreVotesData>(
        `/api/hiscores/votes?${query}`,
        { headers: visitor },
      );
    } catch (error) {
      problem = problemOf(error);
    }

    const worlds = await worldsPromise;

    return (
      <Container className="py-16">
        <SectionTitle
          eyebrow="Leaderboard"
          title="Votes"
          description="Every vote cast for Relics of Return on the toplist, counted per account across all worlds."
        />

        {header(worlds)}

        <HiscoreVotes
          data={votes}
          problem={problem}
          period={period}
          page={page}
          href={(link) => buildHref({ tab: "votes", ...link })}
        />
      </Container>
    );
  }

  let data: HiscoresData | null = null;
  let problem: RecordsProblem | null = null;

  try {
    data = await fetchWwwJson<HiscoresData>(
      `/api/hiscores?skill=${encodeURIComponent(skill)}&page=${page}&mode=${mode}${worldQuery}`,
      { headers: visitor },
    );
  } catch (error) {
    problem = problemOf(error);
  }

  const worlds = await worldsPromise;
  const ranks = data?.ranks ?? [];
  const totalPages = data?.pages ?? 0;

  return (
    <Container className="py-16">
      <SectionTitle
        eyebrow={worldName(worlds) ?? "Rankings"}
        title={`${modeLabel(mode)} ${skillLabel(skill)} Hiscores`.trim()}
        description={
          mode === "all"
            ? "Every character ranked together."
            : mode === "ironman"
              ? "Ironman accounts ranked among themselves."
              : `${modeLabel(mode)} characters ranked among themselves.`
        }
      />

      {header(worlds)}

      {modeFilter(MODE_MENUS, mode)}

      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {HISCORE_SKILLS.map((s) => (
          <Link
            key={s}
            href={buildHref({ skill: s, page: 0 })}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium uppercase tracking-wide border transition-colors",
              s === skill
                ? "border-gold-500/60 bg-gold-500/10 text-gold-400"
                : "border-stone-700 text-text-secondary hover:border-gold-500/40 hover:text-gold-400",
            )}
          >
            <SkillIcon skill={s} className="w-4 h-4" />
            {skillLabel(s)}
          </Link>
        ))}
      </div>

      {problem === "busy" ? (
        <p className="mt-12 text-center text-text-secondary">
          Too many requests from your address. Try again in a minute.
        </p>
      ) : problem ? (
        <p className="mt-12 text-center text-text-secondary">
          Unable to load hiscores. The game server may be offline.
        </p>
      ) : ranks.length === 0 ? (
        <p className="mt-12 text-center text-text-secondary">
          {mode === "ironman"
            ? "No Ironman accounts are ranked yet. Choose Ironman when you register, or ask Paul in Lumbridge."
            : "No players are ranked yet — be the first!"}
        </p>
      ) : (
        <>
          <div className="mt-10 overflow-x-auto rounded-lg border border-stone-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-700 bg-stone-800/80">
                  <th className="px-4 py-3 text-left font-adventure uppercase tracking-wide text-gold-400">
                    Rank
                  </th>
                  <th className="px-4 py-3 text-left font-adventure uppercase tracking-wide text-gold-400">
                    Username
                  </th>
                  <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                    Level
                  </th>
                  <th className="px-4 py-3 text-right font-adventure uppercase tracking-wide text-gold-400">
                    Experience
                  </th>
                </tr>
              </thead>
              <tbody>
                {ranks.map((entry, index) => (
                  <tr
                    key={entry.username}
                    className="border-b border-stone-800 last:border-0 hover:bg-stone-800/50 transition-colors"
                  >
                    <td className="px-4 py-2.5 text-text-muted">
                      {page * RANKS_PER_PAGE + index + 1}
                    </td>
                    <td className="px-4 py-2.5">
                      <Link
                        href={buildHref({ username: entry.username })}
                        className="inline-flex items-center gap-1.5 text-text-primary hover:text-gold-400 transition-colors"
                      >
                        <Crown rank={entry.staffRank} />
                        <IronBadge
                          accountMode={entry.accountMode}
                          temper={entry.temper}
                        />
                        <GameModeBadges gameMode={entry.gameMode} />
                        {formatUsername(entry.username)}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium text-gold-400">
                      {formatNumber(entry.level)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-text-secondary">
                      {formatNumber(entry.experience)}
                      {entry.maxedAt ? (
                        <span className="ml-1.5 text-xs text-text-muted">
                          ({formatShortDate(entry.maxedAt)})
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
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
  );
}
