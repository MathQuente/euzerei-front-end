import { describe, expect, it } from 'vitest'
import {
  type ListDraft,
  MAX_LIST_ITEMS,
  addGame,
  isListDirty,
  moveItem,
  toSaveBody,
} from './gameList'

const game = (igdbId: number) => ({
  igdbId,
  name: `Jogo ${igdbId}`,
  coverUrl: null,
})

const draft = (over: Partial<ListDraft> = {}): ListDraft => ({
  title: 'Melhores',
  description: null,
  ranked: true,
  visibility: 'PUBLIC',
  version: 1,
  items: addGame(addGame([], game(1)), game(2)),
  ...over,
})

describe('moveItem', () => {
  it.each([
    [0, 2, ['b', 'c', 'a']],
    [2, 0, ['c', 'a', 'b']],
    [0, 99, ['b', 'c', 'a']],
    [2, -5, ['c', 'a', 'b']],
  ])('moves %i to %i', (from, to, expected) => {
    expect(moveItem(['a', 'b', 'c'], from, to)).toEqual(expected)
  })

  it('returns the same array when nothing moves', () => {
    const items = ['a', 'b']
    expect(moveItem(items, 1, 1)).toBe(items)
    expect(moveItem(items, 1, 9)).toBe(items)
    expect(moveItem(items, -1, 0)).toBe(items)
    expect(moveItem(items, 2, 0)).toBe(items)
  })
})

describe('addGame', () => {
  it('appends once', () => {
    const items = addGame(addGame([], game(1)), game(2))
    expect(items.map(item => item.igdbId)).toEqual([1, 2])
    expect(addGame(items, game(1))).toBe(items)
  })

  it('stops at the limit', () => {
    let items = addGame([], game(1))
    for (let id = 2; id <= MAX_LIST_ITEMS; id++)
      items = addGame(items, game(id))
    expect(items).toHaveLength(MAX_LIST_ITEMS)
    expect(addGame(items, game(999))).toBe(items)
  })
})

describe('isListDirty', () => {
  it('ignores surrounding spaces and an empty description', () => {
    expect(
      isListDirty(draft({ title: ' Melhores ', description: '  ' }), draft())
    ).toBe(false)
  })

  it.each<[string, Partial<ListDraft>]>([
    ['title', { title: 'Outra' }],
    ['description', { description: 'x' }],
    ['ranked', { ranked: false }],
    ['visibility', { visibility: 'PRIVATE' }],
    ['order', { items: moveItem(draft().items, 0, 1) }],
    ['removal', { items: draft().items.slice(1) }],
    ['note', { items: draft().items.map(item => ({ ...item, note: 'nota' })) }],
  ])('notices a change in %s', (_label, over) => {
    expect(isListDirty(draft(over), draft())).toBe(true)
  })

  it('sends only what the server accepts', () => {
    expect(toSaveBody(draft()).items[0]).toEqual({ igdbId: 1, note: null })
  })
})
