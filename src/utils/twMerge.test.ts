import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
// @ts-expect-error a configuração do Tailwind é JS, sem tipos
import config from '../../tailwind.config.js'
import { TEXT_SIZES, twMerge } from './twMerge'

const src = fileURLToPath(new URL('..', import.meta.url))
const sources = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .filter(path => /\.tsx?$/.test(path) && !path.includes('.test.'))
  .map(path => ({ path, code: readFileSync(join(src, path), 'utf8') }))

describe('nomes de tamanho de texto', () => {
  it('têm os pixels combinados, sem altura de linha', () => {
    expect(config.theme.extend.fontSize).toEqual({
      selo: '11px',
      'corpo-s': '13px',
      corpo: '15px',
      'titulo-pagina': '28px',
    })
    expect(TEXT_SIZES).toEqual(Object.keys(config.theme.extend.fontSize))
  })

  it.each(TEXT_SIZES)('text-%s não é apagado por uma cor', size => {
    expect(twMerge(`text-${size} text-white`)).toBe(`text-${size} text-white`)
  })

  it('o último tamanho vence', () => {
    expect(twMerge('text-sm text-selo')).toBe('text-selo')
    expect(twMerge('text-corpo text-xs')).toBe('text-xs')
  })

  it('não sobra tamanho solto no código', () => {
    const loose = sources
      .filter(file => /text-\[[\d.]+px\]/.test(file.code))
      .map(file => file.path)
    expect(loose).toEqual([])
  })

  it('ninguém usa o tailwind-merge sem os nomes registrados', () => {
    const direct = sources
      .filter(file => file.code.includes("from 'tailwind-merge'"))
      .map(file => file.path)
    expect(direct).toEqual(['utils/twMerge.ts'])
  })
})
