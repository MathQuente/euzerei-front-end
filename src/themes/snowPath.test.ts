import { describe, expect, it } from 'vitest'
import { snowPath } from './snowPath'

describe('snowPath', () => {
  it('é determinístico e muda com a semente', () => {
    expect(snowPath(150, 13, 1)).toEqual(snowPath(150, 13, 1))
    expect(snowPath(150, 13, 1).body).not.toBe(snowPath(150, 13, 2).body)
  })

  it('não passa da caixa e não gera valores inválidos', () => {
    const { body, shade, line } = snowPath(360, 12, 3, false)
    for (const d of [body, shade, line]) {
      expect(d).not.toMatch(/NaN|Infinity|-\d/)
    }
  })
})
