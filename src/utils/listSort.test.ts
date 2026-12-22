import { describe, expect, it } from 'vitest'
import {
  SORT_FIELDS,
  SORT_FIELD_META,
  parseSortOrder,
  sortFieldsFor,
  sortLabel,
  sortOrdersFor,
} from './listSort'

describe('sortFieldsFor', () => {
  it('offers the finish date only to played games', () => {
    expect(sortFieldsFor('played')).toContain('completedAt')
    expect(sortFieldsFor('played')).not.toContain('dateAdded')
    expect(sortFieldsFor('library')).toContain('dateAdded')
    expect(sortFieldsFor('library')).not.toContain('completedAt')
  })

  it('offers the dropped date only to dropped games', () => {
    expect(sortFieldsFor('dropped')[0]).toBe('droppedAt')
    expect(sortFieldsFor('library')).not.toContain('droppedAt')
    expect(sortFieldsFor('played')).not.toContain('droppedAt')
    expect(sortLabel('droppedAt', 'desc')).toBe('Largado · mais recentes')
  })

  it('offers wishlist games only what makes sense for a game you do not have yet', () => {
    expect(sortFieldsFor('wishlist')).toEqual([
      'dateAdded',
      'name',
      'releaseDate',
    ])
  })

  it('keeps library-only fields out of the public lists', () => {
    expect(sortFieldsFor('games')).toEqual([
      'popularity',
      'name',
      'releaseDate',
      'rating',
    ])
  })
})

describe('sortOrdersFor', () => {
  it('puts the default order first', () => {
    expect(sortOrdersFor('name')).toEqual(['asc', 'desc'])
    expect(sortOrdersFor('dateAdded')).toEqual(['desc', 'asc'])
    expect(sortOrdersFor('rating')).toEqual(['desc', 'asc'])
  })

  it('names every order a field offers', () => {
    for (const field of SORT_FIELDS) {
      for (const order of sortOrdersFor(field)) {
        expect(SORT_FIELD_META[field].orderLabels[order]).toBeTruthy()
      }
    }
  })

  it('offers popularity in a single order', () => {
    expect(sortOrdersFor('popularity')).toEqual(['desc'])
    expect(sortLabel('popularity', 'desc')).toBe('Popularidade')
  })
})

describe('sortLabel', () => {
  it('joins field and direction so no arrow is needed', () => {
    expect(sortLabel('name', 'asc')).toBe('Nome A–Z')
    expect(sortLabel('name', 'desc')).toBe('Nome Z–A')
    expect(sortLabel('dateAdded', 'desc')).toBe('Adição · mais recentes')
    expect(sortLabel('completedAt', 'asc')).toBe('Finalização · mais antigos')
    expect(sortLabel('rating', 'desc')).toBe('Avaliação · maior nota')
    expect(sortLabel('hoursPlayed', 'asc')).toBe('Tempo de jogo · menos horas')
  })
})

describe('parseSortOrder', () => {
  it('keeps an order the field offers', () => {
    expect(parseSortOrder('name', 'desc')).toBe('desc')
    expect(parseSortOrder('rating', 'asc')).toBe('asc')
  })

  it('falls back to the default order of the field', () => {
    expect(parseSortOrder('name', null)).toBe('asc')
    expect(parseSortOrder('releaseDate', 'lado')).toBe('desc')
    expect(parseSortOrder('popularity', 'asc')).toBe('desc')
  })
})
