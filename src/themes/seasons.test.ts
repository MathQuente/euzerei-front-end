import { describe, expect, it } from 'vitest'
import { activeSeason, christmasLine } from './seasons'

const day = (year: number, month: number, date: number) =>
  new Date(year, month - 1, date, 12)

describe('activeSeason', () => {
  it('vale de 1º de dezembro a 1º de janeiro, virando o ano', () => {
    expect(activeSeason(day(2026, 12, 1))?.id).toBe('natal')
    expect(activeSeason(day(2026, 12, 31))?.id).toBe('natal')
    expect(activeSeason(day(2027, 1, 1))?.id).toBe('natal')
  })

  it('fica desligado fora do período', () => {
    expect(activeSeason(day(2026, 11, 30))).toBeNull()
    expect(activeSeason(day(2027, 1, 2))).toBeNull()
    expect(activeSeason(day(2027, 7, 15))).toBeNull()
  })
})

describe('christmasLine', () => {
  it('conta os dias até o Natal', () => {
    expect(christmasLine(day(2026, 12, 10))).toBe(
      'Faltam 15 dias para o Natal.'
    )
    expect(christmasLine(day(2026, 12, 24))).toBe('Falta 1 dia para o Natal.')
    expect(christmasLine(day(2026, 12, 25))).toBe('Feliz Natal!')
  })

  it('some depois do Natal', () => {
    expect(christmasLine(day(2026, 12, 26))).toBeNull()
    expect(christmasLine(day(2027, 1, 1))).toBeNull()
  })
})
