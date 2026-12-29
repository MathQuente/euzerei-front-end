import { applyShareMeta } from './profileMeta.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** Quantos jogos os cartões de lista consideram. */
export const LIST_CARD_GAMES = 10

export const authorName = (userName: unknown) =>
  typeof userName === 'string' && userName ? userName : 'alguém'

export const listPath = (id: string) => `/listas/${id}`

/** Só UUID chega à API; o resto é ignorado. */
export function parseListId(raw: string | null | undefined): string | null {
  const id = raw?.toLowerCase()
  return id && UUID.test(id) ? id : null
}

export function gamesLabel(total: number) {
  return `${total} ${total === 1 ? 'jogo' : 'jogos'}`
}

export function applyListMeta(
  html: string,
  input: {
    id: string
    title: string
    author: string
    ranked: boolean
    total: number
    origin: string
    imageUrl: string
  }
) {
  return applyShareMeta(html, {
    title: `${input.title} · lista de @${input.author}`,
    description: `${input.ranked ? 'Lista ranqueada' : 'Lista'} com ${gamesLabel(input.total)} no EuZerei`,
    url: `${input.origin}${listPath(input.id)}`,
    imageUrl: input.imageUrl,
  })
}
