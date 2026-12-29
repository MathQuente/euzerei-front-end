import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  ERROR_MESSAGES,
  LIST_REPORT_MESSAGES,
  SUCCESS_MESSAGES,
} from '../constants/messages'
import type { GameList, ListDetails, SaveListBody } from '../types/lists'
import type { ReportReason } from '../types/review'
import { notify } from '../utils/notify'
import { classifyReportError } from '../utils/reportErrors'
import { api } from './useApi'
import { useAuth } from './useAuth'
import type { ReportResult } from './useReportReview'

// Quem está logado entra na chave: lista privada não pode sobrar em cache.
const LISTS = 'lists'

export function useMyLists({
  pageIndex = 0,
  limit = 24,
  igdbId,
  enabled = true,
}: {
  pageIndex?: number
  limit?: number
  igdbId?: number
  enabled?: boolean
} = {}) {
  const { user } = useAuth()
  return useQuery({
    queryKey: [LISTS, user?.id ?? null, 'mine', pageIndex, limit, igdbId],
    queryFn: () => api.getMyLists({ pageIndex, limit, igdbId }),
    enabled: enabled && Boolean(user?.id),
    placeholderData: keepPreviousData,
  })
}

export function useUserLists(
  userId: string | undefined,
  { pageIndex = 0, limit = 24, enabled = true } = {}
) {
  return useQuery({
    queryKey: [LISTS, 'public', userId, pageIndex, limit],
    queryFn: () => api.getUserLists(userId ?? '', { pageIndex, limit }),
    enabled: enabled && Boolean(userId),
  })
}

export function useList(listId: string | undefined, { editing = false } = {}) {
  const { user, loading } = useAuth()
  return useQuery({
    queryKey: [LISTS, user?.id ?? null, 'detail', listId],
    queryFn: () => api.getList(listId ?? ''),
    enabled: Boolean(listId) && !loading,
    // O editor guarda o próprio rascunho: parte sempre do servidor.
    refetchOnMount: editing ? 'always' : true,
    refetchOnWindowFocus: !editing,
    refetchOnReconnect: !editing,
  })
}

function useInvalidateLists() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: [LISTS] })
}

function useListDetailCache(listId: string) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const queryKey = [LISTS, user?.id ?? null, 'detail', listId]
  const patch = (change: (list: GameList) => Partial<GameList>) =>
    queryClient.setQueryData<GameList>(
      queryKey,
      list => list && { ...list, ...change(list) }
    )
  return { queryClient, queryKey, patch }
}

export function useLikeList(listId: string) {
  const { queryClient, queryKey, patch } = useListDetailCache(listId)
  const set = (liked: boolean) =>
    patch(list =>
      list.likedByMe === liked
        ? {}
        : {
            likedByMe: liked,
            likesAmount: list.likesAmount + (liked ? 1 : -1),
          }
    )

  return useMutation({
    mutationFn: (liked: boolean) => api.setListLike(listId, liked),
    onMutate: async liked => {
      await queryClient.cancelQueries({ queryKey })
      set(liked)
    },
    onError: (error, liked) => {
      set(!liked)
      notify.failure(error, ERROR_MESSAGES.likeList)
    },
    // O detalhe já foi ajustado na hora: o resto só refaz a busca quando for aberto.
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: [LISTS],
        refetchType: 'none',
      }),
  })
}

export function useCloneList() {
  const invalidate = useInvalidateLists()
  return useMutation({
    mutationFn: (listId: string) => api.cloneList(listId),
    onSuccess: () => {
      invalidate()
      notify.success(SUCCESS_MESSAGES.listCloned)
    },
    onError: error => notify.failure(error, ERROR_MESSAGES.cloneList),
  })
}

export function useReportList(listId: string) {
  const { queryClient, queryKey, patch } = useListDetailCache(listId)
  const mutation = useMutation({
    mutationFn: (reason: ReportReason) => api.reportList(listId, reason),
  })

  async function report(reason: ReportReason): Promise<ReportResult> {
    try {
      await mutation.mutateAsync(reason)
      patch(() => ({ reportedByMe: true }))
      notify.success(SUCCESS_MESSAGES.reviewReported)
    } catch (error) {
      const failure = classifyReportError(error, LIST_REPORT_MESSAGES)
      if (failure.outcome === 'retry') {
        return { closed: false, error: failure.message }
      }
      if (failure.outcome === 'already') {
        patch(() => ({ reportedByMe: true }))
        notify.info(failure.message)
      }
      if (failure.outcome === 'gone') {
        await queryClient.invalidateQueries({ queryKey })
        notify.info(failure.message)
      }
      if (failure.outcome === 'own') notify.error(failure.message)
    }
    return { closed: true, error: null }
  }

  return { report, isReporting: mutation.isPending }
}

export function useCreateList() {
  const invalidate = useInvalidateLists()
  return useMutation({
    mutationFn: (details: ListDetails) => api.createList(details),
    onSuccess: invalidate,
    onError: error => notify.failure(error, ERROR_MESSAGES.createList),
  })
}

export function useSaveList(listId: string) {
  const invalidate = useInvalidateLists()
  return useMutation({
    mutationFn: (body: SaveListBody) => api.saveList(listId, body),
    onSuccess: () => {
      invalidate()
      notify.success(SUCCESS_MESSAGES.listSaved)
    },
  })
}

export function useDeleteList() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (listId: string) => api.deleteList(listId),
    onSuccess: (_data, listId) => {
      // O detalhe aberto fica: quem excluiu o remove depois de sair da página.
      queryClient.invalidateQueries({
        queryKey: [LISTS],
        predicate: query => !query.queryKey.includes(listId),
      })
      notify.success(SUCCESS_MESSAGES.listDeleted)
    },
    onError: error => notify.failure(error, ERROR_MESSAGES.deleteList),
  })
}

export function useToggleListGame(igdbId: number) {
  const invalidate = useInvalidateLists()
  return useMutation({
    mutationFn: ({ listId, add }: { listId: string; add: boolean }) =>
      add
        ? api.addListItem(listId, igdbId)
        : api.removeListItem(listId, igdbId),
    onSuccess: async (_data, { add }) => {
      await invalidate()
      notify.success(
        add ? SUCCESS_MESSAGES.addedToList : SUCCESS_MESSAGES.removedFromList
      )
    },
    onError: error => notify.failure(error, ERROR_MESSAGES.updateList),
  })
}
