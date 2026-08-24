'use client'

import { useEffect, useState } from 'react'

const KEY = 'sponty_user_id'

export function getUserId(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(KEY)
}

export function setUserId(id: string | null) {
  if (!id) localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, id)
  document.cookie = `sponty_user_id=${id ?? ''}; path=/; max-age=${60 * 60 * 24 * 30}`
}

/**
 * ponytail: demo-mode auth shim — x-user-id header + localStorage, no Supabase Auth yet.
 * Ceiling: swap to supabase.auth.getSession() when M0 auth lands; header shim dies then.
 */
export function useUser() {
  const [userId, setUId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setUId(getUserId())
    setLoading(false)
  }, [])
  return { userId, loading, signOut: () => setUserId(null) }
}
