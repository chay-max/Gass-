'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { setUserId } from '@/lib/auth'
import { ErrorNote, PrimaryButton, Skeleton } from '@/components/ui'
import { Check, CaretRight } from '@phosphor-icons/react'

type Interest = { id: string; category: string; slug: string; label: string }

const DEMO_USERS = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'Ayu (demo)' },
  { id: '22222222-2222-2222-2222-222222222222', name: 'Bima (demo)' },
  { id: '33333333-3333-3333-3333-333333333333', name: 'Citra (demo)' },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [interests, setInterests] = useState<Interest[] | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [err, setErr] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/interests`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('fail'))))
      .then((d) => setInterests(d))
      .catch(() => setErr('Could not load interests. Is the API running?'))
  }, [])

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function finish() {
    if (selected.size < 3) return setErr('Pick at least 3 interests.')
    setErr(null)
    setSaving(true)

    // ponytail: demo identity reuses seeded demo users. Real signup lands with Supabase Auth (M0).
    try {
      // TODO(M0): persist selected interests to user_interests once auth exists.
      setUserId(DEMO_USERS[0].id)
      router.push('/')
    } catch {
      setErr('Could not start session.')
      setSaving(false)
    }
  }

  const byCategory = new Map<string, Interest[]>()
  interests?.forEach((i) => {
    const list = byCategory.get(i.category) ?? []
    list.push(i)
    byCategory.set(i.category, list)
  })

  const ready = selected.size >= 3

  return (
    <div className="pt-8">
      <header className="reveal mb-6">
        <h1 className="text-3xl font-bold tracking-tight">What do you love doing?</h1>
        <p className="mt-2 flex items-center gap-2 text-sm text-zinc-400">
          <span
            className={`tabular-nums transition-colors ${ready ? 'font-semibold text-mint-300' : 'font-semibold text-iris-300'}`}
            aria-live="polite"
          >
            {selected.size}
          </span>
          of 3+ picked. We synthesize hangouts from these.
        </p>
        {/* progress hairline */}
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              ready ? 'bg-mint-400' : 'bg-iris-400'
            }`}
            style={{ width: `${Math.min(100, (selected.size / 3) * 100)}%` }}
          />
        </div>
      </header>

      {err && <ErrorNote msg={err} />}
      {!interests && !err && (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-24 rounded-full" />
          ))}
        </div>
      )}

      {[...byCategory.entries()].map(([cat, items]) => (
        <section key={cat} className="reveal mb-5" style={{ animationDelay: '60ms' }}>
          <h2 className="mb-2.5 flex items-center justify-between text-[13px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
            {cat}
            <CaretRight size={14} aria-hidden className="text-zinc-700" />
          </h2>
          <div className="flex flex-wrap gap-2">
            {items.map((i) => {
              const on = selected.has(i.id)
              return (
                <button
                  key={i.id}
                  onClick={() => toggle(i.id)}
                  aria-pressed={on}
                  className={`press glass flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-sm ${
                    on ? '!bg-iris-500/30 text-white shadow-[inset_0_0_0_1px_rgb(255_160_82/0.6)]' : 'text-zinc-300'
                  }`}
                >
                  {on && <Check size={14} weight="bold" aria-hidden className="text-iris-200" />}
                  {i.label}
                </button>
              )
            })}
          </div>
        </section>
      ))}

      <div className="sticky bottom-[92px] z-20 pt-2 pb-1">
        <PrimaryButton onClick={finish} loading={saving} disabled={!ready}>
          {ready ? "Let's go" : `Pick ${3 - selected.size} more`}
        </PrimaryButton>
      </div>

      <section className="mb-4 mt-6 rounded-2xl border border-dashed border-white/15 p-4 text-xs text-zinc-400">
        <p className="mb-2.5 font-medium">Demo mode — act as a seeded user:</p>
        <div className="flex flex-wrap gap-2">
          {DEMO_USERS.map((u) => (
            <button
              key={u.id}
              onClick={() => {
                setUserId(u.id)
                router.push('/')
              }}
              className="glass press min-h-[44px] rounded-full px-3.5 text-zinc-200"
            >
              {u.name}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
