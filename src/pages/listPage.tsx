import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Copy, EyeOff, MoreHorizontal } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '../components/backButton'
import { Button, buttonClasses } from '../components/button'
import { ConfirmDialog } from '../components/confirmDialog'
import { GameCard } from '../components/gamesComponents/gameCard'
import { textLink } from '../components/homeComponents/styles'
import { EmptyList } from '../components/lists/emptyList'
import { LikeButton } from '../components/lists/likeButton'
import { ListRows } from '../components/lists/listRows'
import { RankBadge } from '../components/lists/rankBadge'
import { ReportReviewDialog } from '../components/reportReviewDialog'
import { StatusMessage } from '../components/statusMessage'
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants/messages'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import {
  useCloneList,
  useDeleteList,
  useLikeList,
  useList,
  useReportList,
} from '../hooks/useLists'
import { focusRing } from '../styles/focus'
import type { GameList } from '../types/lists'
import { compactCount } from '../utils/compactCount'
import { notify } from '../utils/notify'
import { userPath } from '../utils/userPath'

type View = 'grid' | 'rows'

const menuItem =
  'flex min-h-11 cursor-pointer items-center rounded-md px-3 text-sm outline-none data-[highlighted]:bg-dark-bg-lighter data-[disabled]:cursor-default data-[disabled]:text-gray-500'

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
  const { user } = useAuth()
  const like = useLikeList(list.id)
  const clone = useCloneList()
  const { report, isReporting } = useReportList(list.id)
  const [reporting, setReporting] = useState(false)
  // Dois cliques no mesmo instante não podem criar duas cópias.
  const cloning = useRef(false)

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

  const signIn = () => {
    sessionStorage.setItem('redirectAfterLogin', `/listas/${list.id}`)
    navigate('/auth')
  }

  const cloneList = () => {
    if (!user?.id) return signIn()
    if (cloning.current) return
    cloning.current = true
    clone.mutate(list.id, {
      onSuccess: ({ id }) => navigate(`/listas/${id}/editar`),
      onSettled: () => {
        cloning.current = false
      },
    })
  }

  // Lista sem jogos ainda não tem o que curtir nem o que copiar.
  const social = !list.isOwner && amount > 0
  const canCopyLink = list.visibility === 'PUBLIC' && !list.hidden
  const hasMenu = list.isOwner || Boolean(user?.id)

  return (
    <>
      <BackButton className="mt-4" />

      {list.isOwner && list.hidden && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Oculta pela moderação: só você vê.</strong> Você pode editar
            ou excluir. Ela volta ao ar se a moderação restaurar.
          </p>
        </div>
      )}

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
            {list.isOwner &&
              list.likesAmount > 0 &&
              ` · ${compactCount(list.likesAmount)} ${list.likesAmount === 1 ? 'curtida' : 'curtidas'}`}
          </p>
          {list.clonedFrom && (
            <p className="mt-1 text-sm text-gray-400">
              Clonada de{' '}
              <Link
                to={`/listas/${list.clonedFrom.listId}`}
                className={textLink}
              >
                @{list.clonedFrom.userName ?? 'alguém'}
              </Link>
            </p>
          )}
          {list.description && (
            <p className="mt-3 max-w-[68ch] whitespace-pre-line break-words text-corpo text-gray-300">
              {list.description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {social && (
            <LikeButton
              liked={list.likedByMe}
              amount={list.likesAmount}
              disabled={like.isPending}
              onToggle={() =>
                user?.id ? like.mutate(!list.likedByMe) : signIn()
              }
            />
          )}
          {social && (
            <Button
              variant="secondary"
              size="md"
              className="gap-2 max-md:flex-1"
              aria-busy={clone.isPending}
              onClick={cloneList}
            >
              <Copy className="size-4" aria-hidden="true" />
              Clonar
            </Button>
          )}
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
          {canCopyLink && (
            <Button variant="secondary" size="md" onClick={copyLink}>
              Copiar link
            </Button>
          )}
          {hasMenu && (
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
                  {list.isOwner ? (
                    <DropdownMenu.Item
                      onSelect={() => setConfirming(true)}
                      className={`${menuItem} text-red-300`}
                    >
                      Excluir lista
                    </DropdownMenu.Item>
                  ) : (
                    <>
                      {list.likedByMe && (
                        <DropdownMenu.Item
                          disabled={like.isPending}
                          onSelect={() => like.mutate(false)}
                          className={`${menuItem} text-gray-200`}
                        >
                          Remover curtida
                        </DropdownMenu.Item>
                      )}
                      <DropdownMenu.Item
                        disabled={list.reportedByMe}
                        onSelect={() => setReporting(true)}
                        className={`${menuItem} text-gray-200`}
                      >
                        {list.reportedByMe ? 'Denunciada' : 'Denunciar'}
                      </DropdownMenu.Item>
                    </>
                  )}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          )}
        </div>
      </div>

      {amount === 0 ? (
        <EmptyList list={list} />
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
                  <div className={`relative ${list.ranked ? 'mb-4' : ''}`}>
                    <GameCard
                      game={item}
                      size="medium"
                      enableModal
                      statusBar={false}
                      showTag={false}
                    />
                    {list.ranked && (
                      <RankBadge
                        position={index + 1}
                        className="-bottom-4 left-1/2 -translate-x-1/2"
                      />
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
            <ListRows items={list.items} ranked={list.ranked} played={played} />
          )}
        </>
      )}

      <ReportReviewDialog
        open={reporting}
        onOpenChange={setReporting}
        onReport={report}
        isReporting={isReporting}
        title="Denunciar esta lista?"
        authorName={list.title}
        dateLabel={`@${owner}`}
        excerpt={list.description ?? ''}
      />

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
