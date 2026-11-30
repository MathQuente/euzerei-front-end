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

function releaseText(data: NotificationItem['data']): NotificationText | null {
  const { igdbId, name, slug, coverUrl } = data
  if (typeof igdbId !== 'number' || typeof name !== 'string') return null
  const cover =
    typeof coverUrl === 'string' && coverUrl.startsWith(COVER_PREFIX)
      ? coverUrl
      : undefined
  return {
    // "Já saiu", e não "saiu hoje": o aviso pode ser lido dias depois.
    title: `${name} já saiu`,
    detail: 'Da sua lista de desejos',
    ...(cover && { cover }),
    to: gamePath({ igdbId, slug: typeof slug === 'string' ? slug : null }),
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
