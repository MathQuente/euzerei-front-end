import type { GameList, ListGame, SaveListBody } from '../types/lists'

export const MAX_LIST_ITEMS = 200
export const MAX_LISTS = 100
export const LIST_TITLE_MAX = 80
export const LIST_DESCRIPTION_MAX = 500
export const LIST_NOTE_MAX = 280

/** Leva o item de `from` para `to`, limitando `to` à lista. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const target = Math.max(0, Math.min(items.length - 1, to))
  if (from === target || from < 0 || from >= items.length) return items
  const next = [...items]
  const [moved] = next.splice(from, 1)
  next.splice(target, 0, moved)
  return next
}

export function addGame(
  items: ListGame[],
  game: { igdbId: number; name: string; coverUrl: string | null }
): ListGame[] {
  if (items.length >= MAX_LIST_ITEMS) return items
  if (items.some(item => item.igdbId === game.igdbId)) return items
  return [
    ...items,
    {
      igdbId: game.igdbId,
      name: game.name,
      coverUrl: game.coverUrl,
      slug: null,
      note: null,
      rating: null,
    },
  ]
}

export type ListDraft = Pick<
  GameList,
  'title' | 'description' | 'ranked' | 'visibility' | 'version' | 'items'
>

/** O que vai para o servidor; também é o que decide se há algo não salvo. */
export function toSaveBody(draft: ListDraft): SaveListBody {
  return {
    version: draft.version,
    title: draft.title.trim(),
    description: draft.description?.trim() || null,
    ranked: draft.ranked,
    visibility: draft.visibility,
    items: draft.items.map(item => ({
      igdbId: item.igdbId,
      note: item.note?.trim() || null,
    })),
  }
}

export function isListDirty(draft: ListDraft, saved: ListDraft): boolean {
  return JSON.stringify(toSaveBody(draft)) !== JSON.stringify(toSaveBody(saved))
}
