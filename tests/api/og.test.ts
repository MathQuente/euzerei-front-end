import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../api/og'

const request = (ref: string) =>
  new Request(`https://x.test/_share/og?ref=${encodeURIComponent(ref)}`)

const profile = (user: object, status = 200) =>
  Promise.resolve(new Response(JSON.stringify({ user }), { status }))

const PX = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
  ),
  c => c.charCodeAt(0)
)
const COVER = 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1.jpg'

/** Backend e imagens simulados; `broken` derruba as rotas citadas. */
function backend(user: object, broken: string[] = []) {
  return vi.fn(async (url: string) => {
    if (broken.some(b => url.includes(b)))
      return new Response('x', { status: 500 })
    if (url === COVER)
      return new Response(PX, { headers: { 'content-type': 'image/png' } })
    if (url.endsWith('/games'))
      return new Response(
        JSON.stringify({
          totalPerStatus: [{ status: 'PLAYED', totalGames: 46 }],
        })
      )
    if (url.endsWith('/favorites'))
      return new Response(JSON.stringify({ games: [{ coverUrl: COVER }] }))
    return profile(user)
  })
}

const FULL = {
  userName: 'ana-zerou',
  gamesAmount: 395,
  totalHoursPlayed: 3886.9,
  hundredPercentCount: 12,
  followersCount: 1234,
}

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

  it('perfil confirmado com números e capas: PNG 1200x630, cache de um dia', async () => {
    const f = backend(FULL)
    vi.stubGlobal('fetch', f)
    const res = await handler.fetch(request('ana-zerou'))
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    expect(res.headers.get('cache-control')).toContain('s-maxage=86400')
    const png = new Uint8Array(await res.arrayBuffer())
    const view = new DataView(png.buffer)
    expect(view.getUint32(16)).toBe(1200)
    expect(view.getUint32(20)).toBe(630)
    expect(png.length).toBeLessThan(300_000)
    expect(f.mock.calls.map(c => c[0])).toContain(COVER)
  })

  it('biblioteca vazia e sem favoritos também desenha', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.endsWith('/favorites')
          ? new Response(JSON.stringify({ games: [] }))
          : url.endsWith('/games')
            ? new Response(JSON.stringify({ totalPerStatus: [] }))
            : profile({ userName: 'novato' })
      )
    )
    const res = await handler.fetch(request('novato'))
    expect(res.headers.get('content-type')).toBe('image/png')
  })

  it.each([
    ['totais por status', '/games'],
    ['favoritos', '/favorites'],
    ['capa', 'images.igdb.com'],
  ])('falha em %s: sai o cartão, com cache curto', async (_n, broken) => {
    vi.stubGlobal('fetch', backend(FULL, [broken]))
    const res = await handler.fetch(request('ana-zerou'))
    expect(res.headers.get('content-type')).toBe('image/png')
    expect(res.headers.get('cache-control')).toBe('public, s-maxage=60')
  })
})

describe('handleSize', () => {
  it('encolhe com o tamanho e respeita limites', async () => {
    const { handleSize } = await import('../../api/og')
    expect(handleSize('bob')).toBe(65)
    expect(handleSize('a'.repeat(30))).toBe(36)
    expect(handleSize('a'.repeat(20))).toBeLessThan(65)
    expect(handleSize('a'.repeat(20))).toBeGreaterThan(
      handleSize('a'.repeat(26))
    )
  })
})

describe('cache quando o avatar falha', () => {
  it('cartão com letra por falha do avatar tem cache curto', async () => {
    vi.stubGlobal(
      'fetch',
      backend({
        ...FULL,
        profilePicture: 'https://res.cloudinary.com/d/image/upload/v1/a.webp',
      })
    )
    const res = await handler.fetch(request('ana-zerou'))
    expect(res.headers.get('content-type')).toBe('image/png')
    expect(res.headers.get('cache-control')).toBe('public, s-maxage=60')
  })
})
