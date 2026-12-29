import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BackButton } from '../components/backButton'
import { Button } from '../components/button'
import { textLink } from '../components/homeComponents/styles'
import { ListCard } from '../components/lists/listCard'
import { NewListDialog } from '../components/lists/newListDialog'
import { Pagination } from '../components/pagination'
import { StatusMessage } from '../components/statusMessage'
import { api } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { PUBLIC_USER_PROFILE_KEY } from '../hooks/useCanonicalUserUrl'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useMyLists, useUserLists } from '../hooks/useLists'
import { MAX_LISTS } from '../utils/gameList'
import { userPath } from '../utils/userPath'

const PER_PAGE = 24

export function UserListsPage() {
  const { userId: ref } = useParams()
  const { user: me, loading } = useAuth()
  const [params, setParams] = useSearchParams()
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()
  const page = Math.max(1, Math.trunc(Number(params.get('pagina'))) || 1)

  const profile = useQuery({
    queryKey: [PUBLIC_USER_PROFILE_KEY, ref],
    queryFn: () => api.getUserProfile(ref ?? null),
    enabled: !!ref,
  })
  const user = profile.data?.user
  const own = Boolean(user && me?.id === user.id)
  const options = { pageIndex: page - 1, limit: PER_PAGE }
  const mine = useMyLists({ ...options, enabled: own })
  const theirs = useUserLists(user?.id, {
    ...options,
    enabled: !own && !loading,
  })
  const lists = own ? mine : theirs

  useDocumentTitle(user ? `Listas de ${user.userName}` : 'Listas')

  const error = profile.error ?? lists.error
  if (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined
    return (
      <>
        <BackButton className="mt-4" />
        <StatusMessage
          variant={status === 404 ? 'not-found' : 'error'}
          title={
            status === 404
              ? 'Perfil não encontrado'
              : 'Não foi possível carregar as listas'
          }
          description="Tente de novo em instantes."
        />
      </>
    )
  }

  const total = lists.data?.total ?? 0

  return (
    <>
      <BackButton className="mt-4" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="break-words font-display text-titulo-pagina font-extrabold text-white">
          Listas{user && ` de @${user.userName}`}
        </h1>
        {own && (
          <Button
            variant="secondary"
            size="md"
            disabled={total >= MAX_LISTS}
            onClick={() => setCreating(true)}
          >
            Nova lista
          </Button>
        )}
      </div>

      {!lists.data ? (
        <div
          className="mt-6 h-56 animate-pulse rounded-lg bg-dark-bg-light"
          aria-busy="true"
        />
      ) : lists.data.lists.length === 0 ? (
        <p className="mt-6 text-gray-400">
          {total === 0 ? 'Nenhuma lista ainda.' : 'Nada nesta página. '}
          {user && total === 0 && (
            <>
              {' '}
              <Link to={userPath(user)} className={textLink}>
                Voltar ao perfil
              </Link>
            </>
          )}
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {lists.data.lists.map(list => (
            <li key={list.id} className="min-w-0">
              <ListCard list={list} />
            </li>
          ))}
        </ul>
      )}

      {total > PER_PAGE && (
        <Pagination
          currentPage={page}
          totalPages={Math.ceil(total / PER_PAGE)}
          totalItems={total}
          itemsPerPage={PER_PAGE}
          onPageChange={next => setParams({ pagina: String(next) })}
        />
      )}

      {creating && (
        <NewListDialog
          submitLabel="Criar e adicionar jogos"
          onClose={() => setCreating(false)}
          onCreated={id => navigate(`/listas/${id}/editar`)}
        />
      )}
    </>
  )
}
