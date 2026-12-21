const FORMAT = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/** A API responde 0 quando ninguém avaliou; a menor nota real é 0,5. */
export function toAverage({ average }: { average: number | null }) {
  return { average: average || null }
}

export function formatAverage(average: number | null | undefined) {
  if (!average) return null
  return FORMAT.format(Math.floor(average * 10) / 10)
}
