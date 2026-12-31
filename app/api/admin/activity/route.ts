import type { NextRequest } from 'next/server'

import { proxyAdminGet } from '@/lib/admin-proxy'

// BFF: proxy rsc-www's GET /api/admin/activity — the staff command log of what
// moderators did, for every staff rank.
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.toString()
  return proxyAdminGet(request, `/api/admin/activity${search ? `?${search}` : ''}`)
}
