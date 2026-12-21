import type { Wrapped, WrappedGame } from '../../types/wrapped'
import { dayNumber, monthOf } from './format'
import { visibleScreens } from './screens'

export interface WrappedModel {
  wrapped: Wrapped
  games: WrappedGame[]
  total: number
  screens: Wrapped['screens']
  has: (screen: Wrapped['screens'][number]) => boolean
  byId: Map<number, WrappedGame>
  /** Melhor nota primeiro; empate decidido por horas. */
  ranked: WrappedGame[]
  first: WrappedGame
  last: WrappedGame
  daysBetween: number
  peakMonth: number
  peakCount: number
  averagePerMonth: number
  peakGames: WrappedGame[]
  hoursAverage: number
  hoursDays: number
  giant: WrappedGame | null
  genreBands: { name: string; count: number; game: WrappedGame }[]
  oldest: WrappedGame | null
  newest: WrappedGame | null
  topRated: WrappedGame[]
  reviewGame: WrappedGame | null
  platformRows: {
    group: Wrapped['platforms'][number]['group']
    count: number
  }[]
}

export function buildModel(wrapped: Wrapped): WrappedModel {
  const games = wrapped.games
  const byId = new Map(games.map(game => [game.igdbId, game]))
  const total = wrapped.total
  const ranked = [...games].sort(
    (a, b) =>
      (b.rating ?? -1) - (a.rating ?? -1) || (b.hours ?? 0) - (a.hours ?? 0)
  )
  const { first, last } = wrapped
  const peakCount = Math.max(...wrapped.months, 0)
  const peakMonth = wrapped.months.indexOf(peakCount)
  const pick = (id: number | null | undefined) =>
    id == null ? null : (byId.get(id) ?? null)
  const hours = wrapped.hours

  const screens = visibleScreens(wrapped)

  return {
    wrapped,
    games,
    screens,
    total,
    has: screen => screens.includes(screen),
    byId,
    ranked,
    first,
    last,
    daysBetween: Math.round(
      dayNumber(last.completedAt) - dayNumber(first.completedAt)
    ),
    peakMonth,
    peakCount,
    averagePerMonth: total / 12,
    peakGames: games.filter(g => monthOf(g.completedAt) === peakMonth),
    hoursAverage: hours.gamesWithHours
      ? Math.round(hours.total / hours.gamesWithHours)
      : 0,
    hoursDays: Math.max(1, Math.round(hours.total / 24)),
    giant: pick(hours.giant?.igdbId),
    genreBands: wrapped.genres.flatMap(genre => {
      const game = pick(genre.igdbId)
      return game ? [{ name: genre.name, count: genre.count, game }] : []
    }),
    oldest: pick(wrapped.releases.oldestIgdbId),
    newest: pick(wrapped.releases.newestIgdbId),
    topRated: wrapped.ratings.top.flatMap(id => {
      const game = pick(id)
      return game ? [game] : []
    }),
    reviewGame: pick(wrapped.review?.igdbId),
    platformRows: wrapped.platforms,
  }
}
