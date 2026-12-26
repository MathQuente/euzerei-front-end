import { ListPlus } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useMyLists, useToggleListGame } from '../../hooks/useLists'
import { MAX_LISTS, MAX_LIST_ITEMS } from '../../utils/gameList'
import { normalizeText } from '../../utils/normalizeText'
import { Button } from '../button'
import { inlineAction } from '../homeComponents/styles'
import { ListDialog } from './listDialog'
import { listFieldClass } from './listFields'
import { NewListDialog } from './newListDialog'

const SEARCH_FROM = 10

export function AddToList({
  igdbId,
  gameName,
  compact = false,
}: {
  igdbId: number
  gameName: string
  /** Na janela rápida divide a linha com o botão principal. */
  compact?: boolean
}) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [query, setQuery] = useState('')
  const { data, isError, refetch } = useMyLists({ limit: MAX_LISTS, igdbId })
  const toggle = useToggleListGame(igdbId)

  const lists = data?.lists ?? []
  const inCount = lists.filter(list => list.containsGame).length
  const term = normalizeText(query.trim())
  const visible = term
    ? lists.filter(list => normalizeText(list.title).includes(term))
    : lists

  if (!user) return null

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size={compact ? 'sm' : 'md'}
        fullWidth={!compact}
        onClick={() => setOpen(true)}
        className="gap-2"
      >
        <ListPlus className="size-4" aria-hidden="true" />
        Adicionar à lista{inCount > 0 && ` · em ${inCount}`}
      </Button>

      {open && !creating && (
        <ListDialog
          title="Adicionar à lista"
          description={`${gameName} · cada marcação salva na hora`}
          onClose={() => setOpen(false)}
        >
          {!data ? (
            <p className="text-sm text-gray-400">
              {isError ? (
                <>
                  Não foi possível carregar suas listas.{' '}
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className={inlineAction}
                  >
                    Tentar de novo
                  </button>
                </>
              ) : (
                'Carregando…'
              )}
            </p>
          ) : lists.length === 0 ? (
            <p className="text-sm text-gray-400">Você ainda não tem listas.</p>
          ) : (
            <>
              {lists.length > SEARCH_FROM && (
                <input
                  type="search"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Buscar lista"
                  aria-label="Buscar lista"
                  className={listFieldClass}
                />
              )}
              <ul className="flex max-h-[40vh] flex-col overflow-y-auto">
                {visible.map(list => {
                  const full =
                    !list.containsGame && list.gamesAmount >= MAX_LIST_ITEMS
                  return (
                    <li key={list.id}>
                      <label className="flex min-h-12 cursor-pointer items-start gap-3 py-1.5 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
                        <input
                          type="checkbox"
                          checked={list.containsGame ?? false}
                          disabled={full || toggle.isPending}
                          onChange={event =>
                            toggle.mutate({
                              listId: list.id,
                              add: event.target.checked,
                            })
                          }
                          className="mt-0.5 size-5 shrink-0 accent-primary"
                        />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-sm text-white">
                            {list.title}
                          </span>
                          <span className="text-xs text-gray-400">
                            {full
                              ? `Cheia: ${MAX_LIST_ITEMS} de ${MAX_LIST_ITEMS} jogos`
                              : `${list.gamesAmount} ${list.gamesAmount === 1 ? 'jogo' : 'jogos'}${list.visibility === 'PRIVATE' ? ' · privada' : ''}`}
                          </span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
          {data && (
            <Button
              type="button"
              variant={lists.length === 0 ? 'primary' : 'secondary'}
              size="md"
              disabled={data.total >= MAX_LISTS}
              onClick={() => setCreating(true)}
            >
              {lists.length === 0 ? 'Criar primeira lista' : 'Nova lista'}
            </Button>
          )}
        </ListDialog>
      )}

      {creating && (
        <NewListDialog
          submitLabel="Criar e adicionar este jogo"
          onClose={() => setCreating(false)}
          onCreated={listId => {
            toggle.mutate({ listId, add: true })
            setCreating(false)
          }}
        />
      )}
    </>
  )
}
