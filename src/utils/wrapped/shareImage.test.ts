import { describe, expect, it } from 'vitest'
import type { WrappedGame } from '../../types/wrapped'
import { shareColumns, shareFileName, shareSelection } from './shareImage'

const games = Array.from(
  { length: 30 },
  (_, i) => ({ igdbId: i + 1 }) as WrappedGame
)

describe('shareColumns', () => {
  it('aumenta as colunas conforme entram jogos', () => {
    expect([1, 2, 3, 4, 5, 9, 10, 12].map(shareColumns)).toEqual([
      1, 2, 2, 2, 3, 3, 4, 4,
    ])
  })
})

describe('shareSelection', () => {
  it('mostra todos até 12 jogos', () => {
    expect(shareSelection(games.slice(0, 12), 12)).toMatchObject({ more: 0 })
    expect(shareSelection(games.slice(0, 12), 12).shown).toHaveLength(12)
  })
  it('com 13 ou mais, 11 destaques e o +N', () => {
    const r = shareSelection(games, 13)
    expect(r.shown).toHaveLength(11)
    expect(r.more).toBe(2)
  })
  it('conta o +N sobre o total, não sobre a lista cortada', () => {
    expect(shareSelection(games, 700).more).toBe(689)
  })
  it('nome do arquivo leva o ano', () => {
    expect(shareFileName(2026)).toBe('euzerei-retrospectiva-2026.png')
  })
})
