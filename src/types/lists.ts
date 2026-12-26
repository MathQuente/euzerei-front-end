export type ListVisibility = 'PUBLIC' | 'PRIVATE'

export interface ListSummary {
  id: string
  title: string
  ranked: boolean
  visibility: ListVisibility
  gamesAmount: number
  covers: (string | null)[]
  updatedAt: string
  containsGame?: boolean
}

export interface ListsResponse {
  total: number
  lists: ListSummary[]
}

export interface ListGame {
  igdbId: number
  name: string
  slug: string | null
  coverUrl: string | null
  note: string | null
  rating: number | null
}

export interface GameList {
  id: string
  title: string
  description: string | null
  ranked: boolean
  visibility: ListVisibility
  version: number
  updatedAt: string
  isOwner: boolean
  owner: { id: string; userName: string | null }
  items: ListGame[]
  playedIds: number[] | null
}

export interface ListDetails {
  title: string
  description: string | null
  ranked: boolean
  visibility: ListVisibility
}

export interface SaveListBody extends ListDetails {
  version: number
  items: { igdbId: number; note: string | null }[]
}
