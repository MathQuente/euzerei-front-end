import { useQueryClient } from '@tanstack/react-query'
import {
  useMarkNotificationsRead,
  useNotificationList,
} from '../../hooks/useNotifications'
import { textAction } from '../../styles/textAction'
import { notificationText } from '../../utils/notificationText'
import { NotificationRow } from './notificationRow'

const textButton = `min-h-9 text-xs ${textAction}`

interface NotificationPanelProps {
  userId: string
  unread: number
  onNavigate: () => void
}

export function NotificationPanel({
  userId,
  unread,
  onNavigate,
}: NotificationPanelProps) {
  const list = useNotificationList(userId, true)
  const markRead = useMarkNotificationsRead(userId)
  const queryClient = useQueryClient()

  // A moderação mudou a análise: o cache dela e da lista do jogo está velho.
  const refreshReviews = () => {
    queryClient.invalidateQueries({ queryKey: ['review', userId] })
    queryClient.invalidateQueries({ queryKey: ['communityReviews'] })
  }

  const items = list.data?.pages.flatMap(page => page.items) ?? []
  const rows = items.flatMap(item => {
    const text = notificationText(item)
    return text ? [{ item, text }] : []
  })
  const newest = items[0]?.createdAt
  // A lista também vale: a contagem pode ter falhado e voltar como zero.
  const hasUnread = unread > 0 || items.some(item => !item.read)

  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-dark-border px-4 py-2">
        <h2 className="font-display text-sm font-extrabold text-white">
          Notificações
        </h2>
        <button
          type="button"
          className={textButton}
          disabled={!newest || !hasUnread}
          onClick={() => newest && markRead.mutate({ before: newest })}
        >
          Marcar todas como lidas
        </button>
      </div>

      <div className="max-h-[min(24rem,calc(100dvh-8rem))] overflow-y-auto">
        {list.isLoading ? (
          <output className="block px-6 py-8 text-center text-corpo-s text-gray-400">
            Carregando…
          </output>
        ) : list.isError && rows.length === 0 ? (
          <div className="flex flex-col items-center gap-1 px-6 py-8 text-center text-corpo-s text-gray-400">
            <p className="font-semibold text-white">
              Não foi possível carregar
            </p>
            <p>Verifique sua conexão.</p>
            <button
              type="button"
              className={textButton}
              onClick={() => list.refetch()}
            >
              Tentar de novo
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="px-6 py-8 text-center text-corpo-s text-gray-400">
            <p className="font-semibold text-white">Nada por aqui ainda</p>
            <p>
              Avisamos sobre lançamentos da sua lista de desejos, importações,
              novos seguidores e a moderação das suas análises.
            </p>
          </div>
        ) : (
          <ul>
            {rows.map(({ item, text }) => (
              <NotificationRow
                key={item.id}
                item={item}
                text={text}
                onOpen={() => {
                  if (!item.read) markRead.mutate({ ids: [item.id] })
                  if (item.type.startsWith('REVIEW_')) refreshReviews()
                  if (item.type.startsWith('LIST_')) {
                    queryClient.invalidateQueries({ queryKey: ['lists'] })
                  }
                  onNavigate()
                }}
              />
            ))}
          </ul>
        )}

        {list.hasNextPage && (
          <div className="flex flex-col items-center border-t border-dark-border py-1">
            {list.isFetchNextPageError && (
              // biome-ignore lint/a11y/useSemanticElements: role="alert" explícito, não há elemento nativo equivalente
              <p role="alert" className="pt-1 text-xs text-gray-400">
                Não foi possível carregar mais. Tente de novo.
              </p>
            )}
            <button
              type="button"
              className={textButton}
              disabled={list.isFetchingNextPage}
              onClick={() => list.fetchNextPage()}
            >
              {list.isFetchingNextPage ? 'Carregando…' : 'Carregar mais'}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
