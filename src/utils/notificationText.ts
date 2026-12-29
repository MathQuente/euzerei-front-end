import type { NotificationItem } from '../types/notification'
import { gamePath } from './gamePath'
import { handleLabel } from './handleLabel'
import { userPath } from './userPath'

export interface NotificationText {
  title: string
  to: string
  /** Linha curta junto da data. */
  detail?: string
  /** Capa do jogo, só do host de imagens do IGDB. */
  cover?: string
}

const COVER_PREFIX = 'https://images.igdb.com/'

const IMPORT_PATH = '/configuracoes/importar'

/** Frase e cartão da loja na tela de importação (`id` em `ImportAllBlock`). */
const STORES: Record<string, { from: string; card: string }> = {
  steam: { from: 'da Steam', card: 'plataforma-steam' },
  xbox: { from: 'do Xbox', card: 'plataforma-xbox' },
  psn: { from: 'da PlayStation', card: 'plataforma-playstation' },
}

/** O jogo citado num aviso, com a capa só do host de imagens do IGDB. */
function gameOf(data: NotificationItem['data']) {
  const { igdbId, name, slug, coverUrl } = data
  if (typeof igdbId !== 'number' || typeof name !== 'string') return null
  const cover =
    typeof coverUrl === 'string' && coverUrl.startsWith(COVER_PREFIX)
      ? coverUrl
      : undefined
  return {
    name,
    cover: cover ? { cover } : {},
    ref: { igdbId, slug: typeof slug === 'string' ? slug : null },
  }
}

function releaseText(data: NotificationItem['data']): NotificationText | null {
  const game = gameOf(data)
  if (!game) return null
  return {
    // "Já saiu", e não "saiu hoje": o aviso pode ser lido dias depois.
    title: `${game.name} já saiu`,
    detail: 'Da sua lista de desejos',
    ...game.cover,
    to: gamePath(game.ref),
  }
}

const REVIEW_EVENTS: Record<string, string> = {
  REVIEW_HIDDEN: 'foi ocultada',
  REVIEW_REMOVED: 'foi removida',
  REVIEW_RESTORED: 'voltou a aparecer',
}

const REASONS: Record<string, string> = {
  OFFENSE: 'ofensa',
  SPAM: 'spam',
  SPOILER: 'spoiler',
  OTHER: 'outro',
}

/** Id do cartão da própria análise na página de análises do jogo. */
export const OWN_REVIEW_ANCHOR = 'sua-analise'

function reviewText(item: NotificationItem): NotificationText | null {
  const game = gameOf(item.data)
  if (!game) return null
  const reason =
    item.type === 'REVIEW_RESTORED'
      ? undefined
      : REASONS[String(item.data.reason)]
  return {
    title: `Sua análise de ${game.name} ${REVIEW_EVENTS[item.type]}`,
    ...(reason && { detail: `Motivo: ${reason}` }),
    ...game.cover,
    to: gamePath(game.ref, { reviews: true, hash: `#${OWN_REVIEW_ANCHOR}` }),
  }
}

function countOf(value: unknown): number {
  return typeof value === 'number' && value > 0 ? value : 0
}

function importSummary(added: number, updated: number): string {
  const parts: string[] = []
  if (added > 0) {
    parts.push(added === 1 ? '1 jogo novo' : `${added} jogos novos`)
  }
  if (updated > 0) {
    const word = updated === 1 ? 'atualizado' : 'atualizados'
    // Sem a parte dos novos, "jogos" precisa aparecer aqui.
    const noun = parts.length > 0 ? '' : updated === 1 ? 'jogo ' : 'jogos '
    parts.push(`${updated} ${noun}${word}`)
  }
  return parts.join(', ')
}

function wrappedText(data: NotificationItem['data']): NotificationText | null {
  const { year } = data
  if (typeof year !== 'number' || !Number.isInteger(year)) return null
  if (year < 2026 || year > 2100) return null
  return {
    title: `Sua retrospectiva de ${year} está pronta`,
    detail: 'Veja os jogos que você zerou',
    to: `/retrospectiva/${year}`,
  }
}

const LIST_EVENTS: Record<string, string> = {
  LIST_HIDDEN: 'foi ocultada',
  LIST_REMOVED: 'foi removida',
  LIST_RESTORED: 'voltou a aparecer',
}

function listText(item: NotificationItem): NotificationText | null {
  const { listId, title } = item.data
  if (typeof listId !== 'string' || typeof title !== 'string') return null
  const to = `/listas/${encodeURIComponent(listId)}`
  if (item.type === 'LIST_LIKED') {
    if (!item.actor) return null
    return {
      title: `${handleLabel(item.actor.userName, 'Alguém')} curtiu sua lista ${title}`,
      to,
    }
  }
  const reason =
    item.type === 'LIST_RESTORED'
      ? undefined
      : REASONS[String(item.data.reason)]
  return {
    title: `Sua lista ${title} ${LIST_EVENTS[item.type]}`,
    ...(reason && { detail: `Motivo: ${reason}` }),
    // A lista removida não existe mais: o aviso leva às que sobraram.
    to: item.type === 'LIST_REMOVED' ? '/userLibrary' : to,
  }
}

/** Frase e destino de um aviso; `null` para o que esta versão não sabe mostrar. */
export function notificationText(
  item: NotificationItem
): NotificationText | null {
  const store = STORES[String(item.data.store)]

  switch (item.type) {
    case 'IMPORT_FINISHED': {
      if (!store) return null
      const summary = importSummary(
        countOf(item.data.added),
        countOf(item.data.updated)
      )
      const warning = item.data.warning === true ? ' com avisos' : ''
      return {
        title: `Importação ${store.from} concluída${warning}${summary && `: ${summary}`}`,
        to: `${IMPORT_PATH}#${store.card}`,
      }
    }
    case 'IMPORT_FAILED':
      if (!store) return null
      return {
        title: `A importação ${store.from} falhou`,
        to: `${IMPORT_PATH}#${store.card}`,
      }
    case 'WISHLIST_RELEASED':
      return releaseText(item.data)
    case 'WRAPPED_READY':
      return wrappedText(item.data)
    case 'REVIEW_HIDDEN':
    case 'REVIEW_REMOVED':
    case 'REVIEW_RESTORED':
      return reviewText(item)
    case 'LIST_LIKED':
    case 'LIST_HIDDEN':
    case 'LIST_REMOVED':
    case 'LIST_RESTORED':
      return listText(item)
    case 'NEW_FOLLOWER':
      if (!item.actor) return null
      return {
        title: `${handleLabel(item.actor.userName, 'Alguém')} começou a seguir você`,
        to: userPath(item.actor),
      }
    default:
      return null
  }
}

/** Nome acessível do sino. */
export function unreadLabel(count: number): string {
  if (count <= 0) return 'Notificações'
  return `Notificações, ${count} ${count === 1 ? 'não lida' : 'não lidas'}`
}
