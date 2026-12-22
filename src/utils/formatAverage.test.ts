import { describe, expect, it } from 'vitest'
import { formatAverage, toAverage } from './formatAverage'

describe('toAverage', () => {
  it('trata 0, a resposta da API para jogo sem nota, como sem média', () => {
    expect(toAverage({ average: 0 })).toEqual({ average: null })
  })

  it('guarda a quantidade de avaliações', () => {
    expect(toAverage({ average: 5, count: 1 })).toEqual({
      average: 5,
      count: 1,
    })
  })

  it('mantém uma média real, inclusive a menor possível', () => {
    expect(toAverage({ average: 0.5 })).toEqual({ average: 0.5 })
  })
})

describe('formatAverage', () => {
  it('usa vírgula e uma casa', () => {
    expect(formatAverage(3.8)).toBe('3,8')
    expect(formatAverage(4)).toBe('4,0')
  })

  it('trunca em vez de arredondar', () => {
    expect(formatAverage(3.86)).toBe('3,8')
    expect(formatAverage(4.99)).toBe('4,9')
  })

  it.each([0, null, undefined])('não formata %s', value => {
    expect(formatAverage(value)).toBeNull()
  })
})
