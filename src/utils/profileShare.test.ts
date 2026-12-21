import { describe, expect, it } from 'vitest'
import {
  isShareCancel,
  profileShareData,
  profileShareUrl,
} from './profileShare'

const ORIGIN = 'https://euzereiapp.vercel.app'

describe('profileShareUrl', () => {
  it('usa o handle', () => {
    expect(profileShareUrl({ id: 'u1', userName: 'ana-zerou' }, ORIGIN)).toBe(
      `${ORIGIN}/users/ana-zerou`
    )
  })

  it('cai para o id sem handle', () => {
    expect(profileShareUrl({ id: 'u1', userName: null }, ORIGIN)).toBe(
      `${ORIGIN}/users/u1`
    )
  })
})

describe('profileShareData', () => {
  it('monta título, texto e link iguais aos do cartão', () => {
    expect(
      profileShareData({ id: 'u1', userName: 'ana-zerou' }, ORIGIN)
    ).toEqual({
      title: '@ana-zerou no EuZerei',
      text: 'Veja a biblioteca de jogos de @ana-zerou no EuZerei.',
      url: `${ORIGIN}/users/ana-zerou`,
    })
  })
})

describe('isShareCancel', () => {
  it('só reconhece o cancelamento do usuário', () => {
    expect(isShareCancel(new DOMException('x', 'AbortError'))).toBe(true)
    expect(isShareCancel(new DOMException('x', 'NotAllowedError'))).toBe(false)
    expect(isShareCancel(new Error('x'))).toBe(false)
  })
})

describe('profileShareData sem handle', () => {
  it('não escreve "Usuário" no texto', () => {
    const data = profileShareData({ id: 'u1', userName: null }, ORIGIN)
    expect(data.text).not.toMatch(/Usuário/)
    expect(data.url).toBe(`${ORIGIN}/users/u1`)
  })
})
