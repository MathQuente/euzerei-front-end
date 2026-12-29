import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const INDEX = `<html><head><title>EuZerei</title>
<link rel="canonical" href="https://euzereiapp.vercel.app/" />
<meta property="og:image" content="https://euzereiapp.vercel.app/og-image.jpg" />
</head><body></body></html>`

vi.mock('node:fs', async importOriginal => {
  const real = await importOriginal<typeof import('node:fs')>()
  return {
    ...real,
    readFileSync: (path: string, encoding?: BufferEncoding) =>
      String(path).endsWith('index.html')
        ? INDEX
        : real.readFileSync(path, encoding),
  }
})

import { lookupList } from '../../api/_lib/list'
import handler from '../../api/list'
import imageHandler, { card } from '../../api/og-list'

const ID = '0b6f3c1a-9d2e-4f5a-8c7b-1a2b3c4d5e6f'
const PX = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
  ),
  c => c.charCodeAt(0)
)
const coverUrl = (i: number) =>
  `https://images.igdb.com/igdb/image/upload/t_cover_big/co${i}.png`

const list = (over: object = {}, amount = 12) => ({
  id: ID,
  title: 'Meus "favoritos" <3',
  ranked: true,
  visibility: 'PUBLIC',
  hidden: false,
  owner: { id: 'u1', userName: 'ana' },
  items: Array.from({ length: amount }, (_, i) => ({
    name: `Jogo ${i}`,
    coverUrl: coverUrl(i),
  })),
  ...over,
})

/** API e capas simuladas; `brokenCovers` derruba só as imagens. */
function backend(body: unknown, status = 200, brokenCovers = false) {
  return vi.fn(async (url: string, _init?: RequestInit) => {
    if (url.startsWith('https://images.igdb.com/'))
      return brokenCovers
        ? new Response('x', { status: 500 })
        : new Response(PX, { headers: { 'content-type': 'image/png' } })
    return new Response(JSON.stringify(body), { status })
  })
}

const page = (id: string) =>
  handler.fetch(new Request(`https://x.test/api/list?id=${id}`))
const image = (id: string) =>
  imageHandler.fetch(new Request(`https://x.test/_share/og-list?id=${id}`))

beforeEach(() => vi.stubEnv('ORIGIN_SECRET', 'segredo-de-teste'))
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('api/list', () => {
  it('lista pública: tags próprias, escapadas, com cache curto', async () => {
    vi.stubGlobal('fetch', backend(list()))
    const res = await page(ID)
    const html = await res.text()
    expect(html).toContain(
      '<title>Meus &quot;favoritos&quot; &lt;3 · lista de @ana</title>'
    )
    expect(html).toContain('Lista ranqueada com 12 jogos no EuZerei')
    expect(html).toContain(`href="https://euzereiapp.vercel.app/listas/${ID}"`)
    expect(html).toContain(`/_share/og-list?id=${ID}&amp;v=`)
    expect(html).not.toContain('<3')
    expect(res.headers.get('cache-control')).toBe(
      'public, s-maxage=300, stale-while-revalidate=600'
    )
  })

  it('busca sem sessão, com o segredo de origem', async () => {
    const fetchMock = backend(list())
    vi.stubGlobal('fetch', fetchMock)
    await page(ID.toUpperCase())
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(`https://euzerei-api.onrender.com/lists/${ID}`)
    expect(init?.headers).toEqual({ 'x-origin-secret': 'segredo-de-teste' })
  })

  it('o endereço da imagem muda quando a lista muda', async () => {
    const version = async (body: unknown) => {
      vi.stubGlobal('fetch', backend(body))
      return /v=(\w+)/.exec(await (await page(ID)).text())?.[1]
    }
    const base = await version(list())
    expect(await version(list({ title: 'Outro' }))).not.toBe(base)
    expect(await version(list({ ranked: false }))).not.toBe(base)
    expect(await version(list({}, 13))).not.toBe(base)
  })

  it.each([
    ['privada', list({ visibility: 'PRIVATE' }), 200],
    ['oculta', list({ hidden: true }), 200],
    ['inexistente', {}, 404],
    ['API com erro', list(), 500],
    ['corpo sem itens', { title: 'x', visibility: 'PUBLIC' }, 200],
  ])('%s: HTML genérico e sem cache', async (_name, body, status) => {
    vi.stubGlobal('fetch', backend(body, status))
    const res = await page(ID)
    const html = await res.text()
    expect(res.status).toBe(200)
    expect(html).toContain('<title>EuZerei</title>')
    expect(html).toContain('og-image.jpg')
    expect(res.headers.get('cache-control')).toBe('no-store')
  })

  it('API fora do ar: genérica', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('down')))
    )
    expect(await (await page(ID)).text()).toContain('<title>EuZerei</title>')
  })

  it.each(['editar', '../users/ana', `${ID}/like`, ''])(
    'id inválido (%s) não chega à API',
    async id => {
      const fetchMock = backend(list())
      vi.stubGlobal('fetch', fetchMock)
      await page(encodeURIComponent(id))
      expect(fetchMock).not.toHaveBeenCalled()
    }
  )

  it('capas só da IGDB e no máximo 10', async () => {
    const items = [
      { name: 'Fora', coverUrl: 'https://evil.test/a.png' },
      ...list().items,
    ]
    const found = await lookupList(
      ID,
      backend(list({ items })) as unknown as typeof fetch
    )
    expect(found?.games).toHaveLength(10)
    expect(found?.games[0].url).toBeNull()
    expect(found?.total).toBe(13)
  })
})

describe('api/og-list', () => {
  it('devolve JPEG com cache curto', async () => {
    vi.stubGlobal('fetch', backend(list()))
    const res = await image(ID)
    expect(res.headers.get('content-type')).toBe('image/jpeg')
    const bytes = new Uint8Array(await res.arrayBuffer())
    expect([bytes[0], bytes[1]]).toEqual([0xff, 0xd8])
    expect(res.headers.get('cache-control')).toBe(
      'public, s-maxage=300, stale-while-revalidate=600'
    )
  })

  it('capa que falha: ainda desenha, com cache de um minuto', async () => {
    vi.stubGlobal('fetch', backend(list({}, 3), 200, true))
    const res = await image(ID)
    expect(res.headers.get('content-type')).toBe('image/jpeg')
    expect(res.headers.get('cache-control')).toBe('public, s-maxage=60')
  })

  it.each([
    ['privada', list({ visibility: 'PRIVATE' })],
    ['oculta', list({ hidden: true })],
    ['sem jogos', list({}, 0)],
  ])('%s: cartão genérico, sem baixar capa', async (_name, body) => {
    const fetchMock = backend(body)
    vi.stubGlobal('fetch', fetchMock)
    const res = await image(ID)
    expect(res.status).toBe(302)
    expect(res.headers.get('location')).toContain('/og-image.jpg')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it.each([
    [1, 1, 0],
    [2, 2, 0],
    [3, 3, 40],
    [4, 4, 40],
    [200, 4, 40],
  ])(
    '%i jogos: %i capas na frente e %i na parede',
    async (total, shown, wall) => {
      const found = await lookupList(
        ID,
        backend(list({}, total)) as unknown as typeof fetch
      )
      if (!found) throw new Error('lista')
      const covers = found.games.map((_, i) => `data:image/png;base64,${i}`)
      const tree = JSON.stringify(card({ list: found, covers }))
      // A logo também é `img`; as da parede têm opacidade própria.
      expect(tree.match(/"opacity":0.38/g)?.length ?? 0).toBe(wall)
      expect(tree.match(/"objectFit":"cover"/g)?.length).toBe(shown)
      if (total > shown) expect(tree).toContain(`+${total - shown}`)
      else expect(tree).not.toMatch(/"\+\d+"/)
    }
  )

  it('sem ranking não tem selo de posição', async () => {
    const found = await lookupList(
      ID,
      backend(list({ ranked: false }, 3)) as unknown as typeof fetch
    )
    if (!found) throw new Error('lista')
    const tree = JSON.stringify(
      card({ list: found, covers: [null, null, null] })
    )
    expect(tree).not.toContain('"borderRadius":34')
  })
})
