import { QueryClient, QueryObserver } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import {
  CATALOG_STALE_MS,
  comingSoonQuery,
  featuredGamesQuery,
  gamesQuery,
  similarGamesQuery,
} from './catalogQueries'

const params = {
  page: 1,
  search: '',
  sortBy: 'name',
  sortOrder: 'asc',
  limit: 48,
} as const

const catalogQueries = (viewer: string | null) => [
  gamesQuery(viewer, params),
  comingSoonQuery(viewer, params),
  featuredGamesQuery(viewer),
  similarGamesQuery(viewer, '10'),
]

describe('catalog queries', () => {
  it('keeps one cache entry per viewer', () => {
    const anonymous = catalogQueries(null)
    catalogQueries('u1').forEach((query, index) => {
      expect(query.queryKey).not.toEqual(anonymous[index].queryKey)
    })
  })

  it('reuses every list for the catalog stale time', () => {
    for (const query of catalogQueries(null)) {
      expect(query.staleTime).toBe(CATALOG_STALE_MS)
    }
  })

  it('is still reached by the key prefix', () => {
    const client = new QueryClient()
    for (const { queryKey } of catalogQueries('u1')) {
      client.setQueryData<unknown>(queryKey, {})
      client.invalidateQueries({ queryKey: [queryKey[0]] })
      expect(client.getQueryState(queryKey)?.isInvalidated).toBe(true)
    }
    client.clear()
  })

  it('does not collide with the library suggestions under "games"', () => {
    const client = new QueryClient()
    client.setQueryData(['games', 'u1'], { games: [] })

    for (const { queryKey } of catalogQueries('u1')) {
      expect(client.getQueryData(queryKey)).toBeUndefined()
    }
    client.clear()
  })

  it('holds the previous page only while the viewer is the same', () => {
    const client = new QueryClient()
    const first = gamesQuery('u1', params)
    client.setQueryData(first.queryKey, { games: [], total: 0 })
    const observer = new QueryObserver(client, { ...first, enabled: false })

    observer.setOptions({
      ...gamesQuery('u1', { ...params, page: 2 }),
      enabled: false,
    })
    expect(observer.getCurrentResult().data).toEqual({ games: [], total: 0 })

    observer.setOptions({ ...gamesQuery(null, params), enabled: false })
    expect(observer.getCurrentResult().data).toBeUndefined()
    client.clear()
  })
})
