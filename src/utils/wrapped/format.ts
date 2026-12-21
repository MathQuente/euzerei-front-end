export const MONTH_LONG = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

export const MONTH_SHORT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

export const plural = (n: number, one: string, many: string) =>
  n === 1 ? one : many

/** Uma casa decimal, com vírgula: 3,6. */
export const fmt1 = (n: number) => n.toFixed(1).replace('.', ',')

export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

/** "7 de janeiro", a partir de AAAA-MM-DD. */
export function dayLabel(date: string) {
  const month = Number(date.slice(5, 7)) - 1
  return `${Number(date.slice(8, 10))} de ${MONTH_LONG[month]}`
}

export const monthOf = (date: string) => Number(date.slice(5, 7)) - 1

export function dayNumber(date: string) {
  return (
    Date.UTC(
      Number(date.slice(0, 4)),
      Number(date.slice(5, 7)) - 1,
      Number(date.slice(8, 10))
    ) / 864e5
  )
}

export const HOUR_BIN_LABELS = ['até 10', '10–20', '20–40', '40–80', '80+']

/** Nota de 0 a 5 com vírgula: 4,5. */
export const ratingText = (rating: number) => String(rating).replace('.', ',')

export const RATING_STEPS = [
  '0,5',
  '1',
  '1,5',
  '2',
  '2,5',
  '3',
  '3,5',
  '4',
  '4,5',
  '5',
]

export const MONTH_LETTERS: [string, string][] = MONTH_SHORT.map((m, i) => [
  m,
  'JFMAMJJASOND'[i],
])
