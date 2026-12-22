import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { SortField, SortOrder } from '../interfaces/games'
import { gamesQuery } from './catalogQueries'
import { useAuth } from './useAuth'

export const useGames = (
  page: number,
  search: string | undefined,
  sortBy: SortField,
  sortOrder: SortOrder,
  limit?: number,
  options?: {
    prefetchNext?: boolean
    platforms?: string[]
    enabled?: boolean
  }
) => {
  const { user } = useAuth()
  const viewer = user?.id ?? null
  const queryClient = useQueryClient()
  const platforms = options?.platforms
  const platformsKey = platforms?.join(',') ?? ''

  const {
    data: GamesResponse,
    isLoading,
    isError,
    isPlaceholderData,
    refetch,
  } = useQuery({
    ...gamesQuery(viewer, {
      page,
      search,
      sortBy,
      sortOrder,
      limit,
      platforms,
    }),
    enabled: options?.enabled ?? true,
  })

  const total = GamesResponse?.total
  const prefetchNext = options?.prefetchNext === true
  useEffect(() => {
    if (!prefetchNext || isPlaceholderData || !limit || !total) return
    if (page * limit >= total) return
    queryClient.prefetchQuery(
      gamesQuery(viewer, {
        page: page + 1,
        search,
        sortBy,
        sortOrder,
        limit,
        platforms: platformsKey ? platformsKey.split(',') : undefined,
      })
    )
  }, [
    prefetchNext,
    isPlaceholderData,
    page,
    limit,
    total,
    search,
    sortBy,
    sortOrder,
    platformsKey,
    viewer,
    queryClient,
  ])

  return {
    GamesResponse,
    isLoading,
    isError,
    refetch,
    isChangingPage: isPlaceholderData,
  }
}
