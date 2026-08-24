import { Activity } from 'shared'

export const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

/** Demo-mode auth: x-user-id header (see lib/auth.ts). */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  const uid = localStorage.getItem('sponty_user_id')
  if (uid) headers['x-user-id'] = uid
  const res = await fetch(`${API}${path}`, { ...init, headers: { ...headers, ...init?.headers } })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { error?: string }).error ?? `http_${res.status}`)
  }
  return res.json()
}

export type FeedItem =
  | ({ kind: 'activity' } & Activity & { joinedCount: number })
  | ({ kind: 'proposal' } & import('shared').ActivityProposal & { targetUserIds?: string[] })

export async function fetchFeed(lat: number, lng: number, radiusKm = 10): Promise<FeedItem[]> {
  return api<FeedItem[]>(`/api/feed?lat=${lat}&lng=${lng}&radius=${radiusKm}`)
}

export function claimProposal(id: string) {
  return api<{ ok: true; activityId: string }>(`/api/proposals/${id}/claim`, { method: 'POST' })
}

export function joinActivity(id: string) {
  return api<{ ok: true }>(`/api/activities/${id}/join`, { method: 'POST' })
}
