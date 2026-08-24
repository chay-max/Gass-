import { describe, it, expect } from 'vitest'

/**
 * Phone verification gate — POST-only requirement.
 * User decision 2026-08-23: phone verify required to POST manual activity, not to join.
 */

type PhoneState = {
  phoneVerified: boolean
}

/**
 * Pure-logic gate: can this user create a manual activity (POST)?
 */
function canPostActivity(user: PhoneState): boolean {
  return user.phoneVerified === true
}

/**
 * Can this user join an activity (no phone requirement)?
 */
function canJoinActivity(_user: PhoneState): boolean {
  return true // always — phone not required
}

describe('phone verification gate', () => {
  it('unverified user cannot POST', () => {
    expect(canPostActivity({ phoneVerified: false })).toBe(false)
  })

  it('verified user can POST', () => {
    expect(canPostActivity({ phoneVerified: true })).toBe(true)
  })

  it('unverified user CAN join', () => {
    expect(canJoinActivity({ phoneVerified: false })).toBe(true)
  })

  it('verified user CAN join', () => {
    expect(canJoinActivity({ phoneVerified: true })).toBe(true)
  })

  it('phone gate only affects POST, never join', () => {
    for (const verified of [true, false]) {
      expect(canPostActivity({ phoneVerified: verified })).toBe(verified)
      expect(canJoinActivity({ phoneVerified: verified })).toBe(true)
    }
  })
})