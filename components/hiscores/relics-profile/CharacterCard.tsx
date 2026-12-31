'use client'

import { Info, Pause, Play, RotateCw, Shield } from 'lucide-react'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'

import { ClanBadgePill } from '@/components/clans/ClanBadgePill'
import { Crown } from '@/components/players/Crown'
import { GameModeBadges } from '@/components/players/GameModeBadges'
import { IronBadge } from '@/components/players/IronBadge'
import { characterModeText } from '@/data/game-modes'
import { helmFor } from '@/data/ironman'
import { RSCAvatar, type PlayerAppearance } from '@/lib/avatar'
import { COLLECTOR_RANKS } from '@/lib/constants'
import type { DiarySummary, GameMode, PlayerClanBadge, PlayerCollectionLog } from '@/lib/types'
import { cn, formatNumber, formatUsername } from '@/lib/utils'

import { formatDuration, formatFullDate, formatRelativeTime } from './helpers'

const TURNTABLE_ANGLES = [1, 3, 5, 7, 9, 11, 13] as const

const emptySubscribe = () => () => {}

function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface CharacterCardProps {
  username: string
  world?: number
  worldName: string
  staffRank: number
  accountMode: number
  gameMode: GameMode | null | undefined
  clan?: PlayerClanBadge | null
  diaries: DiarySummary | null
  collection: PlayerCollectionLog | null
  votes: number | null
  appearance: PlayerAppearance | null
  createdAt?: number
  lastLogin?: number
  timePlayed?: number
}

export function CharacterCard({
  username,
  world,
  worldName,
  staffRank,
  accountMode,
  gameMode,
  clan,
  diaries,
  collection,
  votes,
  appearance,
  createdAt,
  lastLogin,
  timePlayed,
}: CharacterCardProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  )
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )

  const [manualPlay, setManualPlay] = useState<boolean | null>(null)
  const isAnimating = manualPlay ?? !reducedMotion
  const [angleIndex, setAngleIndex] = useState(0)
  const [avatarReady, setAvatarReady] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)

  const canvasHostRef = useRef<HTMLDivElement>(null)
  const frameCacheRef = useRef<Map<number, HTMLCanvasElement>>(new Map())
  const infoTriggerRef = useRef<HTMLButtonElement>(null)
  const infoPopoverRef = useRef<HTMLDivElement>(null)
  const popoverId = useId()

  const activeAngle = TURNTABLE_ANGLES[angleIndex % TURNTABLE_ANGLES.length]

  useEffect(() => {
    frameCacheRef.current.clear()
    if (!appearance) return

    let cancelled = false

    const renderFrame = async (angle: number) => {
      const cached = frameCacheRef.current.get(angle)
      if (cached) return cached
      const canvas = await RSCAvatar.player({ ...appearance, angle, scale: 2 })
      if (!cancelled) {
        frameCacheRef.current.set(angle, canvas)
      }
      return canvas
    }

    // Load resting front frame immediately, then warm turntable angles in background
    renderFrame(TURNTABLE_ANGLES[0])
      .then((canvas) => {
        if (cancelled || !canvasHostRef.current) return
        canvasHostRef.current.replaceChildren(canvas)
        setAvatarReady(true)

        return Promise.all(
          TURNTABLE_ANGLES.slice(1).map((ang) => renderFrame(ang)),
        )
      })
      .catch(() => {
        if (!cancelled) setAvatarReady(false)
      })

    return () => {
      cancelled = true
    }
  }, [appearance])

  useEffect(() => {
    if (!appearance) return
    let cancelled = false

    const existing = frameCacheRef.current.get(activeAngle)
    if (existing && canvasHostRef.current) {
      canvasHostRef.current.replaceChildren(existing)
      return
    }

    RSCAvatar.player({ ...appearance, angle: activeAngle, scale: 2 })
      .then((canvas) => {
        if (cancelled || !canvasHostRef.current) return
        frameCacheRef.current.set(activeAngle, canvas)
        canvasHostRef.current.replaceChildren(canvas)
        setAvatarReady(true)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [appearance, activeAngle])

  useEffect(() => {
    if (!isAnimating || !appearance) return
    const timer = window.setInterval(() => {
      setAngleIndex((prev) => (prev + 1) % TURNTABLE_ANGLES.length)
    }, 850)
    return () => window.clearInterval(timer)
  }, [isAnimating, appearance])

  useEffect(() => {
    if (!infoOpen) return

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInfoOpen(false)
        infoTriggerRef.current?.focus()
      }
    }

    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (
        infoPopoverRef.current?.contains(target) ||
        infoTriggerRef.current?.contains(target)
      ) {
        return
      }
      setInfoOpen(false)
    }

    window.addEventListener('keydown', handleKey)
    window.addEventListener('mousedown', handleClick)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('mousedown', handleClick)
    }
  }, [infoOpen])

  const collectorRank = COLLECTOR_RANKS[collection?.collectorRank ?? -1]
  const helm = helmFor(accountMode, diaries?.temper)
  const modeLabel = characterModeText(accountMode, gameMode)

  return (
    <section
      aria-label={`${formatUsername(username)} character showcase`}
      className="ror-panel relative flex h-[358px] w-full max-w-[340px] flex-col justify-between p-3 sm:w-[276px]"
    >
      <div className="relative z-10 flex flex-col items-center pt-1 text-center">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <Crown rank={staffRank} className="h-[18px] w-[21px] drop-shadow" />
          <IronBadge
            accountMode={accountMode}
            temper={diaries?.temper}
            className="h-[20px] w-[16px]"
          />
          <GameModeBadges gameMode={gameMode} height={17} />
          <h1 className="font-adventure text-2xl font-bold tracking-wide text-[#eae6dd] ror-text-shadow">
            {formatUsername(username)}
          </h1>
        </div>
        {clan ? (
          <div className="mt-1 flex justify-center">
            <ClanBadgePill clan={clan} world={world} compact />
          </div>
        ) : null}

        {(collection?.title || collectorRank) && (
          <p className="mt-1 text-xs font-medium tracking-wide text-[#ff981f] ror-text-shadow-sm">
            {collection?.title
              ? collection.title
              : `${collectorRank} Collector`}
          </p>
        )}
      </div>

      <div className="relative flex flex-1 items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 h-7 w-28 rounded-full opacity-75"
          style={{
            background:
              'radial-gradient(closest-side, rgba(0,0,0,0.65), rgba(0,0,0,0))',
          }}
        />
        <button
          type="button"
          onClick={() =>
            setAngleIndex((prev) => (prev + 1) % TURNTABLE_ANGLES.length)
          }
          title="Click to rotate character"
          aria-label="Rotate character sprite"
          className="relative z-10 flex min-h-[230px] min-w-[172px] cursor-pointer items-center justify-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ff981f]"
        >
          {/* Ref-only container: React renders zero children inside this host */}
          <div ref={canvasHostRef} className="[image-rendering:pixelated]" />
          {!avatarReady && mounted && (
            <span className="pointer-events-none absolute text-xs text-[#807b72]">
              {appearance ? 'Rendering sprite...' : 'Avatar unavailable'}
            </span>
          )}
        </button>
      </div>

      <div className="relative z-20 flex items-end justify-between gap-2">
        <div className="relative flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setManualPlay(!isAnimating)}
            aria-label={isAnimating ? 'Pause rotation' : 'Play rotation'}
            title={isAnimating ? 'Pause rotation' : 'Play rotation'}
            className="ror-btn flex h-7 w-7 cursor-pointer items-center justify-center text-[#ff981f]"
          >
            {isAnimating ? (
              <Pause className="size-3.5" />
            ) : (
              <Play className="size-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setAngleIndex((prev) => (prev + 1) % TURNTABLE_ANGLES.length)
            }
            aria-label="Step rotation"
            title="Rotate sprite"
            className="ror-btn flex h-7 w-7 cursor-pointer items-center justify-center text-[#ff981f]"
          >
            <RotateCw className="size-3.5" />
          </button>

          <button
            ref={infoTriggerRef}
            type="button"
            aria-expanded={infoOpen}
            aria-controls={popoverId}
            aria-label="Account info and timestamps"
            title="Account info"
            onClick={() => setInfoOpen((v) => !v)}
            className={cn(
              'ror-btn flex h-7 w-7 cursor-pointer items-center justify-center text-[#ff981f]',
              infoOpen && 'border-[#ff981f] brightness-125',
            )}
          >
            <Info className="size-3.5" />
          </button>

          {infoOpen && (
            <div
              ref={infoPopoverRef}
              id={popoverId}
              role="dialog"
              aria-label="Character timestamps and account info"
              className="ror-popover-card absolute bottom-9 left-0 z-50 w-[264px] rounded-md border border-[#4f483d] bg-[#1e1c19] p-2.5 text-xs"
            >
              <InfoRow
                label="Created"
                value={createdAt ? formatFullDate(createdAt) : 'Unknown'}
                muted={!createdAt}
              />
              <div className="my-1.5 h-px bg-white/10" />
              <InfoRow
                label="Updated"
                value={lastLogin ? formatRelativeTime(lastLogin) : 'Unknown'}
                muted={!lastLogin}
              />
              {timePlayed ? (
                <>
                  <div className="my-1.5 h-px bg-white/10" />
                  <InfoRow
                    label="Time Played"
                    value={formatDuration(timePlayed)}
                  />
                </>
              ) : null}
              <div className="my-1.5 h-px bg-white/10" />
              <InfoRow label="World" value={worldName} />
              <div className="my-1.5 h-px bg-white/10" />
              <InfoRow label="Account" value={modeLabel} />
              {votes !== null && votes !== undefined && (
                <>
                  <div className="my-1.5 h-px bg-white/10" />
                  <InfoRow label="Toplist Votes" value={formatNumber(votes)} />
                </>
              )}
              {helm && (
                <>
                  <div className="my-1.5 h-px bg-white/10" />
                  <InfoRow
                    label="Helm Temper"
                    value={`${helm.metal.charAt(0).toUpperCase() + helm.metal.slice(1)} (${diaries?.temper ?? 0}/4)`}
                  />
                </>
              )}
            </div>
          )}
        </div>

        {(diaries?.capeClaimed || collectorRank) && (
          <div className="flex items-center gap-1 rounded border border-[#4a4339] bg-black/50 px-2 py-0.5 text-[11px] font-medium text-[#d8c9a3] ror-text-shadow-sm">
            <Shield className="size-3 text-[#f7eb3c]" />
            <span>
              {diaries?.capeClaimed
                ? 'Diary Cape'
                : `${collectorRank} Collector`}
            </span>
          </div>
        )}
      </div>
    </section>
  )
}

function InfoRow({
  label,
  value,
  muted = false,
}: {
  label: string
  value: string
  muted?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="font-semibold text-[#eae6dd]">{label}</span>
      <span
        className={cn(
          'text-right font-semibold',
          muted ? 'text-[#807b72] italic' : 'text-[#f0c674]',
        )}
      >
        {value}
      </span>
    </div>
  )
}
