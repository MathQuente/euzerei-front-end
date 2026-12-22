import { useQuery } from '@tanstack/react-query'
import { type CatalogListParams, comingSoonQuery } from './catalogQueries'
import { useAuth } from './useAuth'

export const useComingSoon = (params: CatalogListParams) => {
  const { user } = useAuth()
  const {
    data: ComingSoon,
    isError,
    refetch,
  } = useQuery(comingSoonQuery(user?.id ?? null, params))

  return { ComingSoon, isError, refetch }
}
