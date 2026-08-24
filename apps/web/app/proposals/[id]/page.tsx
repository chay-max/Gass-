'use client'

import { use, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { claimProposal } from '@/lib/api'
import { getUserId } from '@/lib/auth'
import { clock, timeUntil, activityGlyph } from '@/lib/format'
import { ErrorNote, PrimaryButton, Skeleton } from '@/components/ui'
import {
  ArrowLeft,
  MapPin,
  Clock,
  UsersThree,
  Hourglass,
  Lightning,
} from '@phosphor-icons/react'

type ProposalRow = {
  id: string
  title: string
  venue_hint: string | null
  starts_at: string
  expires_at: string
  capacity: number
  target_user_ids: string[]
}

export default function ProposalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [p, setP] = useState<ProposalRow | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [claiming, setClaiming] = useState(false)

  useEffect(() => {
    let alive = true
    fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/proposals/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('not_found'))))
      .then((d) => alive && setP(d))
      .catch(() => alive && setErr('Proposal not found or already claimed/expired.'))
    return () => {
      alive = false
    }
  }, [id])

  async function claim() {
    const uid = getUserId()
    if (!uid) {
      router.push('/onboarding')
      return
    }
    setClaiming(true)
    try {
      const res = await claimProposal(id)
      router.push(`/activities/${res.activityId}`)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'claim_failed')
      setClaiming(false)
    }
  }

  return (
    <div className="pt-8">
      <Link
        href="/proposals"
        className="glass press mb-5 inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-300"
        aria-label="Back to proposals"
      >
        <ArrowLeft size={20} aria-hidden />
      </Link>

      {!p && !err && <Skeleton className="mt-2 h-72 w-full" />}
      {err && <ErrorNote msg={err} />}

      {p && (
        <article className="bezel reveal mt-2">
          <div className="core p-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-iris-500/15 px-2.5 py-1 text-[11px] font-medium text-iris-200">
              <Lightning size={11} weight="fill" aria-hidden />
              Synthesized proposal
            </span>

            <h1 className="mt-3 flex items-start gap-3 text-[26px] font-bold leading-tight tracking-tight">
              <span aria-hidden>{activityGlyph({ title: p.title })}</span>
              {p.title}
            </h1>

            <dl className="mt-4 space-y-2.5 text-sm text-zinc-300">
              <dt className="sr-only">Details</dt>
              <dd className="flex items-center gap-2.5">
                <MapPin size={16} aria-hidden className="shrink-0 text-iris-300" />
                {p.venue_hint ?? 'Venue TBD'}
              </dd>
              <dd className="flex items-center gap-2.5 tabular-nums">
                <Clock size={16} aria-hidden className="shrink-0 text-iris-300" />
                {clock(p.starts_at)} · starts {timeUntil(p.starts_at)}
              </dd>
              <dd className="flex items-center gap-2.5 tabular-nums">
                <UsersThree size={16} aria-hidden className="shrink-0 text-iris-300" />
                Capacity {p.capacity}
              </dd>
              <dd className="flex items-center gap-2.5 tabular-nums">
                <Hourglass size={16} aria-hidden className="shrink-0 text-ember-400" />
                Expires {clock(p.expires_at)} if unclaimed
              </dd>
            </dl>

            <p className="mt-4 text-xs leading-relaxed text-zinc-400">
              One tap claims this proposal and makes you the host. A group chat opens and
              matched users nearby get notified.
            </p>

            <div className="mt-5">
              <PrimaryButton onClick={claim} loading={claiming}>
                <Lightning size={18} weight="bold" aria-hidden />
                Claim and host
              </PrimaryButton>
            </div>
          </div>
        </article>
      )}
    </div>
  )
}
