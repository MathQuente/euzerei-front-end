import { useQuery } from '@tanstack/react-query'
import { featuredGamesQuery } from './catalogQueries'
import { useAuth } from './useAuth'

export const useFeaturedGames = () => {
  const { user } = useAuth()
  const { data: gamesFeatured, isLoading: isLoadingFeatured } = useQuery(
    featuredGamesQuery(user?.id ?? null)
  )

  return { gamesFeatured, isLoadingFeatured }
}
