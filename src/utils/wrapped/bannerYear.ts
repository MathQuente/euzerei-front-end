const FIRST_YEAR = 2026
const BRASILIA_OFFSET_MS = 3 * 60 * 60 * 1000

/** O card da Home só aparece em janeiro (dia de Brasília), com o ano que acabou. */
export function wrappedBannerYear(now: Date): number | null {
  const brasilia = new Date(now.getTime() - BRASILIA_OFFSET_MS)
  if (brasilia.getUTCMonth() !== 0) return null
  const year = brasilia.getUTCFullYear() - 1
  return year >= FIRST_YEAR ? year : null
}
