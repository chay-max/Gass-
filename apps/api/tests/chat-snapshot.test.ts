import { describe, it, expect } from 'vitest'

/**
 * Chat snapshot — T-2h archiver logic test.
 * PRD §7.2 safety: archive messages at T-2h before event ends (last web conversation before IRL).
 */

interface _Activity {
  id: string
  expiresAt: Date
  status: string
}

interface Snapshot {
  activityId: string
  archivedAt: Date
  messageCount: number
  data: string
}

/**
 * Pure-logic test: whether a given timestamp falls within the snapshot window.
 * Snapshot window = from (expiresAt - 2h) through expiresAt.
 */
function isInSnapshotWindow(now: Date, expiresAt: Date): boolean {
  const twoHoursBefore = new Date(expiresAt.getTime() - 2 * 60 * 60 * 1000)
  return now >= twoHoursBefore && now <= expiresAt
}

describe('chat snapshot timing', () => {
  it('NOT in window when event is 5 hours away', () => {
    const now = new Date('2026-08-23T14:00:00Z')
    const expiresAt = new Date('2026-08-23T19:00:00Z')
    expect(isInSnapshotWindow(now, expiresAt)).toBe(false)
  })

  it('IN window when event is 1 hour away', () => {
    const now = new Date('2026-08-23T18:00:00Z')
    const expiresAt = new Date('2026-08-23T19:00:00Z')
    expect(isInSnapshotWindow(now, expiresAt)).toBe(true)
  })

  it('IN window at exact T-2h', () => {
    const now = new Date('2026-08-23T17:00:00Z')
    const expiresAt = new Date('2026-08-23T19:00:00Z')
    expect(isInSnapshotWindow(now, expiresAt)).toBe(true)
  })

  it('NOT in window after event ended', () => {
    const now = new Date('2026-08-23T20:00:00Z')
    const expiresAt = new Date('2026-08-23T19:00:00Z')
    expect(isInSnapshotWindow(now, expiresAt)).toBe(false)
  })

  it('at T-2h minus 1 second → NOT in window yet', () => {
    const expiresAt = new Date('2026-08-23T19:00:00Z')
    const now = new Date(expiresAt.getTime() - 2 * 60 * 60 * 1000 - 1000)
    expect(isInSnapshotWindow(now, expiresAt)).toBe(false)
  })
})

describe('snapshot data integrity', () => {
  it('serializes messages as JSON array', () => {
    const messages = [
      { id: 'm1', sender_id: 'u1', body: 'See you at 5!', created_at: '2026-08-23T16:00:00Z' },
      { id: 'm2', sender_id: 'u2', body: 'Cool!', created_at: '2026-08-23T16:01:00Z' },
    ]
    const snapshot: Snapshot = {
      activityId: 'act-1',
      archivedAt: new Date(),
      messageCount: messages.length,
      data: JSON.stringify(messages),
    }
    const parsed = JSON.parse(snapshot.data) as typeof messages
    expect(parsed).toHaveLength(2)
    expect(parsed[0].body).toBe('See you at 5!')
    expect(snapshot.messageCount).toBe(2)
  })
})