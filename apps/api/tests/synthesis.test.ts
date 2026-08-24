import { describe, it, expect } from 'vitest'
import { SynthesisEngine, type CandidateUser, DEFAULT_SYNTHESIS_CONFIG } from '../src/engine/synthesis'

const mockTemplates = new Map([
  ['coding', ['Code Jam', 'Hack Night', 'Pair Programming']],
  ['futsal', ['Futsal 5v5', 'Kickabout', 'Futsal Night']],
  ['board-games', ['Board Game Night', 'Tabletop Tuesday']],
])

const mockPoiLookup = (geo: { lat: number; lng: number }): string => {
  return `Pakuwon Mall (${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)})`
}

function makeCandidate(
  id: string,
  lat: number,
  lng: number,
  interests: string[],
  day = 1,
  start = '17:00',
  end = '22:00',
): CandidateUser {
  return {
    userId: id,
    geo: { lat, lng },
    interests: interests.map((i) => ({ interestId: i, weight: 1 })),
    availability: [{ dayOfWeek: day, startTime: start, endTime: end }],
    lastSeen: new Date(),
  }
}

describe('SynthesisEngine', () => {
  const engine = new SynthesisEngine(DEFAULT_SYNTHESIS_CONFIG, mockTemplates, mockPoiLookup)

  it('creates proposal when cluster meets m_min and tau', () => {
    const users = [
      makeCandidate('u1', -6.917, 107.619, ['coding']),
      makeCandidate('u2', -6.918, 107.620, ['coding']),
      makeCandidate('u3', -6.916, 107.618, ['coding']),
    ]
    const proposals = engine.run(users, new Date())
    expect(proposals.length).toBeGreaterThanOrEqual(1)
    expect(proposals[0].interestId).toBe('coding')
    expect(proposals[0].capacity).toBeGreaterThanOrEqual(2)
    expect(proposals[0].capacity).toBeLessThanOrEqual(8)
    expect(proposals[0].targetUserIds).toEqual(['u1', 'u2', 'u3'])
  })

  it('returns empty if insufficient users', () => {
    const users = [
      makeCandidate('u1', -6.917, 107.619, ['coding']),
      makeCandidate('u2', -6.918, 107.620, ['coding']),
    ]
    const proposals = engine.run(users, new Date())
    expect(proposals.length).toBe(0)
  })

  it('returns empty if no shared interest', () => {
    const users = [
      makeCandidate('u1', -6.917, 107.619, ['coding']),
      makeCandidate('u2', -6.918, 107.620, ['futsal']),
      makeCandidate('u3', -6.916, 107.618, ['board-games']),
    ]
    const proposals = engine.run(users, new Date())
    expect(proposals.length).toBe(0)
  })

  it('respects rate limit per interest+geo cell', () => {
    const users = [
      makeCandidate('u1', -6.917, 107.619, ['coding']),
      makeCandidate('u2', -6.918, 107.620, ['coding']),
      makeCandidate('u3', -6.916, 107.618, ['coding']),
      makeCandidate('u4', -6.920, 107.622, ['coding']),
      makeCandidate('u5', -6.921, 107.623, ['coding']),
      makeCandidate('u6', -6.919, 107.621, ['coding']),
    ]
    const proposals = engine.run(users, new Date())
    // Should only create one proposal for same interest in same geo cell
    expect(proposals.length).toBe(1)
  })

  it('snaps startsAt to half-hour within majority window', () => {
    const users = [
      makeCandidate('u1', -6.917, 107.619, ['coding'], 1, '17:00', '22:00'),
      makeCandidate('u2', -6.918, 107.620, ['coding'], 1, '17:00', '22:00'),
      makeCandidate('u3', -6.916, 107.618, ['coding'], 1, '17:00', '22:00'),
    ]
    const now = new Date('2026-08-23T14:12:00Z') // 14:12 UTC
    const proposals = engine.run(users, now)
    expect(proposals.length).toBeGreaterThan(0)
    const startsAt = proposals[0].startsAt
    // Should be snapped to half-hour
    const mins = startsAt.getUTCMinutes()
    expect(mins === 0 || mins === 30).toBe(true)
  })

  it('separate geo cells can have multiple proposals', () => {
    const users1 = [
      makeCandidate('u1', -6.917, 107.619, ['coding']),
      makeCandidate('u2', -6.918, 107.620, ['coding']),
      makeCandidate('u3', -6.916, 107.618, ['coding']),
    ]
    const users2 = [
      makeCandidate('u4', -7.0, 108.0, ['coding']), // different geo cell
      makeCandidate('u5', -7.01, 108.01, ['coding']),
      makeCandidate('u6', -7.02, 108.02, ['coding']),
    ]
    const all = [...users1, ...users2]
    const proposals = engine.run(all, new Date())
    // Two different geo cells should yield 2 proposals
    expect(proposals.length).toBe(2)
  })
})