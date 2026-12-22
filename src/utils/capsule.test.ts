import { describe, expect, it } from 'vitest'
import { type CapsuleSegment, capsuleLayout } from './cardBadges'

const WIDE = '[@container(min-width:160px)]:'
const ALL: CapsuleSegment[] = [
  'gem',
  'replay',
  'rating',
  'endless',
  'platforms',
]

function layout(items: CapsuleSegment[], favorite = false) {
  const has = Object.fromEntries(
    ALL.map(name => [name, items.includes(name)])
  ) as Record<CapsuleSegment, boolean>
  return capsuleLayout(has, favorite)
}

/** O que se vê numa capa estreita, na ordem da tela. */
function narrow(present: CapsuleSegment[], favorite = false) {
  const { segments } = layout(present, favorite)
  return present.filter(name => !segments[name]?.split(' ').includes('hidden'))
}

/** Segmentos com divisória à esquerda em cada largura. */
function dividers(present: CapsuleSegment[], favorite = false) {
  const { segments } = layout(present, favorite)
  const has = (name: CapsuleSegment, wide: boolean) => {
    const classes = segments[name]?.split(' ') ?? []
    if (!wide) return classes.includes('border-l')
    return classes.includes('border-l') || classes.includes(`${WIDE}border-l`)
  }
  return {
    narrow: narrow(present, favorite).filter(name => has(name, false)),
    wide: present.filter(name => has(name, true)),
  }
}

describe('cápsula em capa estreita', () => {
  it('mostra no máximo zeradas e nota', () => {
    expect(narrow(ALL)).toEqual(['replay', 'rating'])
  })

  it('mostra o diamante só no favorito, que não tem a moldura de 100%', () => {
    expect(narrow(['gem', 'rating', 'platforms'], true)).toEqual([
      'gem',
      'rating',
    ])
    expect(narrow(['gem', 'rating', 'platforms'])).toEqual([
      'rating',
      'platforms',
    ])
  })

  it('prefere a plataforma ao infinito', () => {
    expect(narrow(['rating', 'endless', 'platforms'])).toEqual([
      'rating',
      'platforms',
    ])
  })

  it('some inteira quando não sobra nada', () => {
    expect(layout(['gem']).capsule).toBe(`hidden ${WIDE}inline-flex`)
    expect(layout(['gem'], true).capsule).toBe('inline-flex')
  })

  it('lista os itens na ordem da tela, seja qual for a prioridade', () => {
    expect(layout([...ALL].reverse()).present).toEqual(ALL)
  })

  it('volta a mostrar tudo na capa larga', () => {
    const { segments } = layout(ALL)
    for (const name of ALL) {
      const classes = segments[name]?.split(' ') ?? []
      if (classes.includes('hidden')) {
        expect(classes).toContain(`${WIDE}inline-flex`)
      }
    }
  })

  it('não põe divisória antes do primeiro item visível', () => {
    expect(dividers(ALL)).toEqual({
      narrow: ['rating'],
      wide: ['replay', 'rating', 'endless', 'platforms'],
    })
    expect(dividers(['rating', 'platforms'])).toEqual({
      narrow: ['platforms'],
      wide: ['platforms'],
    })
    expect(dividers(['gem', 'rating'])).toEqual({
      narrow: [],
      wide: ['rating'],
    })
  })
})
