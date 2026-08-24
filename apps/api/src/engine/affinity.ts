/** Local availability window type for affinity math (no userId needed). */
export interface AvailabilitySlot {
  dayOfWeek: number
  startTime: string
  endTime: string
}

/** Minimal interest edge for scoring — userId not needed for pairwise math. */
export interface InterestEdge {
  interestId: string
  weight: number
}

/**
 * Pairwise affinity score — PRD §4.1.
 *
 *   A(u,v) = Σ_{i ∈ I_u ∩ I_v} min(w_ui, w_vi) · d̂(u,v)^-1 · t̂(u,v)
 *
 *   d̂ = haversine distance normalized by discovery radius R (default 10 km)
 *   t̂ = Jaccard overlap coefficient of declared availability windows
 *
 * JSDoc per AGENTS.md rule 6 (non-obvious algorithm).
 */

export interface AffinityInput {
  a: { geo: { lat: number; lng: number }; interests: InterestEdge[]; availability: AvailabilitySlot[] }
  b: { geo: { lat: number; lng: number }; interests: InterestEdge[]; availability: AvailabilitySlot[] }
  radiusKm?: number
}

const EARTH_RADIUS_KM = 6371

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = Math.PI / 180
  const dLat = (b.lat - a.lat) * toRad
  const dLng = (b.lng - a.lng) * toRad
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(s))
}

/** Normalized inverse distance: 1 at distance 0 → approaches 0 at R. */
export function distanceFactor(dKm: number, radiusKm: number): number {
  if (dKm <= 0) return 1
  return Math.max(0, 1 / (1 + dKm / radiusKm))
}

/**
 * Jaccard overlap of availability windows.
 * Windows are (dayOfWeek, startMinutes, endMinutes) intervals; two windows overlap
 * if same day AND time ranges intersect. Coefficient = |A∩B| / |A∪B|.
 */
export function availabilityOverlap(
  wa: AvailabilitySlot[],
  wb: AvailabilitySlot[],
): number {
  if (wa.length === 0 || wb.length === 0) return 0
  const toIntervals = (ws: AvailabilitySlot[]) =>
    ws.map((w) => ({
      day: w.dayOfWeek,
      start: Number(w.startTime.slice(0, 2)) * 60 + Number(w.startTime.slice(3)),
      end: Number(w.endTime.slice(0, 2)) * 60 + Number(w.endTime.slice(3)),
    }))
  const A = toIntervals(wa)
  const B = toIntervals(wb)

  let intersectionMin = 0
  for (const a of A) {
    for (const b of B) {
      if (a.day !== b.day) continue
      const lo = Math.max(a.start, b.start)
      const hi = Math.min(a.end, b.end)
      if (hi > lo) intersectionMin += hi - lo
    }
  }

  const unionMin =
    A.reduce((s, w) => s + (w.end - w.start), 0) +
    B.reduce((s, w) => s + (w.end - w.start), 0) -
    intersectionMin

  return unionMin > 0 ? intersectionMin / unionMin : 0
}

export function affinityScore({ a, b, radiusKm = 10 }: AffinityInput): number {
  const interestsA = new Map(a.interests.map((ui) => [ui.interestId, ui.weight]))
  const shared = b.interests.filter((ui) => interestsA.has(ui.interestId))
  if (shared.length === 0) return 0

  const interestTerm = shared.reduce((sum, ui) => {
    const other = interestsA.get(ui.interestId)!
    return sum + Math.min(ui.weight, other)
  }, 0)

  const d = haversineKm(a.geo, b.geo)
  const dHat = distanceFactor(d, radiusKm)
  const tHat = availabilityOverlap(a.availability, b.availability)

  // Interest term in [0, n_shared]; damp by distance & time so score stays comparable
  // across pairs with different counts of shared interests.
  return interestTerm * dHat * tHat
}

/** Rank candidate neighbors for user u, descending. Precompute top-K nightly per PRD §4.1. */
export function rankNeighbors(
  u: AffinityInput['a'],
  candidates: AffinityInput['b'][],
  k = 20,
  radiusKm = 10,
): { userId: string; score: number }[] {
  void u
  void candidates
  void k
  void radiusKm
  throw new Error('not implemented')
}
