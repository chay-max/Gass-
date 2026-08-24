'use client'

import Link from 'next/link'
import { useUser } from '@/lib/auth'
import { SignOut, PencilSimple, Crown } from '@phosphor-icons/react'

export default function ProfilePage() {
  const { userId, signOut } = useUser()

  return (
    <div className="pt-8">
      <h1 className="reveal mb-5 text-3xl font-bold tracking-tight">Profile</h1>

      {userId ? (
        <>
          <div className="bezel reveal">
            <div className="core p-4">
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-iris-400 to-iris-600 text-lg font-bold text-white"
                >
                  {userId.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <p className="font-semibold tracking-tight">{userId.slice(0, 8)}…</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-mint-300">
                    <Crown size={13} weight="fill" aria-hidden />
                    Rep score 50 · New
                  </p>
                </div>
              </div>
              {/* ponytail: profile edit + photo upload when Supabase Auth + Storage land (M0/M1). */}
            </div>
          </div>

          <nav className="mt-5 space-y-3 text-sm">
            <Link href="/onboarding" className="bezel-sm press block">
              <span className="core core-sm flex items-center justify-between px-4 py-3.5">
                Edit interests
                <PencilSimple size={17} aria-hidden className="text-zinc-400" />
              </span>
            </Link>
            <button onClick={signOut} className="press block w-full text-left">
              <span className="flex min-h-[52px] items-center justify-between rounded-2xl bg-rose-glow/10 px-4 py-3.5 text-rose-200 shadow-[inset_0_0_0_1px_rgb(255_92_122/0.22)]">
                Sign out
                <SignOut size={17} aria-hidden />
              </span>
            </button>
          </nav>
        </>
      ) : (
        <div className="reveal rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-zinc-400">
          Not signed in.
          <Link href="/onboarding" className="mt-2 block font-medium text-iris-300">
            Get started →
          </Link>
        </div>
      )}

      <footer className="mt-10 text-center text-[11px] leading-relaxed text-zinc-600">
        Sponty · Public meeting spots only. Meet safe.
      </footer>
    </div>
  )
}
