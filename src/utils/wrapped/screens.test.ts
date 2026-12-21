import { describe, expect, it } from 'vitest'
import type { Wrapped, WrappedGame } from '../../types/wrapped'
import { visibleScreens } from './screens'

const game = (igdbId: number) => ({ igdbId }) as WrappedGame

function wrapped(games: number[], extra: Partial<Wrapped> = {}): Wrapped {
  return {
    screens: [
      'intro',
      'gigante',
      'generos',
      'notas',
      'analises',
      'compartilhar',
    ],
    games: games.map(game),
    hours: {
      total: 10,
      gamesWithHours: 3,
      bins: [0, 0, 0, 0, 0],
      giant: { igdbId: 1, hours: 5, percent: 50 },
    },
    genres: [{ name: 'RPG', count: 2, igdbId: 2 }],
    ratings: { count: 3, average: 4, bins: [], top: [3] },
    review: { count: 1, igdbId: 4, text: 'x' },
    ...extra,
  } as Wrapped
}

describe('visibleScreens', () => {
  it('mantém tudo quando os jogos citados estão na lista', () => {
    expect(visibleScreens(wrapped([1, 2, 3, 4]))).toHaveLength(6)
  })
  it.each([
    [[2, 3, 4], 'gigante'],
    [[1, 3, 4], 'generos'],
    [[1, 2, 4], 'notas'],
    [[1, 2, 3], 'analises'],
  ])('esconde a tela quando falta o jogo (%j)', (ids, screen) => {
    expect(visibleScreens(wrapped(ids))).not.toContain(screen)
    expect(visibleScreens(wrapped(ids))).toHaveLength(5)
  })
})
