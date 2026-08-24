'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { getUserId } from '@/lib/auth'
import { ErrorNote, PrimaryButton } from '@/components/ui'
import { ShieldCheck, Sparkle } from '@phosphor-icons/react'

type Interest = { id: string; category: string; slug: string; label: string }

export default function HostPage() {
  const router = useRouter()
  const [interests, setInterests] = useState<Interest[]>([])
  const [form, setForm] = useState({
    interestId: '',
    title: '',
    note: '',
    startsInHours: '3',
    capacity: '6',
    autoAccept: true,
  })
  const [err, setErr] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/interests`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setInterests(d))
      .catch(() => {})
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const uid = getUserId()
    if (!uid) return router.push('/onboarding')
    if (!form.interestId || !form.title) return setErr('Pick an interest and give it a title.')

    setErr(null)
    setSubmitting(true)
    try {
      const pos = await new Promise<GeolocationPosition | null>((res) =>
        navigator.geolocation?.getCurrentPosition(res, () => res(null), { timeout: 8000 }),
      )
      const startsAt = new Date(Date.now() + Number(form.startsInHours) * 3600_000)
      const expiresAt = new Date(startsAt.getTime() + 4 * 3600_000)
      await api('/api/activities', {
        method: 'POST',
        body: JSON.stringify({
          interest_id: form.interestId,
          title: form.title,
          note: form.note || null,
          geog: pos
            ? `POINT(${pos.coords.longitude} ${pos.coords.latitude})`
            : null,
          starts_at: startsAt.toISOString(),
          expires_at: expiresAt.toISOString(),
          capacity: Number(form.capacity),
          auto_accept: form.autoAccept,
        }),
      })
      router.push('/')
    } catch (e2) {
      const msg = e2 instanceof Error ? e2.message : 'error'
      setErr(
        msg === 'phone_verified_required_to_post'
          ? 'Phone verification required to host. Verify in Profile.'
          : 'Could not create activity.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const input =
    'glass min-h-[48px] w-full rounded-2xl px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-iris-400/60'

  return (
    <div className="pt-8">
      <header className="reveal mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Host an activity</h1>
        <p className="mt-2 flex items-start gap-1.5 text-sm leading-relaxed text-zinc-400">
          <ShieldCheck size={16} weight="fill" aria-hidden className="mt-0.5 shrink-0 text-mint-400" />
          Manual posting needs phone verification (anti-spam). Claiming a synthesized proposal doesn&apos;t.
        </p>
      </header>

      <form onSubmit={submit} className="reveal space-y-3" style={{ animationDelay: '60ms' }}>
        <select
          value={form.interestId}
          onChange={(e) => setForm({ ...form, interestId: e.target.value })}
          className={`${input} appearance-none`}
          aria-label="Interest"
        >
          <option value="" className="bg-elev">Pick an interest</option>
          {interests.map((i) => (
            <option key={i.id} value={i.id} className="bg-elev">
              {i.category} · {i.label}
            </option>
          ))}
        </select>

        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder='Title, e.g. "Futsal 5v5"'
          maxLength={120}
          className={input}
          aria-label="Title"
        />
        <input
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          placeholder="Venue / note (public place only)"
          maxLength={200}
          className={input}
          aria-label="Note"
        />

        <div className="flex gap-3">
          <label className="flex-1 text-xs text-zinc-400">
            Starts in (hours)
            <input
              type="number"
              min={1}
              max={6}
              value={form.startsInHours}
              onChange={(e) => setForm({ ...form, startsInHours: e.target.value })}
              className={`${input} mt-1.5`}
            />
          </label>
          <label className="flex-1 text-xs text-zinc-400">
            Capacity (2–8)
            <input
              type="number"
              min={2}
              max={8}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className={`${input} mt-1.5`}
            />
          </label>
        </div>

        <label className="glass flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm">
          Auto-accept join requests
          <input
            type="checkbox"
            checked={form.autoAccept}
            onChange={(e) => setForm({ ...form, autoAccept: e.target.checked })}
            className="relative h-6 w-10 appearance-none rounded-full bg-white/20 transition-colors before:absolute before:left-0.5 before:top-0.5 before:h-5 before:w-5 before:rounded-full before:bg-white before:shadow before:transition-transform checked:bg-iris-500 checked:before:translate-x-4"
          />
        </label>

        {err && <ErrorNote msg={err} />}

        <PrimaryButton type="submit" loading={submitting}>
          <Sparkle size={18} weight="fill" aria-hidden />
          Post activity
        </PrimaryButton>
      </form>
    </div>
  )
}
