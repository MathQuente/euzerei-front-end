import { describe, expect, it } from 'vitest'
import type { Wrapped, WrappedGame } from '../../types/wrapped'
import { dayLabel, fmt1, monthOf } from './format'
import { buildModel } from './model'

const game = (
  id: number,
  completedAt: string,
  rating: number | null = null
): WrappedGame => ({
  igdbId: id,
  slug: `g${id}`,
  name: `Jogo ${id}`,
  coverUrl: null,
  completedAt,
  hours: null,
  rating,
  releaseYear: 2020,
  genres: [],
  platforms: ['PC'],
})

const base = (games: WrappedGame[], months: number[]): Wrapped => ({
  year: 2026,
  total: games.length,
  screens: ['intro', 'abertura', 'compartilhar'],
  games,
  first: games[0],
  last: games[games.length - 1],
  months,
  hours: { total: 0, gamesWithHours: 0, bins: [0, 0, 0, 0, 0], giant: null },
  genres: [],
  releases: {
    thisYear: 0,
    previousYear: 0,
    older: 0,
    oldestIgdbId: 1,
    newestIgdbId: 1,
  },
  ratings: { count: 0, average: null, bins: Array(10).fill(0), top: [] },
  review: null,
  platforms: [],
})

describe('buildModel', () => {
  const games = [
    game(1, '2026-01-10', 3),
    game(2, '2026-03-05', 5),
    game(3, '2026-03-20', 4),
  ]
  const months = [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  const model = buildModel(base(games, months))

  it('acha primeiro, último e os dias entre eles', () => {
    expect(model.first.igdbId).toBe(1)
    expect(model.last.igdbId).toBe(3)
    expect(model.daysBetween).toBe(69)
  })

  it('acha o mês de pico e os jogos dele', () => {
    expect(model.peakMonth).toBe(2)
    expect(model.peakCount).toBe(2)
    expect(model.peakGames.map(g => g.igdbId)).toEqual([2, 3])
    expect(model.averagePerMonth).toBeCloseTo(0.25 * 1)
  })

  it('ordena por nota, melhor primeiro', () => {
    expect(model.ranked.map(g => g.igdbId)).toEqual([2, 3, 1])
  })

  it('has() segue a lista de telas da API', () => {
    expect(model.has('intro')).toBe(true)
    expect(model.has('todos')).toBe(false)
  })
})

describe('format', () => {
  it('formata datas e números em pt-BR', () => {
    expect(dayLabel('2026-03-05')).toBe('5 de março')
    expect(monthOf('2026-12-31')).toBe(11)
    expect(fmt1(3.64)).toBe('3,6')
    expect(fmt1(4)).toBe('4,0')
  })
})

describe('buildModel com a lista cortada', () => {
  it('usa first e last da API, não a ponta da lista', () => {
    const w = base(
      [game(1, '2026-01-10'), game(2, '2026-02-10')],
      [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    )
    w.last = game(99, '2026-12-30')
    const m = buildModel(w)
    expect(m.last.igdbId).toBe(99)
    expect(m.daysBetween).toBe(354)
  })
})
