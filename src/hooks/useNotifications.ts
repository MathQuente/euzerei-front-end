import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { ERROR_MESSAGES } from '../constants/messages'
import type {
  MarkReadPayload,
  NotificationPage,
  UnreadCountResponse,
} from '../types/notification'
import { notify } from '../utils/notify'
import { api } from './useApi'

export const notificationsKey = (userId: string) => ['notifications', userId]
const unreadKey = (userId: string) => ['notifications', userId, 'unread']
const listKey = (userId: string) => ['notifications', userId, 'list']

/** Sem intervalo: consulta ao abrir o app e ao voltar para a aba. */
export function useUnreadCount(userId: string) {
  const { data } = useQuery<UnreadCountResponse>({
    queryKey: unreadKey(userId),
    queryFn: () => api.getUnreadNotificationCount(),
    enabled: Boolean(userId),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  })
  return data?.count ?? 0
}

export function useNotificationList(userId: string, open: boolean) {
  return useInfiniteQuery({
    queryKey: listKey(userId),
    queryFn: ({ pageParam }) => api.getNotifications(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last: NotificationPage) => last.nextCursor ?? undefined,
    enabled: Boolean(userId) && open,
    // Fechou o painel, descarta: a próxima abertura busca do começo.
    gcTime: 0,
  })
}

export function useMarkNotificationsRead(userId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: MarkReadPayload) =>
      api.markNotificationsRead(payload),
    onMutate: async payload => {
      await queryClient.cancelQueries({ queryKey: notificationsKey(userId) })
      const isTarget = (id: string) =>
        'before' in payload || payload.ids.includes(id)

      queryClient.setQueryData<InfiniteData<NotificationPage>>(
        listKey(userId),
        data =>
          data && {
            ...data,
            pages: data.pages.map(page => ({
              ...page,
              items: page.items.map(item =>
                isTarget(item.id) ? { ...item, read: true } : item
              ),
            })),
          }
      )
      queryClient.setQueryData<UnreadCountResponse>(
        unreadKey(userId),
        data =>
          data && {
            count:
              'before' in payload
                ? 0
                : Math.max(0, data.count - payload.ids.length),
          }
      )
    },
    onError: error =>
      notify.failure(error, ERROR_MESSAGES.markNotificationsRead),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: notificationsKey(userId) }),
  })
}
