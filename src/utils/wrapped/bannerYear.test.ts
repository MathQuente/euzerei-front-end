import { describe, expect, it } from 'vitest'
import { wrappedBannerYear } from './bannerYear'

describe('wrappedBannerYear', () => {
  it.each([
    ['2027-01-01T03:00:00Z', 2026],
    ['2027-01-31T12:00:00Z', 2026],
    ['2027-02-01T02:59:59Z', 2026],
    ['2028-01-05T12:00:00Z', 2027],
  ])('em %s mostra o ano %i', (iso, year) => {
    expect(wrappedBannerYear(new Date(iso))).toBe(year)
  })

  it.each([
    '2027-01-01T02:59:59Z',
    '2027-02-01T03:00:00Z',
    '2026-12-20T12:00:00Z',
    '2026-01-10T12:00:00Z',
  ])('em %s não mostra', iso => {
    expect(wrappedBannerYear(new Date(iso))).toBeNull()
  })
})
