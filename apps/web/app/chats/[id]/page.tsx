'use client'

import { use, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import { getUserId } from '@/lib/auth'
import { Skeleton } from '@/components/ui'
import { ArrowLeft, PaperPlaneTilt } from '@phosphor-icons/react'

type Message = { id: string; sender_id: string; body: string; created_at: string }

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

/**
 * ponytail: realtime via Supabase channel `activity:{id}` + RLS-gated messages table.
 * Send path posts straight to Supabase (RLS enforces participant+joined). Swap to Express
 * relay if server-side membership validation becomes necessary.
 */
export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [messages, setMessages] = useState<Message[] | null>(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const uid = typeof window !== 'undefined' ? getUserId() : null

  useEffect(() => {
    if (!SB_URL || !SB_KEY) return
    const sb = createClient(SB_URL, SB_KEY)
    let alive = true

    sb.from('messages')
      .select('id, sender_id, body, created_at')
      .eq('activity_id', id)
      .order('created_at', { ascending: true })
      .limit(200)
      .then(({ data }) => alive && setMessages((data as Message[]) ?? []))

    const channel = sb
      .channel(`activity:${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `activity_id=eq.${id}` },
        (payload) => setMessages((m) => [...(m ?? []), payload.new as Message]),
      )
      .subscribe()

    return () => {
      alive = false
      sb.removeChannel(channel)
    }
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const body = text.trim()
    if (!body || !uid) return
    setSending(true)
    try {
      const sb = createClient(SB_URL, SB_KEY)
      await sb.from('messages').insert({ activity_id: id, sender_id: uid, body })
      setText('')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col pt-6">
      <header className="mb-3 flex items-center gap-3">
        <Link
          href="/chats"
          className="glass press flex h-11 w-11 items-center justify-center rounded-full text-zinc-300"
          aria-label="Back to chats"
        >
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div>
          <h1 className="text-base font-bold tracking-tight">Group chat</h1>
          <p className="text-[11px] text-mint-300">
            <span aria-hidden className="live-dot mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-mint-400" />
            realtime
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto pb-4">
        {!messages && <Skeleton className="h-20 w-full" />}
        {messages?.length === 0 && (
          <p className="pt-10 text-center text-sm text-zinc-500">Say hi 👋</p>
        )}
        {messages?.map((m) => {
          const mine = m.sender_id === uid
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] ${
                  mine
                    ? 'rounded-br-md bg-gradient-to-b from-iris-400 to-iris-600 text-white'
                    : 'glass rounded-bl-md text-zinc-100'
                }`}
              >
                {!mine && (
                  <p className="mb-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500">
                    {m.sender_id.slice(0, 8)}
                  </p>
                )}
                {m.body}
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="sticky bottom-[84px] flex gap-2 py-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={uid ? 'Message' : 'Sign in to chat'}
          aria-label="Message"
          className="glass min-h-[48px] flex-1 rounded-full px-5 text-sm outline-none placeholder:text-zinc-500 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-iris-400/60"
        />
        <button
          type="submit"
          disabled={!uid || sending || !text.trim()}
          aria-label="Send"
          className="press flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-iris-400 to-iris-600 text-white shadow-lg shadow-iris-600/40 disabled:opacity-50"
        >
          <PaperPlaneTilt size={20} weight="fill" aria-hidden />
        </button>
      </form>
    </div>
  )
}
