'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, joinActivity } from '@/lib/api'
import { getUserId } from '@/lib/auth'
import { clock, timeUntil, activityGlyph } from '@/lib/format'
import { ErrorNote, PrimaryButton, Skeleton } from '@/components/ui'
import {
  ArrowLeft,
  Clock,
  UsersThree,
  CheckCircle,
  Crown,
} from '@phosphor-icons/react'

type ActivityRow = {
  id: string
  host_id: string
  title: string
  note: string | null
  starts_at: string
  expires_at: string
  capacity: number
  status: string
}

export default function ActivityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [a, setA] = useState<ActivityRow | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [joining, setJoining] = useState(false)
  const [joined, setJoined] = useState(false)

  useEffect(() => {
    let alive = true
    api<{ kind: string; id: string }[]>('/api/feed?lat=0&lng=0')
      .then((rows) => {
        const row = rows.find((r) => r.kind === 'activity' && r.id === id)
        if (row && alive) setA(row as unknown as ActivityRow)
        else if (alive) setErr('Activity not found or no longer live.')
      })
      .catch(() => {
        if (alive) setErr('Could not load. Is the API running?')
      })
    return () => {
      alive = false
    }
  }, [id])

  async function join() {
    const uid = getUserId()
    if (!uid) {
      router.push('/onboarding')
      return
    }
    setJoining(true)
    try {
      await joinActivity(id)
      setJoined(true)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'join_failed'
      if (msg === 'already_joined' || msg === 'already_requested') setJoined(true)
      else setErr(msg === 'full' ? 'Sorry, this one just filled up.' : msg)
    } finally {
      setJoining(false)
    }
  }

  return (
    <div className="pt-8">
      <button
        onClick={() => history.back()}
        className="glass press mb-5 flex h-11 w-11 items-center justify-center rounded-full text-zinc-300"
        aria-label="Back"
      >
        <ArrowLeft size={20} aria-hidden />
      </button>

      {!a && !err && <Skeleton className="mt-2 h-72 w-full" />}
      {err && <ErrorNote msg={err} />}

      {a && (
        <article className="bezel reveal mt-2">
          <div className="core p-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-500/15 px-2.5 py-1 text-[11px] font-medium capitalize text-mint-300">
              {!['full', 'done', 'cancelled'].includes(a.status) && (
                <span aria-hidden className="live-dot h-1.5 w-1.5 rounded-full bg-mint-400" />
              )}
              {a.status}
            </span>

            <h1 className="mt-3 flex items-start gap-3 text-[26px] font-bold leading-tight tracking-tight">
              <span aria-hidden>{activityGlyph(a)}</span>
              {a.title}
            </h1>

            <dl className="mt-4 space-y-2.5 text-sm text-zinc-300">
              <dt className="sr-only">Details</dt>
              <dd className="flex items-center gap-2.5 tabular-nums">
                <Clock size={16} aria-hidden className="shrink-0 text-iris-300" />
                {clock(a.starts_at)} · starts {timeUntil(a.starts_at)}
              </dd>
              <dd className="flex items-center gap-2.5 tabular-nums">
                <UsersThree size={16} aria-hidden className="shrink-0 text-iris-300" />
                Capacity {a.capacity}
              </dd>
              {a.note && (
                <dd className="flex items-center gap-2.5">
                  <span aria-hidden className="text-base leading-none">📍</span>
                  {a.note}
                </dd>
              )}
            </dl>

            <div className="mt-5">
              {joined ? (
                <p className="flex items-center justify-center gap-2 rounded-full bg-mint-500/12 px-4 py-3 text-center text-sm font-medium text-mint-300">
                  <CheckCircle size={18} weight="fill" aria-hidden />
                  You&apos;re in. Chat unlocks at 2+ participants.
                </p>
              ) : a.host_id === getUserId() ? (
                <p className="flex items-center justify-center gap-2 rounded-full bg-iris-500/12 px-4 py-3 text-center text-sm font-medium text-iris-200">
                  <Crown size={18} weight="fill" aria-hidden />
                  You host this activity.
                </p>
              ) : (
                <PrimaryButton onClick={join} loading={joining}>
                  Join activity
                </PrimaryButton>
              )}
            </div>
          </div>
        </article>
      )}
    </div>
  )
}
