import {
  LIST_CARD_GAMES,
  authorName,
  parseListId,
} from '../../src/utils/listMeta.js'
import { safeCoverUrl } from '../../src/utils/profileMeta.js'
import { apiGet } from './profile.js'

/** Curto de propósito: lista ocultada ou fechada tem que sumir em minutos. */
export const LIST_CACHE = 'public, s-maxage=300, stale-while-revalidate=600'

export interface ListLookup {
  id: string
  title: string
  author: string
  ranked: boolean
  total: number
  /** Os primeiros jogos, na ordem; `url` nula quando não há capa aceita. */
  games: { name: string; url: string | null }[]
}

/** Busca sem sessão; privada, oculta, inexistente ou falha viram `null`. */
export async function lookupList(
  rawId: string | null | undefined,
  fetchImpl: typeof fetch = fetch
): Promise<ListLookup | null> {
  const id = parseListId(rawId)
  if (!id) return null
  const body = await apiGet<{
    title?: unknown
    ranked?: unknown
    visibility?: unknown
    hidden?: unknown
    owner?: { userName?: unknown }
    items?: { name?: unknown; coverUrl?: string | null }[]
  }>(`/lists/${id}`, fetchImpl)
  if (!body || typeof body.title !== 'string' || !Array.isArray(body.items))
    return null
  if (body.visibility !== 'PUBLIC' || body.hidden === true) return null
  return {
    id,
    title: body.title,
    author: authorName(body.owner?.userName),
    ranked: body.ranked === true,
    total: body.items.length,
    games: body.items.slice(0, LIST_CARD_GAMES).map(item => ({
      name: typeof item.name === 'string' ? item.name : '',
      url: safeCoverUrl(item.coverUrl),
    })),
  }
}
