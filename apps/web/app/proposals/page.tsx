'use client'

import { useEffect, useState } from 'react'
import { fetchFeed, type FeedItem } from '@/lib/api'
import { CardSkeletonList, ErrorNote } from '@/components/ui'
import { ProposalCard, ActivityCard } from '@/components/cards'
import { MagnifyingGlass, Lightning } from '@phosphor-icons/react'

export default function ProposalsPage() {
  const [items, setItems] = useState<FeedItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [interest, setInterest] = useState('')

  useEffect(() => {
    let alive = true
    navigator.geolocation?.getCurrentPosition(
      async (p) => {
        try {
          const data = await fetchFeed(p.coords.latitude, p.coords.longitude, 10)
          if (alive) setItems(data)
        } catch {
          if (alive) setError('Could not load. Is the API running?')
        }
      },
      () => {
        if (alive) setError('Location needed for nearby feed.')
      },
      { timeout: 8000 },
    )
    return () => {
      alive = false
    }
  }, [])

  const q = interest.trim().toLowerCase()
  const filtered = items?.filter((i) =>
    q ? i.title.toLowerCase().includes(q) : true,
  )
  const proposals = filtered?.filter((i) => i.kind === 'proposal') ?? []
  const activities = filtered?.filter((i) => i.kind === 'activity') ?? []

  return (
    <div className="pt-8">
      <header className="reveal mb-5">
        <h1 className="text-3xl font-bold tracking-tight">Proposals</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Synthesized from shared interests + availability. Claim one to host it.
        </p>
      </header>

      <div className="glass reveal mb-6 flex items-center gap-2 rounded-full px-4 py-0.5" style={{ animationDelay: '60ms' }}>
        <MagnifyingGlass size={17} aria-hidden className="shrink-0 text-zinc-500" />
        <input
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
          placeholder="Filter by interest"
          aria-label="Filter by interest"
          className="min-h-[44px] w-full bg-transparent text-sm outline-none placeholder:text-zinc-500"
        />
      </div>

      {error && <ErrorNote msg={error} />}
      {!items && !error && <CardSkeletonList />}

      {filtered && filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-zinc-400">
          Nothing matches. Clear the filter or check back soon.
        </div>
      )}

      {proposals.length > 0 && (
        <section className="reveal mb-8" style={{ animationDelay: '100ms' }}>
          <h2 className="mb-3 flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <Lightning size={16} weight="fill" aria-hidden className="text-mint-400" />
            Claimable now
          </h2>
          <div className="space-y-4">
            {proposals.map((p) => (
              <ProposalCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}

      {activities.length > 0 && (
        <section className="reveal" style={{ animationDelay: '140ms' }}>
          <h2 className="mb-3 text-[15px] font-semibold tracking-tight">Already live</h2>
          <div className="space-y-4">
            {activities.map((a) => (
              <ActivityCard key={a.id} a={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
