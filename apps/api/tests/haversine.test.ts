import { describe, it, expect } from 'vitest'

describe('haversineKm import', () => {
  it('works as expected', async () => {
    const { haversineKm } = await import('../src/engine/affinity')
    const d = haversineKm({ lat: -6.917, lng: 107.619 }, { lat: -6.917, lng: 107.619 })
    expect(d).toBeCloseTo(0, 3)
  })
})