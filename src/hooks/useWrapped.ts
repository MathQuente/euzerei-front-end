import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from './useApi'

export const wrappedKey = (userId: string, year: number) => [
  'wrapped',
  userId,
  year,
]

export function useWrapped(userId: string, year: number) {
  return useQuery({
    queryKey: wrappedKey(userId, year),
    queryFn: () => api.getWrapped(year),
    enabled: Boolean(userId),
    // Os números mudam se a biblioteca mudar, mas não a cada foco da aba.
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    // Sem zerado no ano é resposta definitiva, não falha de rede.
    retry: (count: number, error: unknown) =>
      !isWrappedMissing(error) && count < 2,
  })
}

export function isWrappedMissing(error: unknown) {
  return isAxiosError(error) && error.response?.status === 404
}
