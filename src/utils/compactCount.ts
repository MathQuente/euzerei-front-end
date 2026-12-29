const compact = new Intl.NumberFormat('pt-BR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** 1200 vira "1,2 mil". */
export function compactCount(value: number): string {
  return compact.format(value)
}
