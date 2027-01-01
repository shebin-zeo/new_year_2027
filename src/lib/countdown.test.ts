import { describe, expect, it } from 'vitest'
import { getCountdownUnits, getRemainingMilliseconds } from './countdown'

describe('New Year countdown', () => {
  const midnight = new Date(2027, 0, 1).getTime()

  it('reaches zero at local midnight and never becomes negative', () => {
    expect(getRemainingMilliseconds(midnight, midnight - 1500)).toBe(1500)
    expect(getRemainingMilliseconds(midnight, midnight)).toBe(0)
    expect(getRemainingMilliseconds(midnight, midnight + 1000)).toBe(0)
  })

  it('rounds a partial second up for display', () => {
    expect(getCountdownUnits(1001).map(unit => unit.value)).toEqual([0, 0, 0, 2])
    expect(getCountdownUnits(1).map(unit => unit.value)).toEqual([0, 0, 0, 1])
    expect(getCountdownUnits(-1).map(unit => unit.value)).toEqual([0, 0, 0, 0])
  })

  it('splits a longer countdown into days, hours, minutes, and seconds', () => {
    const remaining = (((2 * 24 + 3) * 60 + 4) * 60 + 5) * 1000
    expect(getCountdownUnits(remaining).map(unit => unit.value)).toEqual([2, 3, 4, 5])
  })
})
