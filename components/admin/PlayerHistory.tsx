'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import useSWR from 'swr'

import { argsText } from '@/components/admin/CommandLog'
import { OpenHistory, StaffPlayer, type HistoryTarget } from '@/components/admin/StaffPlayer'
import { TradeEntry } from '@/components/admin/TradeEntry'
import { WorldPicker } from '@/components/admin/WorldPicker'
import { PlayerName } from '@/components/players/PlayerName'
import { Skeleton } from '@/components/ui/Skeleton'
import { getStaffPlayer } from '@/lib/api'
import type { PlayerSanction, StaffDevice, StaffPlayerFacts } from '@/lib/types'
import { formatNumber, formatUnixDateTime } from '@/lib/utils'

const HIDDEN = 'Hidden: they rank above you'

const SANCTIONS: Record<string, string> = {
  warn: 'Warned',
  mute: 'Muted',
  unmute: 'Unmuted',
  kick: 'Kicked',
  blackhole: 'Sent to the Black Hole',
  release: 'Released from the Black Hole',
  ban: 'Banned',
  unban: 'Unbanned',
}

/** Gives every StaffPlayer inside it the one history window. */
export function PlayerHistoryProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HistoryTarget | null>(null)

  return (
    <OpenHistory.Provider value={setTarget}>
      {children}
      {target && (
        <PlayerHistory target={target} onTarget={setTarget} onClose={() => setTarget(null)} />
      )}
    </OpenHistory.Provider>
  )
}

interface PlayerHistoryProps {
  target: HistoryTarget
  onTarget: (target: HistoryTarget) => void
  onClose: () => void
}

/**
 * What staff should know about a player on one world: their account and
 * connections, what staff have done to them, the reports about them, their trades.
 */
function PlayerHistory({ target, onTarget, onClose }: PlayerHistoryProps) {
  const { username, world } = target
  const dialog = useRef<HTMLDialogElement>(null)
  const { data, error } = useSWR(['/api/admin/player', username, world], () =>
    getStaffPlayer(username, world),
  )

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  const player = data?.account?.player
  const actions = data?.history?.actions
  const reports = data?.history?.reports

  return (
    <dialog
      ref={dialog}
      aria-label={`History of ${username}`}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close()
      }}
      className="m-auto max-h-[88vh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-lg border border-stone-700 bg-stone-900 p-0 text-text-primary backdrop:bg-black/70"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-700 px-5 py-4">
        <h2 className="text-xl text-gold-400">
          <PlayerName username={username} rank={player?.rank} />
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <WorldPicker
            worlds={data?.worlds ?? [{ id: world }]}
            world={world}
            onPick={(picked) => onTarget({ username, world: picked })}
          />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="rounded px-2 py-1 text-sm text-text-secondary transition-colors hover:text-gold-400"
          >
            Close
          </button>
        </div>
      </header>

      {error ? (
        <p className="px-5 py-10 text-center text-sm text-text-secondary">
          Unable to load this player&apos;s history.
        </p>
      ) : !data ? (
        <div className="space-y-3 px-5 py-5" aria-busy="true">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : (
        <div className="space-y-6 px-5 py-5">
          <Section title="Account" missing={!data.account}>
            {player ? (
              <Account player={player} world={world} />
            ) : (
              <Empty>There is no account by this name on this world.</Empty>
            )}
          </Section>

          <Section title="Warnings" missing={!actions}>
            <Sanctions actions={actions?.filter(({ command }) => command === 'warn')} />
          </Section>

          <Section title="Punishments" missing={!actions}>
            <Sanctions actions={actions?.filter(({ command }) => command !== 'warn')} />
          </Section>

          <Section title={`Reports (${data.history?.reportCount ?? 0})`} missing={!reports}>
            {reports?.length ? (
              <ul className="space-y-1.5 text-sm">
                {reports.map((report, index) => (
                  <li key={index} className="flex flex-wrap gap-x-3">
                    <Time date={report.date} />
                    <span>{report.offence}</span>
                    <span className="text-text-secondary">
                      World {report.world}, {report.handled ? 'resolved' : 'open'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Never reported.</Empty>
            )}
          </Section>

          <Section title="Trades" missing={!data.trades}>
            {data.trades?.length ? (
              <ol className="rounded-md border border-stone-700">
                {data.trades.map((trade) => (
                  <TradeEntry key={trade.id} trade={trade} world={world} />
                ))}
              </ol>
            ) : (
              <Empty>No trades on this world.</Empty>
            )}
            {data.more && (
              <p className="mt-2 text-xs text-text-secondary">
                These are the latest 25. Search for the player in the Trades tab to see older ones.
              </p>
            )}
          </Section>
        </div>
      )}
    </dialog>
  )
}

function Account({ player, world }: { player: StaffPlayerFacts; world: number }) {
  const until = (time: number) =>
    time === -1 ? 'until lifted' : `until ${formatUnixDateTime(time)}`
  const code = (connection: string | null) => (connection ?? HIDDEN) || 'Not recorded'

  const facts = [
    ['Now', player.online ? `Online, World ${player.world}` : 'Offline'],
    ['Last login', formatUnixDateTime(player.lastLogin)],
    ['Created', formatUnixDateTime(player.createdAt)],
    ['Total level', formatNumber(player.totalLevel)],
    ['Last login connection', code(player.loginConnection)],
    ['Created from connection', code(player.creationConnection)],
    ['Muted', player.mutedUntil ? until(player.mutedUntil) : 'No'],
    ['Banned', player.bannedUntil ? until(player.bannedUntil) : 'No'],
  ]

  return (
    <>
      <dl className="grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-text-secondary">{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>

      {player.alts.length > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="text-text-secondary">Other accounts on the same connection:</span>
          {player.alts.map((alt) => (
            <StaffPlayer key={alt} username={alt} world={world} />
          ))}
        </p>
      )}

      <Devices devices={player.devices} world={world} />

      <p className="mt-3 text-sm">
        <Link
          href={`/hiscores?username=${encodeURIComponent(player.username)}${world === 1 ? '' : `&world=${world}`}`}
          className="text-gold-400 transition-colors hover:text-gold-500"
        >
          Open in the hiscores
        </Link>
      </p>
    </>
  )
}

function Devices({ devices, world }: { devices: StaffDevice[] | null; world: number }) {
  return (
    <div className="mt-3 text-sm">
      <span className="text-text-secondary">Devices:</span>{' '}
      {!devices ? HIDDEN : !devices.length && 'Not recorded'}
      <ul className="mt-1 space-y-1">
        {devices?.map(({ id, first, last, others }) => (
          <li key={id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <code>{id}</code>
            <span className="text-text-secondary">
              last used {formatUnixDateTime(last)}, first {formatUnixDateTime(first)}
            </span>
            {others.length > 0 && <span className="text-text-secondary">Also used by:</span>}
            {others.map((other) => (
              <StaffPlayer key={other} username={other} world={world} />
            ))}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Sanctions({ actions = [] }: { actions?: PlayerSanction[] }) {
  if (!actions.length) return <Empty>None.</Empty>

  return (
    <ul className="space-y-1.5 text-sm">
      {actions.map((action, index) => (
        <li key={index} className="flex flex-wrap gap-x-3">
          <Time date={action.date} />
          <span>
            {[SANCTIONS[action.command], argsText(action.args)].filter(Boolean).join(' · ')}
          </span>
          <span className="text-text-secondary">
            by <StaffPlayer username={action.staff} world={action.world} />, World {action.world}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Time({ date }: { date: number }) {
  return <time className="text-text-secondary">{formatUnixDateTime(date)}</time>
}

function Empty({ children }: { children: string }) {
  return <p className="text-sm text-text-secondary">{children}</p>
}

/** `missing` when this world's data server did not answer for it. */
function Section({
  title,
  missing,
  children,
}: {
  title: string
  missing: boolean
  children: ReactNode
}) {
  return (
    <section>
      <h3 className="mb-2 font-adventure text-sm uppercase tracking-wide text-gold-400">{title}</h3>
      {missing ? (
        <Empty>This world did not answer. It may be offline or not updated yet.</Empty>
      ) : (
        children
      )}
    </section>
  )
}
