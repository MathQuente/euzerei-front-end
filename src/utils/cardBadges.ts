const COUNTING_STATUSES = new Set([
  'PLAYED',
  'PLAYING',
  'PAUSED',
  'BACKLOG',
  'DROPPED',
])

const MAX_COUNT = 99

export function countsCompletions(status: string | undefined) {
  return status !== undefined && COUNTING_STATUSES.has(status)
}

/** "N×" só a partir de 2: uma zerada é o normal e não merece selo. */
export function replayBadgeCount(
  status: string | undefined,
  completions: number | undefined
): string | null {
  if (!countsCompletions(status)) return null
  if (!completions || completions < 2) return null
  return completions > MAX_COUNT ? `${MAX_COUNT}+` : `${completions}×`
}

export function isHundredPercent(
  game: { hundredPercent?: boolean; status?: string | null } | null | undefined
) {
  return game?.hundredPercent === true && game?.status === 'PLAYED'
}

export function completionsText(completions: number) {
  return `zerado ${completions} ${completions === 1 ? 'vez' : 'vezes'}`
}

interface CardSummaryInput {
  tag?: string | null
  statusLabel?: string
  rating?: number | null
  completions?: number
  endless?: boolean
  hundredPercent?: boolean
  favorite?: boolean
  platforms?: string[]
  /** Data do lançamento, só para jogo que ainda não saiu. */
  releasing?: string | null
  /** Data do lançamento de jogo que já saiu. */
  released?: string | null
}

const ratingFormat = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
})

export function formatRating(rating: number) {
  return ratingFormat.format(rating)
}

export function cardSummary({
  tag,
  statusLabel,
  rating,
  completions,
  endless,
  hundredPercent,
  favorite,
  platforms,
  releasing,
  released,
}: CardSummaryInput) {
  const parts: string[] = []
  if (tag) parts.push(tag)
  if (statusLabel) parts.push(statusLabel)
  if (rating != null) parts.push(`nota ${formatRating(rating)}`)
  if (completions && completions > 0) parts.push(completionsText(completions))
  if (endless) parts.push('Infinito')
  if (hundredPercent) parts.push('concluído a 100%')
  if (favorite) parts.push('favorito')
  if (platforms && platforms.length > 0) {
    parts.push(`jogado em ${platforms.join(', ')}`)
  }
  if (releasing) parts.push(`lança em ${releasing}`)
  if (released) parts.push(`lançado em ${released}`)
  return parts.join(', ')
}

export type CapsuleSegment =
  | 'gem'
  | 'replay'
  | 'rating'
  | 'endless'
  | 'platforms'

// Capa com menos de 160px só comporta dois itens, nesta ordem de importância.
const NARROW_PRIORITY: CapsuleSegment[] = [
  'gem',
  'replay',
  'rating',
  'platforms',
  'endless',
]
const NARROW_LIMIT = 2

// Ordem em que os itens aparecem na tela.
const CAPSULE_ORDER: CapsuleSegment[] = [
  'gem',
  'replay',
  'rating',
  'endless',
  'platforms',
]

const WIDE_ONLY = 'hidden [@container(min-width:160px)]:inline-flex'

/**
 * Classes da cápsula e de cada item presente. O diamante só disputa lugar na
 * capa estreita em favorito, que não tem a moldura de 100%.
 */
export function capsuleLayout(
  has: Record<CapsuleSegment, boolean>,
  favorite: boolean
) {
  const present = CAPSULE_ORDER.filter(name => has[name])
  const fits = NARROW_PRIORITY.filter(
    name => has[name] && (favorite || name !== 'gem')
  ).slice(0, NARROW_LIMIT)
  const shown = present.filter(name => fits.includes(name))

  const segments: Partial<Record<CapsuleSegment, string>> = {}
  present.forEach((name, index) => {
    const visibility = shown.includes(name) ? 'inline-flex' : WIDE_ONLY
    let divider = index > 0 ? '[@container(min-width:160px)]:border-l' : ''
    if (shown.indexOf(name) > 0) divider = 'border-l'
    segments[name] = `${visibility} ${divider}`.trim()
  })

  return {
    present,
    capsule: shown.length ? 'inline-flex' : WIDE_ONLY,
    segments,
  }
}
