export type WrappedPlatformGroup =
  | 'PC'
  | 'PLAYSTATION'
  | 'XBOX'
  | 'NINTENDO'
  | 'OTHER'

export type WrappedScreen =
  | 'intro'
  | 'abertura'
  | 'primeiro-ultimo'
  | 'mes-a-mes'
  | 'tempo'
  | 'gigante'
  | 'generos'
  | 'novos-antigos'
  | 'notas'
  | 'analises'
  | 'plataformas'
  | 'todos'
  | 'compartilhar'

export interface WrappedGame {
  igdbId: number
  slug: string | null
  name: string
  coverUrl: string | null
  /** AAAA-MM-DD, data em UTC. */
  completedAt: string
  hours: number | null
  rating: number | null
  releaseYear: number | null
  genres: string[]
  platforms: WrappedPlatformGroup[]
}

export interface Wrapped {
  year: number
  total: number
  screens: WrappedScreen[]
  /** No máximo 500; `total` traz a contagem completa. */
  games: WrappedGame[]
  first: WrappedGame
  last: WrappedGame
  months: number[]
  hours: {
    total: number
    gamesWithHours: number
    bins: number[]
    giant: { igdbId: number; hours: number; percent: number } | null
  }
  genres: { name: string; count: number; igdbId: number }[]
  releases: {
    thisYear: number
    previousYear: number
    older: number
    oldestIgdbId: number | null
    newestIgdbId: number | null
  }
  ratings: {
    count: number
    average: number | null
    bins: number[]
    top: number[]
  }
  review: { count: number; igdbId: number; text: string } | null
  platforms: { group: WrappedPlatformGroup; count: number }[]
}
