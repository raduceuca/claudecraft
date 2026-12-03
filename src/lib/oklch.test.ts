import { describe, it, expect } from 'vitest'
import { hexToOklchVar } from './oklch'

describe('hexToOklchVar', () => {
  it('converts white and black', () => {
    expect(hexToOklchVar('#ffffff')).toMatch(/^100\.00% 0\.0000 /)
    expect(hexToOklchVar('#000000')).toMatch(/^0\.00% 0\.0000 /)
  })

  // The hex is Tailwind's gamut-clipped sRGB fallback, so allow a degree or two of drift.
  it('lands near Tailwind 4 orange-400 (oklch 75% 0.183 55.934)', () => {
    const [l, c, h] = hexToOklchVar('#ff8904').split(' ').map(parseFloat)
    expect(Math.abs(l - 75)).toBeLessThan(1)
    expect(Math.abs(c - 0.183)).toBeLessThan(0.01)
    expect(Math.abs(h - 55.9)).toBeLessThan(2)
  })
})
