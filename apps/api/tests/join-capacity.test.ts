import { describe, it, expect } from 'vitest'

/**
 * Join capacity edge cases — pure-logic simulation.
 * PRD §4: capacity 2–8; auto_accept default OFF.
 * Edge cases: full, duplicate request, rejoin after no_show, auto_accept full.
 */

interface Activity {
  capacity: number
  autoAccept: boolean
  status: 'live' | 'full' | 'done'
}

interface Participant {
  activityId: string
  userId: string
  state: 'requested' | 'joined' | 'checked_in' | 'no_show' | 'left'
}

/**
 * Pure-logic join simulation mirroring joinActivity() in join.ts.
 */
function tryJoin(
  activity: Activity,
  existing: Participant | null,
  filled: number,
): { ok: boolean; reason?: string; state?: string } {
  if (activity.status !== 'live') return { ok: false, reason: 'activity_not_found' }
  if (existing) {
    if (existing.state === 'joined' || existing.state === 'checked_in') {
      return { ok: false, reason: 'already_joined' }
    }
    if (existing.state === 'requested') {
      return { ok: false, reason: 'already_requested' }
    }
    // no_show or left — allows rejoining
  }
  if (activity.autoAccept && filled >= activity.capacity) {
    return { ok: false, reason: 'capacity_full' }
  }
  const initialState = activity.autoAccept ? 'joined' : 'requested'
  return { ok: true, state: initialState }
}

describe('join capacity edge cases', () => {
  it('auto_accept off → user becomes requested, not joined', () => {
    const result = tryJoin({ capacity: 6, autoAccept: false, status: 'live' }, null, 0)
    expect(result.ok).toBe(true)
    expect(result.state).toBe('requested')
  })

  it('auto_accept on → user becomes joined immediately', () => {
    const result = tryJoin({ capacity: 6, autoAccept: true, status: 'live' }, null, 0)
    expect(result.ok).toBe(true)
    expect(result.state).toBe('joined')
  })

  it('capacity reached with auto_accept → rejected', () => {
    const result = tryJoin(
      { capacity: 2, autoAccept: true, status: 'live' },
      null,
      2,
    )
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('capacity_full')
  })

  it('duplicate join attempt → already_joined', () => {
    const result = tryJoin(
      { capacity: 6, autoAccept: false, status: 'live' },
      { activityId: 'a1', userId: 'u1', state: 'joined' },
      1,
    )
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('already_joined')
  })

  it('duplicate request → already_requested', () => {
    const result = tryJoin(
      { capacity: 6, autoAccept: false, status: 'live' },
      { activityId: 'a1', userId: 'u1', state: 'requested' },
      0,
    )
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('already_requested')
  })

  it('rejoin after no_show is allowed', () => {
    const result = tryJoin(
      { capacity: 6, autoAccept: false, status: 'live' },
      { activityId: 'a1', userId: 'u1', state: 'no_show' },
      0,
    )
    expect(result.ok).toBe(true)
    expect(result.state).toBe('requested')
  })

  it('rejoin after left is allowed', () => {
    const result = tryJoin(
      { capacity: 6, autoAccept: false, status: 'live' },
      { activityId: 'a1', userId: 'u1', state: 'left' },
      0,
    )
    expect(result.ok).toBe(true)
    expect(result.state).toBe('requested')
  })

  it('capacity 2 fills to 2 with auto_accept, then rejects', () => {
    const act = { capacity: 2, autoAccept: true, status: 'live' }
    expect(tryJoin(act, null, 0).ok).toBe(true) // u1
    expect(tryJoin(act, null, 1).ok).toBe(true) // u2
    expect(tryJoin(act, null, 2).ok).toBe(false) // u3 rejected
  })

  it('non-live activity rejected', () => {
    expect(tryJoin({ capacity: 6, autoAccept: false, status: 'full' }, null, 0).ok).toBe(false)
    expect(tryJoin({ capacity: 6, autoAccept: false, status: 'done' }, null, 0).ok).toBe(false)
  })
})