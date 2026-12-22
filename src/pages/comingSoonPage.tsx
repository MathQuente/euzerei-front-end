import { useState } from 'react'
import { BackButton } from '../components/backButton'
import { CatalogError } from '../components/catalogError'
import { GameGridSkeleton } from '../components/gameGridSkeleton'
import { GameListPage } from '../components/gameListPage'
import { StatusMessage } from '../components/statusMessage'
import { useComingSoon } from '../hooks/useComingSoon'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { SortField, SortOrder } from '../interfaces/games'
import { parsePage } from '../utils/parsePage'

export function ComingSoonPage() {
  useDocumentTitle('Em breve')
  const [page, setPage] = useState(() => {
    const url = new URL(window.location.toString())

    return parsePage(url.searchParams.get('page'))
  })

  const [search] = useState(() => {
    const url = new URL(window.location.toString())
    return url.searchParams.get('search') ?? ''
  })

  const [sortField, setSortField] = useState<SortField>(() => {
    const url = new URL(window.location.toString())
    const v = url.searchParams.get('sortField')
    return v === 'releaseDate'
      ? 'releaseDate'
      : v === 'rating'
        ? 'rating'
        : 'name'
  })

  const [sortOrder, setSortOrder] = useState<SortOrder>(() => {
    const url = new URL(window.location.toString())
    const v = url.searchParams.get('sortOrder')
    return v === 'desc' ? 'desc' : 'asc'
  })

  const LIMIT = 48
  const { ComingSoon, isError, refetch } = useComingSoon({
    page,
    search,
    sortBy: sortField,
    sortOrder,
    limit: LIMIT,
  })

  if (!ComingSoon) {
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
      <BackButton className="mt-4" />
      <h1 className="sr-only">Em breve</h1>
      <GameListPage
        games={ComingSoon}
        page={page}
        pageSize={LIMIT}
        setPage={setPage}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        sortField={sortField}
        setSortField={setSortField}
        defaultSort={{ field: 'name', order: 'asc' }}
        emptyState={
          <StatusMessage
            variant="empty"
            title="Nenhum jogo em breve"
            description="Nenhum jogo programado para lançamento no momento."
          />
        }
      />
    </>
  )
}
