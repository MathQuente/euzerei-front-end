import type { SortField, SortOrder } from '../interfaces/games'

export type ListContext =
  | 'library'
  | 'played'
  | 'dropped'
  | 'wishlist'
  | 'games'

interface SortFieldMeta {
  label: string
  defaultOrder: SortOrder
  /** Uma ordem sem rótulo não é oferecida. */
  orderLabels: Partial<Record<SortOrder, string>>
}

export const SORT_FIELD_META: Record<SortField, SortFieldMeta> = {
  dateAdded: {
    label: 'Data de adição',
    defaultOrder: 'desc',
    orderLabels: { desc: 'Mais recentes', asc: 'Mais antigos' },
  },
  lastPlayedAt: {
    label: 'Última atividade',
    defaultOrder: 'desc',
    orderLabels: { desc: 'Mais recentes', asc: 'Mais antigas' },
  },
  completedAt: {
    label: 'Data de finalização',
    defaultOrder: 'desc',
    orderLabels: { desc: 'Mais recentes', asc: 'Mais antigos' },
  },
  droppedAt: {
    label: 'Data de largado',
    defaultOrder: 'desc',
    orderLabels: { desc: 'Mais recentes', asc: 'Mais antigos' },
  },
  popularity: {
    label: 'Popularidade',
    defaultOrder: 'desc',
    orderLabels: { desc: 'Mais populares' },
  },
  name: {
    label: 'Nome',
    defaultOrder: 'asc',
    orderLabels: { asc: 'A–Z', desc: 'Z–A' },
  },
  releaseDate: {
    label: 'Lançamento',
    defaultOrder: 'desc',
    orderLabels: { desc: 'Mais novos', asc: 'Mais antigos' },
  },
  rating: {
    label: 'Avaliação',
    defaultOrder: 'desc',
    orderLabels: { desc: 'Maior nota', asc: 'Menor nota' },
  },
  hoursPlayed: {
    label: 'Tempo de jogo',
    defaultOrder: 'desc',
    orderLabels: { desc: 'Mais horas', asc: 'Menos horas' },
  },
}

export const SORT_FIELDS = Object.keys(SORT_FIELD_META) as SortField[]

const FIELDS_BY_CONTEXT: Record<ListContext, SortField[]> = {
  library: [
    'dateAdded',
    'lastPlayedAt',
    'name',
    'releaseDate',
    'rating',
    'hoursPlayed',
  ],
  played: ['completedAt', 'name', 'releaseDate', 'rating', 'hoursPlayed'],
  dropped: [
    'droppedAt',
    'dateAdded',
    'lastPlayedAt',
    'name',
    'releaseDate',
    'rating',
    'hoursPlayed',
  ],
  // Jogo que você ainda não tem: sem nota sua nem horas jogadas para ordenar.
  wishlist: ['dateAdded', 'name', 'releaseDate'],
  games: ['popularity', 'name', 'releaseDate', 'rating'],
}

export function defaultSortFieldFor(context: ListContext): SortField {
  if (context === 'played') return 'completedAt'
  if (context === 'dropped') return 'droppedAt'
  if (context === 'library') return 'lastPlayedAt'
  return 'dateAdded'
}

export function sortFieldsFor(context: ListContext): SortField[] {
  return FIELDS_BY_CONTEXT[context]
}

/** As ordens de um campo, a padrão primeiro. */
export function sortOrdersFor(field: SortField): SortOrder[] {
  const { defaultOrder, orderLabels } = SORT_FIELD_META[field]
  const other: SortOrder = defaultOrder === 'asc' ? 'desc' : 'asc'
  return orderLabels[other] ? [defaultOrder, other] : [defaultOrder]
}

export function parseSortOrder(
  field: SortField,
  value: string | null
): SortOrder {
  const order = sortOrdersFor(field).find(option => option === value)
  return order ?? SORT_FIELD_META[field].defaultOrder
}

/** Texto curto do botão: o campo e a ordem juntos, sem seta para decifrar. */
export function sortLabel(field: SortField, order: SortOrder) {
  const { label, orderLabels } = SORT_FIELD_META[field]
  // Campo de uma ordem só: o nome já diz tudo.
  if (sortOrdersFor(field).length === 1) return label
  const orderLabel = orderLabels[order] ?? ''
  if (field === 'name') return `${label} ${orderLabel}`
  if (field === 'dateAdded') return `Adição · ${orderLabel.toLowerCase()}`
  if (field === 'completedAt')
    return `Finalização · ${orderLabel.toLowerCase()}`
  if (field === 'lastPlayedAt') return `Atividade · ${orderLabel.toLowerCase()}`
  if (field === 'droppedAt') return `Largado · ${orderLabel.toLowerCase()}`
  return `${label} · ${orderLabel.toLowerCase()}`
}
