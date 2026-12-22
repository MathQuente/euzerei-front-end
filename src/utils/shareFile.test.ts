import { afterEach, describe, expect, it, vi } from 'vitest'
import { shareFile } from './shareFile'

afterEach(() => vi.unstubAllGlobals())

async function downloadsAfter(error: string) {
  const click = vi.fn()
  vi.stubGlobal('navigator', {
    share: () => Promise.reject(new DOMException('x', error)),
  })
  vi.stubGlobal('document', { createElement: () => ({ click }) })
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:x',
    revokeObjectURL: () => {},
  })
  await shareFile(new File(['a'], 'card.png'))
  return click.mock.calls.length
}

describe('shareFile', () => {
  it('não baixa quando a pessoa cancela', async () => {
    expect(await downloadsAfter('AbortError')).toBe(0)
  })

  it('não baixa no toque duplo, com o menu já aberto', async () => {
    expect(await downloadsAfter('InvalidStateError')).toBe(0)
  })

  it('baixa quando o menu falha de verdade', async () => {
    expect(await downloadsAfter('NotAllowedError')).toBe(1)
  })
})
