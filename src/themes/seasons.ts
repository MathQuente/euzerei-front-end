/** Dia do ano como [mês de 1 a 12, dia]. */
type MonthDay = readonly [number, number]

export interface Season {
  id: 'natal'
  /** Nome do tema, usado no botão que liga e desliga. */
  name: string
  start: MonthDay
  /** Último dia, incluído. Menor que `start` quando o tema vira o ano. */
  end: MonthDay
  greeting: string
  line: (date: Date) => string | null
}

export function christmasLine(date: Date): string | null {
  if (date.getMonth() !== 11) return null
  const days = 25 - date.getDate()
  if (days < 0) return null
  if (days === 0) return 'Feliz Natal!'
  return days === 1
    ? 'Falta 1 dia para o Natal.'
    : `Faltam ${days} dias para o Natal.`
}

export const SEASONS: Season[] = [
  {
    id: 'natal',
    name: 'Tema de Natal',
    start: [12, 1],
    end: [1, 1],
    greeting: 'Boas festas',
    line: christmasLine,
  },
]

/** O tema do dia, pelo relógio do aparelho. Só um vale por vez. */
export function activeSeason(date: Date): Season | null {
  const today = (date.getMonth() + 1) * 100 + date.getDate()
  const found = SEASONS.find(({ start, end }) => {
    const from = start[0] * 100 + start[1]
    const to = end[0] * 100 + end[1]
    return from <= to
      ? today >= from && today <= to
      : today >= from || today <= to
  })
  return found ?? null
}
