import { describe, expect, it } from 'vitest'
import type { Wrapped, WrappedGame, WrappedScreen } from '../../types/wrapped'
import { buildJokes, shortName } from './jokes'

function game(
  id: number,
  name: string,
  date: string,
  extra: Partial<WrappedGame> = {}
): WrappedGame {
  return {
    igdbId: id,
    slug: null,
    name,
    coverUrl: null,
    completedAt: date,
    hours: null,
    rating: null,
    releaseYear: 2010,
    genres: [],
    platforms: ['PC'],
    ...extra,
  }
}

function wrapped(games: WrappedGame[], extra: Partial<Wrapped> = {}): Wrapped {
  const months = Array<number>(12).fill(0)
  for (const g of games) months[Number(g.completedAt.slice(5, 7)) - 1]++
  const screens: WrappedScreen[] = ['intro', 'abertura']
  if (games.length >= 2) screens.push('primeiro-ultimo')
  if (games.length >= 3) screens.push('mes-a-mes', 'novos-antigos', 'todos')
  return {
    year: 2026,
    total: games.length,
    screens,
    games,
    first: games[0],
    last: games[games.length - 1],
    months,
    hours: { total: 0, gamesWithHours: 0, bins: [0, 0, 0, 0, 0], giant: null },
    genres: [],
    releases: {
      thisYear: 0,
      previousYear: 0,
      older: games.length,
      oldestIgdbId: games[0]?.igdbId ?? null,
      newestIgdbId: games[games.length - 1]?.igdbId ?? null,
    },
    ratings: { count: 0, average: null, bins: Array(10).fill(0), top: [] },
    review: null,
    platforms: [],
    ...extra,
  }
}

describe('shortName', () => {
  it('mantém nomes curtos', () => {
    expect(shortName('Portal 2')).toBe('Portal 2')
  })

  it('corta o subtítulo de nomes longos', () => {
    expect(
      shortName(
        'The Legend of Zelda: Breath of the Wild – Nintendo Switch Edition Definitive'
      )
    ).toBe('The Legend of Zelda')
  })

  it('corta com reticências quando não há subtítulo útil', () => {
    expect(shortName('A'.repeat(60))).toBe(`${'A'.repeat(30)}…`)
  })
})

describe('buildJokes', () => {
  const three = [
    game(1, 'Portal 2', '2026-01-10', { releaseYear: 2011 }),
    game(2, 'Celeste', '2026-05-10', { releaseYear: 2018 }),
    game(3, 'Hades', '2026-11-10', { releaseYear: 2020 }),
  ]

  it('sem jogos não há piada', () => {
    expect(buildJokes(wrapped([]))).toEqual({})
  })

  it('só cria frase para telas que entram', () => {
    const jokes = buildJokes(wrapped([three[0]]))
    expect(Object.keys(jokes)).toEqual(['abertura'])
  })

  it('primeiro e último citam os dois jogos', () => {
    const text = buildJokes(wrapped(three))['primeiro-ultimo']
    expect(text).toContain('Portal 2')
    expect(text).toContain('Hades')
  })

  it('novos e antigos citam os dois jogos', () => {
    const text = buildJokes(wrapped(three))['novos-antigos']
    expect(text).toContain('Portal 2')
    expect(text).toContain('Hades')
  })

  it('é estável: a mesma biblioteca recebe sempre as mesmas frases', () => {
    expect(buildJokes(wrapped(three))).toEqual(buildJokes(wrapped(three)))
  })

  it('muda com os jogos', () => {
    const other = [
      game(1, 'Elden Ring', '2026-01-10'),
      game(2, 'Stardew Valley', '2026-05-10'),
      game(3, 'Doom', '2026-11-10'),
    ]
    expect(buildJokes(wrapped(other))['primeiro-ultimo']).not.toBe(
      buildJokes(wrapped(three))['primeiro-ultimo']
    )
  })

  it('3 meses ou mais sem zerar só vira piada com 8 jogos ou mais', () => {
    expect(buildJokes(wrapped(three))['mes-a-mes']).not.toMatch(
      /meses sem zerar/
    )
    const many = Array.from({ length: 8 }, (_, i) =>
      game(i + 1, `Jogo ${i}`, '2026-01-10')
    )
    expect(buildJokes(wrapped(many))['mes-a-mes']).toMatch(/11 meses sem zerar/)
  })

  it('jogos próximos viram a piada de maratona', () => {
    const quick = [
      game(1, 'Portal', '2026-03-01'),
      game(2, 'Limbo', '2026-03-20'),
      game(3, 'Inside', '2026-04-01'),
    ]
    expect(buildJokes(wrapped(quick))['primeiro-ultimo']).toMatch(
      /tudo em 31 dias/
    )
  })
})
