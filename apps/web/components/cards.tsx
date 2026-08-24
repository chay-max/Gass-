import Link from 'next/link'
import { Activity, ActivityProposal } from 'shared'
import {
  Lightning,
  MapPin,
  Clock,
  UsersThree,
  ArrowRight,
} from '@phosphor-icons/react'
import { clock, timeUntil, activityGlyph } from '@/lib/format'

function CapacityDots({ filled, total }: { filled: number; total: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`${filled} of ${total} spots taken`}>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${
            i < filled ? 'bg-mint-400' : 'bg-white/20'
          }`}
        />
      ))}
    </span>
  )
}

export function ProposalCard({ p }: { p: ActivityProposal }) {
  return (
    <div className="bezel press">
      <Link
        href={`/proposals/${p.id}`}
        className="core block p-4 focus-visible:outline-2 focus-visible:outline-iris-400"
      >
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 rounded-full bg-iris-500/15 px-2.5 py-1 text-[11px] font-medium text-iris-200">
            <Lightning size={11} weight="fill" aria-hidden />
            Synthesized
          </span>
          <span className="text-[11px] font-medium tabular-nums text-mint-300">
            {timeUntil(p.startsAt.toISOString())}
          </span>
        </div>

        <h3 className="mt-2.5 flex items-center gap-2 text-base font-semibold leading-snug tracking-tight">
          <span aria-hidden className="text-lg">
            {activityGlyph({ title: p.title })}
          </span>
          {p.title}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-zinc-400">
          <MapPin size={13} weight="regular" aria-hidden className="shrink-0" />
          {p.venueHint ?? 'Venue TBD'}
        </p>

        <div className="mt-3 flex items-center gap-3 text-xs text-zinc-500">
          <span className="flex items-center gap-1 tabular-nums">
            <Clock size={13} aria-hidden />
            {clock(p.startsAt.toISOString())}
          </span>
          <span className="flex items-center gap-1 tabular-nums">
            <UsersThree size={13} aria-hidden />up to {p.capacity}
          </span>
        </div>
      </Link>
    </div>
  )
}

export function ActivityCard({
  a,
}: {
  a: Activity & { joinedCount?: number }
}) {
  const joined = a.joinedCount ?? 0
  const full = joined >= a.capacity
  return (
    <div className="bezel-sm press">
      <Link
        href={`/activities/${a.id}`}
        className="core core-sm block p-4 focus-visible:outline-2 focus-visible:outline-iris-400"
      >
        <div className="flex items-center justify-between">
          <span
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
              full
                ? 'bg-white/10 text-zinc-300'
                : 'bg-mint-500/15 text-mint-300'
            }`}
          >
            {!full && (
              <span aria-hidden className="live-dot h-1.5 w-1.5 rounded-full bg-mint-400" />
            )}
            {full ? 'Full' : 'Live'}
          </span>
          <span className="text-[11px] font-medium tabular-nums text-zinc-400">
            {timeUntil(a.startsAt.toISOString())}
          </span>
        </div>

        <h3 className="mt-2.5 flex items-center gap-2 text-base font-semibold leading-snug tracking-tight">
          <span aria-hidden className="text-lg">
            {activityGlyph(a)}
          </span>
          {a.title}
        </h3>

        <div className="mt-3 flex items-center justify-between">
          <CapacityDots filled={joined} total={a.capacity} />
          <span className="flex items-center gap-1 text-xs font-semibold text-iris-300">
            Join
            <ArrowRight size={13} weight="bold" aria-hidden />
          </span>
        </div>
      </Link>
    </div>
  )
}
