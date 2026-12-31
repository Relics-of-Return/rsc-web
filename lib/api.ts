import type {
  AbuseReportDetail,
  AccountPageData,
  AbuseReportsData,
  AdminGuideData,
  AdminGuidesData,
  AdminNewsArticleData,
  AdminNewsData,
  BetaAccess,
  AcceptedBetaTester,
  BetaTestersData,
  GuideRevisionsData,
  LoginResult,
  LogoutResult,
  PasswordChangeResult,
  PlayersData,
  RegisterResult,
  ResolveReportResult,
  ServerStatusData,
  SessionData,
  SiteConfig,
  SiteSettings,
  PlayerTradesData,
  StaffLogsData,
  StaffPlayerData,
  WorldsData,
} from '@/lib/types'

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(path, { cache: 'no-store' })

  if (!res.ok) {
    throw new Error(`request failed (${res.status})`)
  }

  return res.json() as Promise<T>
}

async function postJSON<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    throw new Error(`request failed (${res.status})`)
  }

  return res.json() as Promise<T>
}

export async function getServerStatus(): Promise<ServerStatusData> {
  return getJSON<ServerStatusData>('/api/status')
}

export async function getSiteConfig(): Promise<SiteConfig> {
  return getJSON<SiteConfig>('/api/config')
}

export async function getWorlds(): Promise<WorldsData> {
  return getJSON<WorldsData>('/api/worlds')
}

/** Live player coordinates for the world map of one world (default world 1). */
export async function getPlayerPositions(world?: number): Promise<PlayersData> {
  const query = world && world !== 1 ? `?world=${world}` : ''

  return getJSON<PlayersData>(`/api/players${query}`)
}

/** Resolves the current session: the username (null when logged out) and staff rank. */
export async function getSession(): Promise<SessionData> {
  return getJSON<SessionData>('/api/session')
}

/** `accountMode` is 0 for a standard account, 1 for an Ironman. */
export async function registerAccount(
  username: string,
  password: string,
  confirm: string,
  accountMode = 0,
): Promise<RegisterResult> {
  return postJSON<RegisterResult>('/api/register', {
    username,
    password,
    confirm,
    accountMode,
  })
}

export async function loginAccount(
  username: string,
  password: string,
): Promise<LoginResult> {
  return postJSON<LoginResult>('/api/login', { username, password })
}

export async function logoutAccount(): Promise<LogoutResult> {
  return postJSON<LogoutResult>('/api/logout', {})
}

/**
 * Error carrying the HTTP status, so the admin section can tell "log in" (401)
 * apart from "you are not staff" (403).
 */
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/**
 * A GET, or a POST when there is a body, to one of the site's own routes. A
 * refusal throws an ApiError with rsc-www's `error` text as its message.
 */
export async function apiJSON<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(
    path,
    body === undefined
      ? { cache: 'no-store' }
      : {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        },
  )
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    throw new ApiError(res.status, (data && typeof data.error === 'string' && data.error) || `request failed (${res.status})`)
  }

  return data as T
}

export async function getAbuseReports(
  options: { handled?: number; accused?: string; page?: number } = {},
): Promise<AbuseReportsData> {
  const params = new URLSearchParams()

  params.set('handled', String(options.handled ?? 0))

  if (options.accused) params.set('accused', options.accused)
  if (options.page) params.set('page', String(options.page))

  return apiJSON<AbuseReportsData>(`/api/admin/reports?${params}`)
}

/** Marks an abuse report as dealt with, or reopens it. */
export async function resolveAbuseReport(
  id: number,
  handled = true,
): Promise<ResolveReportResult> {
  return apiJSON<ResolveReportResult>('/api/admin/reports/resolve', {
    id,
    handled,
  })
}

/** The full case file for one report: snapshot, account facts and history. */
export async function getAbuseReportDetail(id: number): Promise<AbuseReportDetail> {
  return apiJSON<AbuseReportDetail>(`/api/admin/reports/detail?id=${id}`)
}

/**
 * Changes the site's settings given, leaving the rest, and resolves to all of
 * them. Administrators only: rsc-www answers 401 when nobody is logged in and
 * 403 for anyone below an administrator.
 */
export async function saveSiteSettings(changes: Partial<SiteSettings>): Promise<SiteSettings> {
  return apiJSON<SiteSettings>('/api/admin/settings', changes)
}

export async function getAdminNews(page = 0): Promise<AdminNewsData> {
  return apiJSON<AdminNewsData>(`/api/admin/news?page=${page}`)
}

export async function getAdminNewsArticle(id: number): Promise<AdminNewsArticleData> {
  return apiJSON<AdminNewsArticleData>(`/api/admin/news?id=${id}`)
}

export async function createNewsArticle(article: {
  title: string
  category: number
  date: number
  body: string
}): Promise<{ success: boolean }> {
  return apiJSON<{ success: boolean }>('/api/admin/news', {
    action: 'create',
    ...article,
  })
}

export async function updateNewsArticle(article: {
  id: number
  title: string
  category: number
  date: number
  body: string
}): Promise<{ success: boolean }> {
  return apiJSON<{ success: boolean }>('/api/admin/news', {
    action: 'update',
    ...article,
  })
}

export async function deleteNewsArticle(id: number): Promise<{ success: boolean }> {
  return apiJSON<{ success: boolean }>('/api/admin/news', {
    action: 'delete',
    id,
  })
}

export async function uploadNewsImage(file: File): Promise<{ success: boolean; url: string }> {
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      resolve(result.split(',', 2)[1] ?? '')
    }
    reader.onerror = () => reject(reader.error ?? new Error('unable to read image'))
    reader.readAsDataURL(file)
  })

  const extension = file.name.split('.').pop()?.toLowerCase() || ''

  return apiJSON<{ success: boolean; url: string }>('/api/admin/news/image', {
    extension,
    data,
  })
}

export async function getAdminGuides(): Promise<AdminGuidesData> {
  return apiJSON<AdminGuidesData>('/api/admin/guides')
}

export async function getAdminGuide(id: number): Promise<AdminGuideData> {
  return apiJSON<AdminGuideData>(`/api/admin/guides?id=${id}`)
}

/** The last 50 snapshots of one guide, newest first. */
export async function getGuideRevisions(guideId: number): Promise<GuideRevisionsData> {
  return apiJSON<GuideRevisionsData>(`/api/admin/guides?revisions=${guideId}`)
}

export async function createGuideArticle(guide: {
  slug: string
  title: string
  description: string
  category: string
  body: string
}): Promise<{ success: boolean; id?: number }> {
  return apiJSON<{ success: boolean; id?: number }>('/api/admin/guides', {
    action: 'create',
    ...guide,
  })
}

export async function updateGuideArticle(guide: {
  id: number
  slug: string
  title: string
  description: string
  category: string
  body: string
}): Promise<{ success: boolean; id?: number }> {
  return apiJSON<{ success: boolean; id?: number }>('/api/admin/guides', {
    action: 'update',
    ...guide,
  })
}

export async function deleteGuideArticle(id: number): Promise<{ success: boolean }> {
  return apiJSON<{ success: boolean }>('/api/admin/guides', {
    action: 'delete',
    id,
  })
}

export async function restoreGuideRevision(
  revisionId: number,
): Promise<{ success: boolean; id?: number }> {
  return apiJSON<{ success: boolean; id?: number }>('/api/admin/guides', {
    action: 'restore',
    revisionId,
  })
}

export async function uploadGuideImage(file: File): Promise<{ success: boolean; url: string }> {
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      resolve(result.split(',', 2)[1] ?? '')
    }
    reader.onerror = () => reject(reader.error ?? new Error('unable to read image'))
    reader.readAsDataURL(file)
  })

  const extension = file.name.split('.').pop()?.toLowerCase() || ''

  return apiJSON<{ success: boolean; url: string }>('/api/admin/guides/image', {
    extension,
    data,
  })
}

/** URL of the screenshot the reporter's client uploaded (staff session needed). */
export function abuseReportScreenshotUrl(id: number): string {
  return `/api/admin/reports/screenshot?id=${id}`
}

/** Filters for the staff command log. Every one is optional. */
export interface StaffLogFilters {
  /** A player name: matches commands they used *and* commands used on them. */
  player?: string
  /** Exact staff member who used a command. */
  staff?: string
  /** Exact player a command was used on. */
  target?: string
  /** Command id (see {@link StaffLogsData.commands}), e.g. 'mute'. */
  command?: string
  /** Where a command was used; omit for both. */
  source?: 'game' | 'website'
  /** World id; omit or -1 for every world. */
  world?: number
  /** Unix timestamp (seconds), inclusive lower bound. */
  from?: number
  /** Unix timestamp (seconds), inclusive upper bound. */
  to?: number
  page?: number
}

export async function getStaffLogs(
  filters: StaffLogFilters = {},
  path = '/api/admin/logs',
): Promise<StaffLogsData> {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue
    params.set(key, String(value))
  }

  const query = params.toString()
  return apiJSON<StaffLogsData>(`${path}${query ? `?${query}` : ''}`)
}

/** Filters for a world's trade log. Every one but the world is optional. */
export interface TradeSearch {
  world: number
  /** Someone on either side of the trade. */
  player?: string
  /** The other player, together with `player`. */
  partner?: string
  /** Part of an item's name. */
  item?: string
  show?: string
  /** Unix timestamps (seconds), inclusive. */
  from?: number
  to?: number
  page?: number
}

export function getPlayerTrades(search: TradeSearch): Promise<PlayerTradesData> {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(search)) {
    if (value) params.set(key, String(value))
  }

  return apiJSON<PlayerTradesData>(`/api/admin/trades?${params}`)
}

export function getStaffPlayer(username: string, world: number): Promise<StaffPlayerData> {
  return apiJSON<StaffPlayerData>(`/api/admin/player?${new URLSearchParams({ username, world: String(world) })}`)
}

/** The log of what moderators did, which every staff rank may read. */
export function getModeratorActivity(filters?: StaffLogFilters): Promise<StaffLogsData> {
  return getStaffLogs(filters, '/api/admin/activity')
}

/** The logged-in player's account page: their account and character on every world. */
export async function getAccountPage(): Promise<AccountPageData> {
  return apiJSON<AccountPageData>('/api/account')
}

/**
 * A new password. A refusal throws an ApiError whose message is rsc-www's
 * reason: wrong-password, throttled, invalid-password, mismatch,
 * contains-username, same-password or unavailable.
 */
export async function changeAccountPassword(change: { password: string; newPassword: string; confirm: string }): Promise<PasswordChangeResult> {
  return apiJSON<PasswordChangeResult>('/api/account/password', change)
}

/** Staff: every account linked to Discord, and whether it holds the Beta Tester role. */
export async function getBetaTesters(): Promise<BetaTestersData> {
  return apiJSON<BetaTestersData>('/api/admin/beta-testers')
}

/** Staff: accept an account as a beta tester without the Discord role, or take it back. */
export async function setBetaTesterAccepted(
  username: string,
  accepted: boolean,
): Promise<{ accepted: AcceptedBetaTester[] }> {
  return apiJSON<{ accepted: AcceptedBetaTester[] }>('/api/admin/beta-testers/accept', { username, accepted })
}

/** The logged-in player's Discord link and beta access (the invite-only beta). */
export async function getBetaAccess(): Promise<BetaAccess> {
  return apiJSON<BetaAccess>('/api/discord')
}

/** Removes the logged-in player's Discord link, and with it their beta access. */
export async function unlinkDiscord(): Promise<BetaAccess> {
  return apiJSON<BetaAccess>('/api/discord/unlink', {})
}
