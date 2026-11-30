import { useQuery } from '@tanstack/react-query'
import { type CatalogListParams, comingSoonQuery } from './catalogQueries'
import { useAuth } from './useAuth'

export const useComingSoon = (params: CatalogListParams) => {
  const { user } = useAuth()
  const { data: ComingSoon } = useQuery(
    comingSoonQuery(user?.id ?? null, params)
  )

  return { ComingSoon }
}
