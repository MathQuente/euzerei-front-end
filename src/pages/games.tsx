import { useState } from 'react'
import { CatalogError } from '../components/catalogError'
import { GameGridSkeleton } from '../components/gameGridSkeleton'
import { GameListPage } from '../components/gameListPage'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useGames } from '../hooks/useGames'
import type { SortField, SortOrder } from '../interfaces/games'
import {
  CATALOG_PLATFORMS,
  parseCatalogPlatforms,
} from '../utils/catalogPlatforms'
import { parseSortOrder, sortFieldsFor } from '../utils/listSort'
import { parsePage } from '../utils/parsePage'

export function Games() {
  useDocumentTitle('Jogos')
  const [page, setPage] = useState(() => {
    const url = new URL(window.location.toString())
    return parsePage(url.searchParams.get('page'))
  })

  const [sortField, setSortField] = useState<SortField>(() => {
    const url = new URL(window.location.toString())
    const v = url.searchParams.get('sortField')
    return sortFieldsFor('games').find(field => field === v) ?? 'popularity'
  })

  const [sortOrder, setSortOrder] = useState<SortOrder>(() => {
    const url = new URL(window.location.toString())
    return parseSortOrder(sortField, url.searchParams.get('sortOrder'))
  })

  const [search, setSearch] = useState(() => {
    const url = new URL(window.location.toString())
    return url.searchParams.get('search') ?? ''
  })

  const [platforms, setPlatforms] = useState(() =>
    parseCatalogPlatforms(
      new URL(window.location.toString()).searchParams.get('platforms')
    )
  )

  const LIMIT = 48
  const { GamesResponse, isError, refetch, isChangingPage } = useGames(
    page,
    search,
    sortField,
    sortOrder,
    LIMIT,
    { prefetchNext: true, platforms }
  )

  if (!GamesResponse) {
    if (isError) return <CatalogError onRetry={() => refetch()} />

    return (
      <div className="flex flex-col gap-4 w-full mt-4 animate-pulse">
        <div className="h-8 bg-dark-bg-light rounded-lg w-48" />
        <GameGridSkeleton count={LIMIT} />
      </div>
    )
  }

  return (
    <>
      <h1 className="sr-only">Jogos</h1>
      <GameListPage
        games={GamesResponse}
        page={page}
        pageSize={LIMIT}
        setPage={setPage}
        isChangingPage={isChangingPage}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        sortField={sortField}
        setSortField={setSortField}
        defaultSort={{ field: 'popularity', order: 'desc' }}
        sortFields={sortFieldsFor('games')}
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Buscar no catálogo"
        platforms={platforms}
        setPlatforms={setPlatforms}
        platformOptions={CATALOG_PLATFORMS}
        parsePlatforms={parseCatalogPlatforms}
        releaseDateDisplay={sortField === 'releaseDate' ? 'all' : 'none'}
      />
    </>
  )
}
