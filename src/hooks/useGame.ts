import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import type { GameResponse } from '../types/games'
import { isValidIgdbId } from '../utils/isValidIgdbId'
import { similarGamesQuery } from './catalogQueries'
import { api } from './useApi'
import { useAuth } from './useAuth'

export const DETAIL_STALE_MS = 30_000

export const useGame = (igdbId: string | undefined) => {
  const isValidId = isValidIgdbId(igdbId)
  const { user } = useAuth()

  const {
    data: GameResponse,
    isError: isGameError,
    error,
    refetch,
  } = useQuery<GameResponse>({
    queryKey: ['game', igdbId],
    queryFn: async () => api.getGame(igdbId),
    staleTime: DETAIL_STALE_MS,
    enabled: isValidId,
  })

  const { data: SimilarGames } = useQuery({
    ...similarGamesQuery(user?.id ?? null, igdbId),
    enabled: isValidId,
  })

  const isNotFound = isAxiosError(error) && error.response?.status === 404

  return {
    GameResponse,
    SimilarGames,
    isValidId,
    isNotFound,
    isLoadFailed: isGameError && !isNotFound && !GameResponse,
    refetch,
  }
}
