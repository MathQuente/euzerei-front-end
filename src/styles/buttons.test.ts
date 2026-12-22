import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { inlineAction } from '../components/homeComponents/styles'
import { textAction } from './textAction'

const src = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(join(src, path), 'utf8')
const sources = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .filter(path => path.endsWith('.tsx') && !path.includes('.test.'))
  .map(path => ({ path, code: read(path) }))

/** Tags de abertura `<button …>`, respeitando `>` dentro de chaves. */
function buttonTags(code: string) {
  return [...code.matchAll(/<button\b/g)].map(match => {
    let depth = 0
    let end = match.index
    for (; end < code.length; end++) {
      if (code[end] === '{') depth++
      else if (code[end] === '}') depth--
      else if (code[end] === '>' && depth === 0) break
    }
    return code.slice(match.index, end)
  })
}

describe('botões com cara de link', () => {
  it('são roxos, ficam brancos no hover e não sublinham', () => {
    const classes = textAction.split(' ')
    expect(classes).toContain('text-primary-link')
    expect(classes).toContain('hover:text-white')
    expect(textAction).not.toContain('underline')
  })

  it('a ação dentro de frase usa o mesmo estilo', () => {
    expect(inlineAction).toContain(textAction)
  })

  it('nenhum botão escreve o estilo à mão', () => {
    const byHand = /\bunderline\b|text-primary-link[^`'"]*hover:text-white/
    const offenders = sources.flatMap(({ path, code }) =>
      buttonTags(code)
        .filter(tag => byHand.test(tag))
        .map(() => path)
    )
    expect(offenders).toEqual([])
  })
})

describe('botões só de ícone', () => {
  it.each([
    ['components/appToastContainer.tsx', 'Fechar aviso'],
    ['components/emailVerificationNotice.tsx', 'Fechar aviso'],
    ['components/searchBar.tsx', 'Limpar busca'],
    ['components/listToolbar.tsx', 'Limpar busca'],
    ['components/ratingAverage.tsx', 'Remover avaliação'],
  ])('%s: "%s" é um IconButton', (path, label) => {
    const code = read(path)
    const before = code.slice(0, code.indexOf(`aria-label="${label}"`))
    const tags = before.match(/<(button|IconButton)\b/g) ?? []
    expect(tags.at(-1)).toBe('<IconButton')
  })
})
