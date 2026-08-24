'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { fetchFeed, type FeedItem } from '@/lib/api'
import { useUser } from '@/lib/auth'
import { CardSkeletonList, ErrorNote, SectionHead } from '@/components/ui'
import { ProposalCard, ActivityCard } from '@/components/cards'
import {
  Sparkle,
  UserCircle,
  ArrowRight,
  Plus,
  Broadcast,
} from '@phosphor-icons/react'

export default function HomePage() {
  const { userId } = useUser()
  const [items, setItems] = useState<FeedItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    const load = async (lat: number, lng: number) => {
      try {
        const data = await fetchFeed(lat, lng)
        if (alive) setItems(data)
      } catch {
        if (alive) setError('Could not load feed. Is the API running?')
      }
    }
    navigator.geolocation?.getCurrentPosition(
      (p) => load(p.coords.latitude, p.coords.longitude),
      () => load(0, 0),
      { timeout: 8000 },
    )
    return () => {
      alive = false
    }
  }, [])

  const proposals = items?.filter((i) => i.kind === 'proposal') ?? []
  const activities = items?.filter((i) => i.kind === 'activity') ?? []

  return (
    <div className="pt-8">
      <header className="reveal mb-7 flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
            Today near you
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Gass?</h1>
        </div>
        <Link
          href="/profile"
          aria-label="Profile"
          className="glass press flex h-11 w-11 items-center justify-center rounded-full text-zinc-300"
        >
          <UserCircle size={24} weight={userId ? 'fill' : 'regular'} />
        </Link>
      </header>

      {!userId && (
        <Link
          href="/onboarding"
          className="bezel press reveal mb-7 block"
          style={{ animationDelay: '60ms' }}
        >
          <span className="core flex items-center justify-between p-4">
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-iris-500/20 text-iris-300">
                <Sparkle size={20} weight="fill" />
              </span>
              <span>
                <span className="block text-sm font-semibold">Set up your interests</span>
                <span className="block text-xs text-zinc-400">
                  Pick 3+ so we can synthesize hangouts for you.
                </span>
              </span>
            </span>
            <ArrowRight size={18} weight="bold" aria-hidden className="text-iris-300" />
          </span>
        </Link>
      )}

      {error && <ErrorNote msg={error} />}
      {!items && !error && <CardSkeletonList />}

      {proposals.length > 0 && (
        <section className="reveal mb-8" style={{ animationDelay: '80ms' }}>
          <SectionHead>
            <Broadcast size={16} weight="fill" aria-hidden className="text-mint-400" />
            Synthesized for you
          </SectionHead>
          <div className="space-y-4">
            {proposals.map((p) => (
              <ProposalCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}

      <section className="reveal" style={{ animationDelay: '120ms' }}>
        <SectionHead>Live activities</SectionHead>
        {activities.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-zinc-400">
            Nothing live yet.
            <Link
              href="/host"
              className="mt-2 flex items-center justify-center gap-1 font-medium text-iris-300"
            >
              <Plus size={14} weight="bold" aria-hidden /> Host the first one
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((a) => (
              <ActivityCard key={a.id} a={a} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
