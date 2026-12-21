import type { Wrapped, WrappedScreen } from '../../types/wrapped'

/**
 * As telas da API, menos as que dependem de um jogo que não veio na lista
 * (a API corta em 500 jogos). Evita tela vazia e frase com o jogo errado.
 */
export function visibleScreens(wrapped: Wrapped): WrappedScreen[] {
  const has = (id: number | null | undefined) =>
    id != null && wrapped.games.some(game => game.igdbId === id)
  const needs: Partial<Record<WrappedScreen, boolean>> = {
    gigante: has(wrapped.hours.giant?.igdbId),
    generos: has(wrapped.genres[0]?.igdbId),
    notas: has(wrapped.ratings.top[0]),
    analises: has(wrapped.review?.igdbId),
  }
  return wrapped.screens.filter(screen => needs[screen] !== false)
}
