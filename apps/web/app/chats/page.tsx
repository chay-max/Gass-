'use client'

import Link from 'next/link'
import { CardSkeletonList } from '@/components/ui'
import { ChatCircleDots } from '@phosphor-icons/react'

type ActivityRow = {
  id: string
  activity_id?: string
  title: string
  starts_at: string
}

export default function ChatsPage() {
  // ponytail: no /api/my-activities endpoint yet. Add real "my activities" query when auth lands.
  const rows: ActivityRow[] | null = []

  return (
    <div className="pt-8">
      <header className="reveal mb-5">
        <h1 className="text-3xl font-bold tracking-tight">Chats</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Group chats unlock when an activity has 2+ participants.
        </p>
      </header>

      {!rows && <CardSkeletonList />}

      {rows && rows.length === 0 && (
        <div className="reveal rounded-2xl border border-dashed border-white/15 p-8 text-center" style={{ animationDelay: '60ms' }}>
          <ChatCircleDots size={32} aria-hidden className="mx-auto text-zinc-600" />
          <p className="mt-3 text-sm text-zinc-400">No chats yet.</p>
          <Link href="/" className="mt-2 inline-block font-medium text-iris-300">
            Browse the feed →
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {rows?.map((r) => (
          <Link key={r.id} href={`/chats/${r.activity_id ?? r.id}`} className="bezel-sm press block">
            <span className="core core-sm flex items-center justify-between p-4">
              <span className="flex items-center gap-3">
                <span className="glass flex h-10 w-10 items-center justify-center rounded-full text-zinc-300">
                  💬
                </span>
                <span className="font-medium">{r.title}</span>
              </span>
              <span className="text-[11px] tabular-nums text-zinc-500">
                {new Date(r.starts_at).toLocaleDateString()}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
