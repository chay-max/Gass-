import { affinityScore, haversineKm } from './affinity'
import type { InterestEdge } from './affinity'

/** Local availability window without userId (owned by CandidateUser). */
export interface AvailabilitySlot {
  dayOfWeek: number
  startTime: string
  endTime: string
}

/**
 * A user candidate for synthesis clustering (in-memory during cron job).
 */
export interface CandidateUser {
  /** User's DB primary key */
  userId: string
  /** Lat/Lng home geography */
  geo: { lat: number; lng: number }
  /** Interests + weights */
  interests: InterestEdge[]
  /** Declared availability windows for this user — using shared type for compatibility with affinityScore */
  availability: import('shared').AvailabilityWindow[]
  /** When last seen (24h window filter) */
  lastSeen: Date
}

export interface SynthesisConfig {
  radiusKm: number
  mMin: number
  tau: number
  capacityMin: number
  capacityMax: number
  expiryBeforeStartMinutes: number
  activeWindowHours: number
  maxProposalsPerUserPerDay: number
  maxProposalsPerInterestPerGeoCell: number
}

export const DEFAULT_SYNTHESIS_CONFIG: SynthesisConfig = {
  radiusKm: 10,
  mMin: 3,
  tau: 0.35,
  capacityMin: 2,
  capacityMax: 8,
  expiryBeforeStartMinutes: 90,
  activeWindowHours: 24,
  maxProposalsPerUserPerDay: 1,
  maxProposalsPerInterestPerGeoCell: 5,
}

export interface SynthesizedProposal {
  interestId: string
  title: string
  venueHint: string
  geo: { lat: number; lng: number }
  startsAt: Date
  capacity: number
  targetUserIds: string[]
}

export interface SynthesisJob {
  run(candidates: CandidateUser[], now: Date): SynthesizedProposal[]
}

/**
 * Greedy clustering by dominant shared interest — PRD §4.1.
 *
 * 1. Candidate set C = users seen in last 24h within radius R.
 * 2. Greedily cluster C on shared dominant interest i*; require |cluster| >= m_min
 *    and mean pairwise affinity >= tau.
 * 3. Per cluster, synthesize proposal p (title, venue hint, starts_at, capacity).
 * 4. Persist to activity_proposals with status='surfaced'; realtime fan-out.
 *
 * Anti-gaming: max 1 open proposal per user/day; synthesis rate-limited per (interest, geo-cell).
 */
export class SynthesisEngine implements SynthesisJob {
  constructor(
    private config: SynthesisConfig,
    private templates: Map<string, string[]>,
    private poiLookup: (geo: { lat: number; lng: number }) => string,
  ) {}

  run(candidates: CandidateUser[], now: Date): SynthesizedProposal[] {
    const proposals: SynthesizedProposal[] = []
    const usedUserIds = new Set<string>()
    const usedInterestGeo = new Set<string>()

    const remaining = candidates.filter((c) => !usedUserIds.has(c.userId))

    while (remaining.length >= this.config.mMin) {
      const cluster = this.greedyCluster(remaining)
      if (!cluster) break

      const proposal = this.synthesize(cluster, now, usedInterestGeo)
      if (proposal) {
        proposals.push(proposal)
        for (const u of cluster) usedUserIds.add(u.userId)
      }

      const clusterIds = new Set(cluster.map((u) => u.userId))
      for (let i = remaining.length - 1; i >= 0; i--) {
        if (clusterIds.has(remaining[i].userId)) remaining.splice(i, 1)
      }
    }

    return proposals
  }

  private greedyCluster(users: CandidateUser[]): CandidateUser[] | null {
    if (users.length < this.config.mMin) return null

    const interestCounts = new Map<string, number>()
    for (const u of users) {
      for (const ui of u.interests) {
        interestCounts.set(ui.interestId, (interestCounts.get(ui.interestId) || 0) + 1)
      }
    }

    let bestInterest: string | null = null
    let bestCount = 0
    for (const [id, count] of interestCounts) {
      if (count > bestCount) {
        bestInterest = id
        bestCount = count
      }
    }

    if (!bestInterest || bestCount < this.config.mMin) return null

    const withInterest = users.filter((u) =>
      u.interests.some((ui) => ui.interestId === bestInterest),
    )
    if (withInterest.length < this.config.mMin) return null

    const sorted = [...withInterest].sort((a, b) => {
      const dA = haversineKm(a.geo, withInterest[0].geo)
      const dB = haversineKm(b.geo, withInterest[0].geo)
      return dA - dB
    })

    let bestCluster: CandidateUser[] | null = null

    for (let startIdx = 0; startIdx < sorted.length; startIdx++) {
      const seed = sorted[startIdx]
      const cluster: CandidateUser[] = [seed]
      for (let j = startIdx + 1; j < sorted.length; j++) {
        const candidate = sorted[j]
        const tooFar = cluster.some(
          (c) => haversineKm(c.geo, candidate.geo) > this.config.radiusKm,
        )
        if (tooFar) continue
        cluster.push(candidate)
        const meanAffinity = this.meanPairwiseAffinity(cluster)
        if (meanAffinity < this.config.tau) {
          cluster.pop()
          break
        }
        if (cluster.length >= this.config.mMin && (!bestCluster || cluster.length > bestCluster.length)) {
          bestCluster = [...cluster]
        }
      }
      if (bestCluster && bestCluster.length >= this.config.mMin) break
    }

    if (!bestCluster || bestCluster.length < this.config.mMin) return null
    return bestCluster
  }

  private meanPairwiseAffinity(cluster: CandidateUser[]): number {
    if (cluster.length < 2) return 1
    let total = 0
    let count = 0
    for (let i = 0; i < cluster.length; i++) {
      for (let j = i + 1; j < cluster.length; j++) {
        total += affinityScore({
          a: {
            geo: cluster[i].geo,
            interests: cluster[i].interests,
            availability: cluster[i].availability,
          },
          b: {
            geo: cluster[j].geo,
            interests: cluster[j].interests,
            availability: cluster[j].availability,
          },
          radiusKm: this.config.radiusKm,
        })
        count++
      }
    }
    return count > 0 ? total / count : 1
  }

  private synthesize(
    cluster: CandidateUser[],
    now: Date,
    usedInterestGeo: Set<string>,
  ): SynthesizedProposal | null {
    if (cluster.length < this.config.mMin) return null

    const interestCounts = new Map<string, number>()
    for (const u of cluster) {
      for (const ui of u.interests) {
        interestCounts.set(ui.interestId, (interestCounts.get(ui.interestId) || 0) + 1)
      }
    }
    let dominantInterest = ''
    let dominantCount = 0
    for (const [id, count] of interestCounts) {
      if (count > dominantCount) {
        dominantInterest = id
        dominantCount = count
      }
    }
    if (!dominantInterest) return null

    const centroid = this.centroid(cluster)
    const geoCell = this.geoCellKey(centroid)
    const rateLimitKey = `${dominantInterest}:${geoCell}`
    if (usedInterestGeo.has(rateLimitKey)) return null
    usedInterestGeo.add(rateLimitKey)

    const templates = this.templates.get(dominantInterest) || ['Hangout']
    const title = templates[Math.floor(Math.random() * templates.length)]
    const venueHint = this.poiLookup(centroid)
    const startsAt = this.snapToHalfHourWithinMajorityWindow(cluster, now)
    const capacity =
      this.config.capacityMin +
      Math.floor(Math.random() * (this.config.capacityMax - this.config.capacityMin + 1))

    return {
      interestId: dominantInterest,
      title,
      venueHint,
      geo: centroid,
      startsAt,
      capacity,
      targetUserIds: cluster.map((u) => u.userId),
    }
  }

  private centroid(cluster: CandidateUser[]): { lat: number; lng: number } {
    const sum = cluster.reduce(
      (s, u) => ({ lat: s.lat + u.geo.lat, lng: s.lng + u.geo.lng }),
      { lat: 0, lng: 0 },
    )
    return { lat: sum.lat / cluster.length, lng: sum.lng / cluster.length }
  }

  private geoCellKey(geo: { lat: number; lng: number }): string {
    return `${Math.round(geo.lat * 100)},${Math.round(geo.lng * 100)}`
  }

  private snapToHalfHourWithinMajorityWindow(cluster: CandidateUser[], now: Date): Date {
    const dayMinutes = new Map<string, { start: number; end: number; count: number }>()
    for (const u of cluster) {
      for (const w of u.availability) {
        const key = `${w.dayOfWeek}:${w.startTime}:${w.endTime}`
        const existing = dayMinutes.get(key)
        if (existing) {
          existing.count++
        } else {
          dayMinutes.set(key, {
            start: Number(w.startTime.slice(0, 2)) * 60 + Number(w.startTime.slice(3)),
            end: Number(w.endTime.slice(0, 2)) * 60 + Number(w.endTime.slice(3)),
            count: 1,
          })
        }
      }
    }

    let bestStart = 0
    let bestEnd = 24 * 60
    let bestCount = 0
    for (const entry of dayMinutes.values()) {
      if (entry.count > bestCount) {
        bestStart = entry.start
        bestEnd = entry.end
        bestCount = entry.count
      }
    }

    const minutes = now.getUTCMinutes()
    const snapped = minutes <= 30 ? 30 : 0
    const candidate = new Date(now)
    candidate.setUTCMinutes(snapped, 0, 0)

    const candidateMinutes = candidate.getUTCHours() * 60 + candidate.getUTCMinutes()
    if (candidateMinutes < bestStart) {
      candidate.setUTCHours(Math.floor(bestStart / 60), bestStart % 60, 0, 0)
    } else if (candidateMinutes > bestEnd) {
      candidate.setUTCDate(candidate.getUTCDate() + 1)
      candidate.setUTCHours(Math.floor(bestStart / 60), bestStart % 60, 0, 0)
    }

    return candidate
  }
}