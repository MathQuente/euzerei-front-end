import { ListOrdered } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMyLists, useUserLists } from '../../hooks/useLists'
import { MAX_LISTS } from '../../utils/gameList'
import { userPath } from '../../utils/userPath'
import { Button } from '../button'
import { inlineAction, sectionTitle, textLink } from '../homeComponents/styles'
import { ListCard } from './listCard'
import { NewListDialog } from './newListDialog'

const PREVIEW = 3

export function ListsSection({
  userId,
  userName,
  own,
}: {
  userId: string
  userName?: string | null
  own: boolean
}) {
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()
  const mine = useMyLists({ limit: PREVIEW, enabled: own })
  const theirs = useUserLists(userId, { limit: PREVIEW, enabled: !own })
  const { data, isError, refetch } = own ? mine : theirs

  if (!own && !data?.total) return null
  if (own && !data && !isError) return null

  const total = data?.total ?? 0
  const full = total >= MAX_LISTS

  return (
    <section
      aria-labelledby="lists-title"
      className="mt-8 border-t border-dark-border pt-6"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2
          id="lists-title"
          className={`flex items-center gap-2 ${sectionTitle}`}
        >
          <ListOrdered
            className="size-5 text-primary-light"
            aria-hidden="true"
          />
          Listas
        </h2>
        {own && total > 0 && (
          <Button
            variant="secondary"
            onClick={() => setCreating(true)}
            disabled={full}
          >
            Nova lista
          </Button>
        )}
        {total > PREVIEW && (
          <Link
            to={`${userPath({ id: userId, userName })}/listas`}
            className={`ml-auto text-sm ${textLink}`}
          >
            Ver todas ({total})
          </Link>
        )}
      </div>

      {full && own && (
        <p className="mt-1 text-sm text-gray-400">
          Você chegou ao limite de {MAX_LISTS} listas.
        </p>
      )}

      {!data ? (
        <p className="mt-1 text-sm text-gray-400">
          Não foi possível carregar suas listas.{' '}
          <button
            type="button"
            onClick={() => refetch()}
            className={inlineAction}
          >
            Tentar de novo
          </button>
        </p>
      ) : total === 0 ? (
        <p className="mt-1 text-sm text-gray-400">
          Junte jogos em listas, em ordem ou não.{' '}
          <button
            type="button"
            onClick={() => setCreating(true)}
            className={inlineAction}
          >
            Criar primeira lista
          </button>
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5">
          {data.lists.map(list => (
            <li key={list.id} className="min-w-0">
              <ListCard list={list} />
            </li>
          ))}
        </ul>
      )}

      {creating && (
        <NewListDialog
          submitLabel="Criar e adicionar jogos"
          onClose={() => setCreating(false)}
          onCreated={id => navigate(`/listas/${id}/editar`)}
        />
      )}
    </section>
  )
}
