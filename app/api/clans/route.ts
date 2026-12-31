import type { NextRequest } from 'next/server'

import { proxyGet } from '@/lib/admin-proxy'
import { hiscoreHeaders } from '@/lib/www'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const query = new URLSearchParams({
    world: params.get('world') ?? '1',
    search: params.get('search') ?? '',
    page: params.get('page') ?? '0',
  })

  return proxyGet(`/api/clans?${query}`, { headers: hiscoreHeaders(request) })
}
