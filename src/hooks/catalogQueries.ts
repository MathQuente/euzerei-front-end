import { type QueryKey, queryOptions } from '@tanstack/react-query'
import type { SortField, SortOrder } from '../interfaces/games'
import type {
  GamesFromHomePageResponse,
  SimilarGamesResponse,
  UseGamesProps,
} from '../types/games'
import { api } from './useApi'

// Cada pedido de catálogo gasta comandos no Redis do servidor.
export const CATALOG_STALE_MS = 1000 * 60 * 5

// As respostas trazem o status da biblioteca de quem pediu, por isso o usuário
// entra na chave. Vai no fim para as invalidações por prefixo continuarem
// valendo.
export type CatalogViewer = string | null

// Segura a resposta anterior enquanto a próxima chega (página, ordenação), mas
// nunca a de outro usuário: ela traria o status da biblioteca dele.
const keepSameViewerData =
  (viewer: CatalogViewer) =>
  <T>(
    previousData: T | undefined,
    previousQuery: { queryKey: QueryKey } | undefined
  ) =>
    previousQuery?.queryKey.at(-1) === viewer ? previousData : undefined

export interface CatalogListParams {
  page: number
  search: string | undefined
  sortBy: SortField
  sortOrder: SortOrder
  limit?: number
}

export const gamesQuery = (
  viewer: CatalogViewer,
  {
    page,
    search,
    sortBy,
    sortOrder,
    limit,
    platforms,
  }: CatalogListParams & { platforms?: string[] }
) =>
  queryOptions<UseGamesProps>({
    queryKey: [
      'games',
      page,
      search,
      sortBy,
      sortOrder,
      limit,
      platforms?.join(',') ?? '',
      viewer,
    ],
    queryFn: async () =>
      api.getGames(page, search, sortBy, sortOrder, limit, platforms),
    staleTime: CATALOG_STALE_MS,
    placeholderData: keepSameViewerData(viewer),
  })

export const comingSoonQuery = (
  viewer: CatalogViewer,
  { page, search, sortBy, sortOrder, limit }: CatalogListParams
) =>
  queryOptions<UseGamesProps>({
    queryKey: ['comingSoon', page, search, sortBy, sortOrder, limit, viewer],
    queryFn: async () =>
      api.getComingSoon(page, search, sortOrder, sortBy, limit),
    staleTime: CATALOG_STALE_MS,
    placeholderData: keepSameViewerData(viewer),
  })

export const featuredGamesQuery = (viewer: CatalogViewer) =>
  queryOptions<GamesFromHomePageResponse>({
    queryKey: ['gamesFeatured', viewer],
    queryFn: async () => api.getGamesFeatured(),
    staleTime: CATALOG_STALE_MS,
    placeholderData: keepSameViewerData(viewer),
  })

export const similarGamesQuery = (
  viewer: CatalogViewer,
  igdbId: string | undefined
) =>
  queryOptions<SimilarGamesResponse>({
    queryKey: ['similarGames', igdbId, viewer],
    queryFn: async () => api.getSimilarGames(igdbId),
    staleTime: CATALOG_STALE_MS,
    placeholderData: keepSameViewerData(viewer),
  })
