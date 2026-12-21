import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../api/og'

const request = (ref: string) =>
  new Request(`https://x.test/_share/og?ref=${encodeURIComponent(ref)}`)

const profile = (user: object, status = 200) =>
  Promise.resolve(new Response(JSON.stringify({ user }), { status }))

describe('api/og', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('perfil inexistente: redireciona para o cartão genérico, nunca erro', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => profile({}, 404))
    )
    const res = await handler.fetch(request('ana-zerou'))
    expect(res.status).toBe(302)
    expect(res.headers.get('location')).toBe(
      'https://euzereiapp.vercel.app/og-image.jpg'
    )
    expect(res.headers.get('cache-control')).toBe('public, s-maxage=60')
  })

  it('ref inválido não chama a API', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const res = await handler.fetch(request('a"b'))
    expect(fetchMock).not.toHaveBeenCalled()
    expect(res.status).toBe(302)
  })

  it('perfil confirmado: PNG 1200x630 com cache de um dia', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => profile({ userName: 'ana-zerou' }))
    )
    const res = await handler.fetch(request('ana-zerou'))
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    expect(res.headers.get('cache-control')).toContain('s-maxage=86400')
    const png = new Uint8Array(await res.arrayBuffer())
    const view = new DataView(png.buffer)
    expect(view.getUint32(16)).toBe(1200)
    expect(view.getUint32(20)).toBe(630)
    expect(png.length).toBeLessThan(300_000)
  })
})

describe('handleSize', () => {
  it('encolhe com o tamanho e respeita limites', async () => {
    const { handleSize } = await import('../../api/og')
    expect(handleSize('bob')).toBe(92)
    expect(handleSize('a'.repeat(30))).toBe(44)
    expect(handleSize('a'.repeat(14))).toBeLessThan(92)
    expect(handleSize('a'.repeat(14))).toBeGreaterThan(
      handleSize('a'.repeat(22))
    )
  })
})

describe('cache quando o avatar falha', () => {
  it('cartão com letra por falha do avatar tem cache curto', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('euzerei-api')
          ? profile({
              userName: 'ana-zerou',
              profilePicture:
                'https://res.cloudinary.com/d/image/upload/v1/a.webp',
            })
          : new Response('x', { status: 500 })
      )
    )
    const res = await handler.fetch(request('ana-zerou'))
    expect(res.headers.get('content-type')).toBe('image/png')
    expect(res.headers.get('cache-control')).toBe('public, s-maxage=60')
  })
})
