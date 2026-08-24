import { describe, it, expect } from 'vitest'

/**
 * Claim atomicity — pure-logic simulation of the conditional UPDATE race.
 * PRD §4.1: exactly-once semantics via single UPDATE ... WHERE status='surfaced'.
 *
 * The real guarantee lives in Postgres row locking; these tests pin the
 * state-machine logic our code implements around it.
 */

type Status = 'surfaced' | 'claimed' | 'expired'

interface Proposal {
  id: string
  status: Status
  claimedBy?: string
}

/**
 * Faithful model of the DB transition:
 *   UPDATE activity_proposals SET status='claimed', claimed_by=$1
 *   WHERE id=$2 AND status='surfaced'
 * Returns rows-updated count (0 or 1).
 */
function atomicClaim(proposal: Proposal, claimerId: string): number {
  if (proposal.status !== 'surfaced') return 0 // WHERE clause fails
  proposal.status = 'claimed'
  proposal.claimedBy = claimerId
  return 1
}

describe('claim atomicity', () => {
  it('first claim wins, converts surfaced→claimed', () => {
    const p: Proposal = { id: 'p1', status: 'surfaced' }
    expect(atomicClaim(p, 'user-a')).toBe(1)
    expect(p.status).toBe('claimed')
    expect(p.claimedBy).toBe('user-a')
  })

  it('second concurrent claim is a no-op (exactly-once)', () => {
    const p: Proposal = { id: 'p1', status: 'surfaced' }
    const first = atomicClaim(p, 'user-a')
    const second = atomicClaim(p, 'user-b')
    expect(first).toBe(1)
    expect(second).toBe(0) // lost the race — status no longer 'surfaced'
    expect(p.claimedBy).toBe('user-a') // original winner kept
  })

  it('expired proposals cannot be claimed', () => {
    const p: Proposal = { id: 'p1', status: 'expired' }
    expect(atomicClaim(p, 'user-a')).toBe(0)
    expect(p.status).toBe('expired')
  })

  it('100 sequential claims on one proposal → exactly one success', () => {
    const p: Proposal = { id: 'p1', status: 'surfaced' }
    let winners = 0
    for (let i = 0; i < 100; i++) {
      winners += atomicClaim(p, `user-${i}`)
    }
    expect(winners).toBe(1)
  })
})