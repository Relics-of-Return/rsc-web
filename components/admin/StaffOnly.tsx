'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { PlayerHistoryProvider } from '@/components/admin/PlayerHistory'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { isStaff } from '@/data/ranks'
import { useAuth } from '@/hooks/useAuth'
import { formatUsername } from '@/lib/utils'

/**
 * Draws its children for staff, and a notice for everyone else. This only
 * decides what to draw: rsc-www checks the rank again on every staff request.
 */
export function StaffOnly({ children }: { children: ReactNode }) {
  const { user, rank, loading } = useAuth()

  if (loading) {
    return (
      <Container className="py-16">
        <p className="text-center text-sm text-text-secondary">Loading…</p>
      </Container>
    )
  }

  if (isStaff(rank)) return <PlayerHistoryProvider>{children}</PlayerHistoryProvider>

  return (
    <Container className="py-16">
      <div className="mx-auto max-w-lg rounded-lg border border-stone-700 bg-stone-800/60 p-8 text-center">
        <h1 className="font-adventure text-2xl uppercase tracking-wide text-gold-500">
          Staff Only
        </h1>
        {user ? (
          <p className="mt-4 text-sm text-text-secondary">
            The account <span className="text-gold-400">{formatUsername(user)}</span> does not hold
            a staff rank, so there is nothing here for you.
          </p>
        ) : (
          <p className="mt-4 text-sm text-text-secondary">
            Log in with a staff account to reach the administrative section.
          </p>
        )}
        <div className="mt-6 flex justify-center">
          {user ? (
            <Button asChild variant="outline">
              <Link href="/">Back to the site</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/login">Log In</Link>
            </Button>
          )}
        </div>
      </div>
    </Container>
  )
}
