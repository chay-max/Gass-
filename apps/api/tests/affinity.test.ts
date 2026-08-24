import { describe, it, expect } from 'vitest'
import {
  affinityScore,
  availabilityOverlap,
  haversineKm,
  distanceFactor,
} from '../src/engine/affinity'

describe('haversineKm', () => {
  it('zero distance same point', () => {
    const d = haversineKm({ lat: -6.917, lng: 107.619 }, { lat: -6.917, lng: 107.619 })
    expect(d).toBeCloseTo(0, 5)
  })
})

describe('distanceFactor', () => {
  it('zero distance gives 1', () => {
    expect(distanceFactor(0, 10)).toBe(1)
  })
  it('returns positive small factor for large distance', () => {
    expect(distanceFactor(1000, 10)).toBeCloseTo(0.0099, 4)
  })
})

describe('availabilityOverlap', () => {
  it('no overlap different days', () => {
    const result = availabilityOverlap(
      [{ dayOfWeek: 1, startTime: '10:00', endTime: '12:00' }],
      [{ dayOfWeek: 2, startTime: '10:00', endTime: '12:00' }],
    )
    expect(result).toBe(0)
  })
  it('same day full overlap', () => {
    const result = availabilityOverlap(
      [{ dayOfWeek: 1, startTime: '10:00', endTime: '12:00' }],
      [{ dayOfWeek: 1, startTime: '10:00', endTime: '12:00' }],
    )
    expect(result).toBe(1)
  })
  it('same day partial overlap 1h in 3h', () => {
    const result = availabilityOverlap(
      [{ dayOfWeek: 1, startTime: '10:00', endTime: '12:00' }],
      [{ dayOfWeek: 1, startTime: '11:00', endTime: '13:00' }],
    )
    expect(result).toBeCloseTo(1 / 3, 3)
  })
})

describe('affinityScore', () => {
  const userA = {
    geo: { lat: -6.917, lng: 107.619 },
    interests: [{ interestId: 'i1', weight: 1 }],
    availability: [{ dayOfWeek: 1, startTime: '17:00', endTime: '22:00' }],
  }

  const userB = {
    geo: { lat: -6.917, lng: 107.619 },
    interests: [{ interestId: 'i1', weight: 1 }],
    availability: [{ dayOfWeek: 1, startTime: '17:00', endTime: '22:00' }],
  }

  it('identical users get high score', () => {
    const s = affinityScore({ a: userA, b: userB, radiusKm: 10 })
    expect(s).toBeGreaterThan(0.5)
  })

  it('zero shared interests gives zero', () => {
    const uA = {
      ...userA,
      interests: [{ interestId: 'i1', weight: 1 }],
    }
    const uB = {
      ...userA,
      interests: [{ interestId: 'i99', weight: 1 }],
    }
    const s = affinityScore({ a: uA, b: uB, radiusKm: 10 })
    expect(s).toBe(0)
  })

  it('distance reduces score', () => {
    const B = {
      ...userB,
      geo: { lat: -6.917, lng: 107.619 + 50 }, // ~50km shift
    }
    const sNear = affinityScore({ a: userA, b: userB, radiusKm: 10 })
    const sFar = affinityScore({ a: userA, b: B, radiusKm: 10 })
    expect(sFar).toBeLessThan(sNear)
  })

  it('availability reduces score', () => {
    const B = {
      ...userB,
      availability: [{ dayOfWeek: 1, startTime: '10:00', endTime: '12:00' }],
    }
    const sOverlap = affinityScore({ a: userA, b: userB, radiusKm: 10 })
    const sNoOverlap = affinityScore({ a: userA, b: B, radiusKm: 10 })
    expect(sNoOverlap).toBeLessThan(sOverlap)
  })
})