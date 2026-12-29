import { describe, expect, it } from 'vitest'
import {
  STORY,
  buildListCard,
  listCardFileName,
  storyLayout,
  wrapTitle,
} from './model'

const totals = Array.from({ length: 200 }, (_, i) => i + 1)

describe('storyLayout', () => {
  it.each([true, false])(
    'de 1 a 200 jogos cabe na área visível do Story (ranqueada: %s)',
    ranked => {
      for (const total of totals) {
        const { boxes, brandY } = storyLayout(total, ranked)
        expect(boxes, String(total)).toHaveLength(total > 10 ? 11 : total)
        for (const box of boxes) {
          expect(box.x).toBeGreaterThanOrEqual(0)
          expect(box.x + box.w).toBeLessThanOrEqual(STORY.width)
          expect(box.y).toBeGreaterThanOrEqual(STORY.coversTop)
        }
        const end = Math.max(...boxes.map(b => b.y + b.h))
        // O selo desce 38 px; a marca começa depois dele.
        expect(brandY - 36).toBeGreaterThan(end + 38)
        expect(brandY, String(total)).toBeLessThanOrEqual(STORY.bottom)
      }
    }
  )

  it('as fileiras não se sobrepõem', () => {
    for (const total of totals.slice(0, 11))
      for (const ranked of [true, false]) {
        const { boxes } = storyLayout(total, ranked)
        for (const a of boxes)
          for (const b of boxes)
            if (b.y > a.y) expect(b.y - (a.y + a.h)).toBeGreaterThan(38)
      }
  })

  it('na ranqueada o primeiro é maior que o último; sem ranking, iguais', () => {
    const ranked = storyLayout(10, true).boxes
    expect(ranked[0].w).toBeGreaterThan(ranked[9].w)
    const widths = storyLayout(10, false).boxes.map(b => b.w)
    expect(new Set(widths).size).toBe(1)
  })

  it('sem jogos, nada', () => {
    expect(storyLayout(0, true).boxes).toEqual([])
  })
})

describe('buildListCard', () => {
  const items = Array.from({ length: 12 }, (_, i) => ({
    name: `Jogo ${i}`,
    coverUrl: i === 1 ? null : `https://images.igdb.com/x/t_cover_big/${i}.jpg`,
  }))
  const list = {
    title: 'Favoritos',
    owner: { userName: 'ana' },
    ranked: true,
    items,
  }

  it('leva os 10 primeiros, na ordem, e o total', () => {
    const model = buildListCard(list)
    expect(model.total).toBe(12)
    expect(model.games.map(g => g.name)).toEqual(
      items.slice(0, 10).map(i => i.name)
    )
    expect(model.games[0].url).toContain('t_cover_big_2x')
    expect(model.games[1].url).toBeNull()
    expect(model.author).toBe('ana')
  })

  it('dono sem @ não vira "null"', () => {
    expect(buildListCard({ ...list, owner: { userName: null } }).author).toBe(
      'alguém'
    )
  })
})

describe('wrapTitle', () => {
  const measure = (text: string) => [...text].length

  it('quebra nas palavras', () => {
    expect(wrapTitle('os meus favoritos', 10, measure)).toEqual([
      'os meus',
      'favoritos',
    ])
  })

  it('parte palavra enorme e corta com reticências', () => {
    expect(wrapTitle('W'.repeat(30), 10, measure)).toEqual([
      'W'.repeat(10),
      `${'W'.repeat(9)}…`,
    ])
  })

  it('duas linhas exatas não ganham reticências', () => {
    expect(wrapTitle('W'.repeat(20), 10, measure)).toEqual([
      'W'.repeat(10),
      'W'.repeat(10),
    ])
  })

  it('não parte emoji ao meio', () => {
    for (const line of wrapTitle('🎮'.repeat(30), 7, t => t.length))
      expect(line).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/)
  })
})

describe('listCardFileName', () => {
  it('tira acento e símbolo', () => {
    expect(listCardFileName('Zerados em 2026: ação!')).toBe(
      'euzerei-lista-zerados-em-2026-acao.png'
    )
  })

  it('título só de emoji usa o nome padrão', () => {
    expect(listCardFileName('🎮🎮')).toBe('euzerei-lista-jogos.png')
  })
})
