import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { MoreHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '../components/backButton'
import { Button, buttonClasses } from '../components/button'
import { ConfirmDialog } from '../components/confirmDialog'
import { GameCard } from '../components/gamesComponents/gameCard'
import { coverLink, textLink } from '../components/homeComponents/styles'
import { StatusMessage } from '../components/statusMessage'
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants/messages'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useDeleteList, useList } from '../hooks/useLists'
import { focusRing } from '../styles/focus'
import type { GameList } from '../types/lists'
import { gamePath } from '../utils/gamePath'
import { notify } from '../utils/notify'
import { userPath } from '../utils/userPath'

type View = 'grid' | 'rows'

const VIEWS: { value: View; label: string }[] = [
  { value: 'grid', label: 'Grade' },
  { value: 'rows', label: 'Linhas' },
]

export function ListPage() {
  const { listId } = useParams()
  const { data: list, error, refetch } = useList(listId)

  useDocumentTitle(list?.title ?? 'Lista')

  if (list) return <ListView key={list.id} list={list} />

  const status = isAxiosError(error) ? error.response?.status : undefined
  if (status === 400 || status === 404) {
    return (
      <>
        <BackButton className="mt-4" />
        <StatusMessage
          variant="not-found"
          title="Lista não encontrada"
          description="Ela foi apagada ou é privada."
        />
      </>
    )
  }

  if (error) {
    return (
      <>
        <BackButton className="mt-4" />
        <StatusMessage
          variant="error"
          icon="offline"
          title="Não foi possível abrir a lista"
          description="Tente de novo em instantes."
          primaryAction={
            <Button variant="secondary" size="md" onClick={() => refetch()}>
              Tentar de novo
            </Button>
          }
        />
      </>
    )
  }

  return (
    <div className="mt-4 flex flex-col gap-4" aria-busy="true">
      <div className="h-8 w-2/3 animate-pulse rounded bg-dark-bg-light" />
      <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
        {['a', 'b', 'c', 'd', 'e', 'f'].map(key => (
          <div
            key={key}
            className="aspect-[3/4] animate-pulse rounded-lg bg-dark-bg-light"
          />
        ))}
      </div>
    </div>
  )
}

function ListView({ list }: { list: GameList }) {
  const [view, setView] = useState<View>('grid')
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { mutate: remove, isPending: removing } = useDeleteList()

  const owner = list.owner.userName ?? 'alguém'
  const amount = list.items.length
  const played = new Set(list.playedIds ?? [])
  const playedCount = list.items.filter(item => played.has(item.igdbId)).length

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      notify.success(SUCCESS_MESSAGES.linkCopied)
    } catch (error) {
      notify.failure(error, ERROR_MESSAGES.copyLink)
    }
  }

  return (
    <>
      <BackButton className="mt-4" />

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h1 className="break-words font-display text-titulo-pagina font-extrabold leading-tight text-white">
            {list.title}
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            {list.ranked ? 'Lista ranqueada' : 'Lista'} de{' '}
            <Link to={userPath(list.owner)} className={textLink}>
              @{owner}
            </Link>{' '}
            · {amount} {amount === 1 ? 'jogo' : 'jogos'}
            {list.visibility === 'PRIVATE' && ' · privada'}
          </p>
          {list.description && (
            <p className="mt-3 max-w-[68ch] whitespace-pre-line break-words text-corpo text-gray-300">
              {list.description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 gap-2">
          {list.isOwner && (
            <Link
              to={`/listas/${list.id}/editar`}
              className={buttonClasses({
                size: 'md',
                className: 'max-md:flex-1',
              })}
            >
              Editar
            </Link>
          )}
          {list.visibility === 'PUBLIC' && (
            <Button variant="secondary" size="md" onClick={copyLink}>
              Copiar link
            </Button>
          )}
          {list.isOwner && (
            <DropdownMenu.Root modal={false}>
              <DropdownMenu.Trigger
                aria-label="Mais ações"
                className={buttonClasses({
                  variant: 'secondary',
                  size: 'md',
                  className: 'min-w-11',
                })}
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={4}
                  className="z-50 rounded-lg border border-dark-border bg-dark-bg-light p-1 shadow-lg"
                >
                  <DropdownMenu.Item
                    onSelect={() => setConfirming(true)}
                    className="flex min-h-11 cursor-pointer items-center rounded-md px-3 text-sm text-red-300 outline-none data-[highlighted]:bg-dark-bg-lighter"
                  >
                    Excluir lista
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          )}
        </div>
      </div>

      {amount === 0 ? (
        <div className="mt-8 flex flex-col items-start gap-3 border-t border-dark-border pt-6">
          <p className="text-gray-400">Nenhum jogo ainda.</p>
          {list.isOwner && (
            <Link to={`/listas/${list.id}/editar`} className={buttonClasses()}>
              Adicionar jogos
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {list.playedIds ? (
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <span>
                  Você jogou{' '}
                  <strong className="text-white">
                    {playedCount} de {amount}
                  </strong>
                </span>
                <progress
                  value={playedCount}
                  max={amount}
                  aria-label="Jogados da lista"
                  className="h-1.5 w-32 overflow-hidden rounded-full sm:w-56 [&::-moz-progress-bar]:bg-primary-light [&::-webkit-progress-bar]:bg-dark-bg-lighter [&::-webkit-progress-value]:bg-primary-light"
                />
              </div>
            ) : (
              <span />
            )}
            <fieldset className="flex rounded-md border border-dark-border p-0.5">
              <legend className="sr-only">Como mostrar</legend>
              {VIEWS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={view === value}
                  onClick={() => setView(value)}
                  className={`min-h-9 rounded px-3 text-sm max-sm:min-h-11 ${focusRing} ${view === value ? 'bg-dark-bg-lighter text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  {label}
                </button>
              ))}
            </fieldset>
          </div>

          {view === 'grid' ? (
            <ol className="mt-4 grid list-none grid-cols-3 gap-2 p-0 sm:gap-4 md:grid-cols-4 lg:grid-cols-6 wide:grid-cols-8">
              {list.items.map((item, index) => (
                <li key={item.igdbId} className="min-w-0">
                  <div className="relative">
                    <GameCard
                      game={item}
                      size="medium"
                      enableModal
                      statusBar={false}
                      showTag={false}
                    />
                    {list.ranked && (
                      <span className="pointer-events-none absolute left-0 top-0 z-20 min-w-8 rounded-br-lg rounded-tl-lg bg-dark-bg-darker px-2 py-1 text-center font-display text-base font-extrabold text-white sm:text-lg">
                        {index + 1}
                      </span>
                    )}
                  </div>
                  {item.note && (
                    <p
                      className="mt-1.5 truncate text-xs text-gray-400"
                      title={item.note}
                    >
                      <span className="text-primary-link">Nota:</span>{' '}
                      {item.note}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <ol className="mt-4 list-none p-0">
              {list.items.map((item, index) => (
                <li
                  key={item.igdbId}
                  className="flex items-start gap-3 border-t border-dark-border py-3.5 sm:gap-4"
                >
                  {list.ranked && (
                    <span className="w-9 shrink-0 text-right font-display text-xl font-extrabold text-white">
                      {index + 1}
                    </span>
                  )}
                  <Link
                    to={gamePath(item)}
                    className={`${coverLink} w-16 shrink-0 sm:w-20`}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <span className="block aspect-[3/4] overflow-hidden rounded-lg bg-dark-bg-light">
                      {item.coverUrl && (
                        <img
                          src={item.coverUrl}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </span>
                  </Link>
                  <div className="min-w-0">
                    <Link
                      to={gamePath(item)}
                      className={`rounded-sm font-semibold text-white hover:text-primary-link ${focusRing}`}
                    >
                      {item.name}
                    </Link>
                    {played.has(item.igdbId) && (
                      <span className="ml-2 whitespace-nowrap text-xs text-green-300">
                        ✓ Jogado
                      </span>
                    )}
                    {item.note && (
                      <p className="mt-1 max-w-[62ch] whitespace-pre-line break-words text-sm text-gray-300">
                        {item.note}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Excluir “${list.title}”?`}
        description="A lista e as notas somem. Os jogos continuam na sua biblioteca."
        confirmLabel="Excluir lista"
        isLoading={removing}
        lockWhileLoading
        onConfirm={() =>
          remove(list.id, {
            onSuccess: async () => {
              await navigate('/userLibrary', { replace: true })
              queryClient.removeQueries({
                predicate: query => query.queryKey.includes(list.id),
              })
            },
          })
        }
      />
    </>
  )
}
