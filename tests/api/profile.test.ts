import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const INDEX = `<html><head><title>EuZerei</title>
<link rel="canonical" href="https://euzereiapp.vercel.app/" />
<meta property="og:image" content="https://euzereiapp.vercel.app/og-image.jpg" />
</head><body></body></html>`

vi.mock('node:fs', () => ({ readFileSync: () => INDEX }))

import handler from '../../api/profile'

const request = (ref?: string) =>
  new Request(
    `https://x.test/_share/profile${ref === undefined ? '' : `?ref=${encodeURIComponent(ref)}`}`
  )

const profileResponse = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }))

describe('api/profile', () => {
  beforeEach(() => {
    vi.stubEnv('ORIGIN_SECRET', 'segredo-de-teste')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('perfil existente: tags próprias e cache público', async () => {
    const fetchMock = vi.fn(() =>
      profileResponse({
        user: {
          userName: 'ana-zerou',
          profilePicture: 'https://res.cloudinary.com/d/image/upload/a.png',
        },
      })
    )
    vi.stubGlobal('fetch', fetchMock)
    const res = await handler.fetch(request('ana-zerou'))
    const html = await res.text()
    expect(html).toContain('<title>@ana-zerou no EuZerei</title>')
    expect(html).toContain('/_share/og?ref=ana-zerou&amp;v=')
    expect(res.headers.get('cache-control')).toContain('s-maxage=300')
    expect(res.headers.get('content-type')).toContain('text/html')
  })

  it('manda o segredo de origem para a API e só valida o handle antes', async () => {
    const fetchMock = vi.fn(() =>
      profileResponse({ user: { userName: 'ana-zerou' } })
    )
    vi.stubGlobal('fetch', fetchMock)
    await handler.fetch(request('Ana-Zerou'))
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ]
    expect(url).toBe('https://euzerei-api.onrender.com/users/ana-zerou')
    expect((init.headers as Record<string, string>)['x-origin-secret']).toBe(
      'segredo-de-teste'
    )
  })

  it.each([
    ['perfil inexistente (404)', () => profileResponse({}, 404)],
    ['API com erro (500)', () => profileResponse({}, 500)],
    ['API fora do ar', () => Promise.reject(new Error('down'))],
    [
      'erro com corpo de perfil',
      () => profileResponse({ user: { userName: 'ana-zerou' } }, 404),
    ],
    ['resposta sem userName', () => profileResponse({ user: {} })],
  ])('%s: HTML genérico e sem cache', async (_name, impl) => {
    vi.stubGlobal('fetch', vi.fn(impl))
    const res = await handler.fetch(request('ana-zerou'))
    const html = await res.text()
    expect(res.status).toBe(200)
    expect(html).toContain('<title>EuZerei</title>')
    expect(html).toContain('og-image.jpg')
    expect(res.headers.get('cache-control')).toBe('no-store')
  })

  it.each(['', '../x', 'a"b', 'x'.repeat(31), undefined])(
    'ref inválido (%s): não chama a API',
    async ref => {
      const fetchMock = vi.fn()
      vi.stubGlobal('fetch', fetchMock)
      const res = await handler.fetch(request(ref))
      expect(fetchMock).not.toHaveBeenCalled()
      expect(res.headers.get('cache-control')).toBe('no-store')
    }
  )

  it('usa o handle da API (não o da URL) nas tags', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => profileResponse({ user: { userName: 'ana-zerou' } }))
    )
    const html = await (
      await handler.fetch(request('5e6f1caf-622a-4014-bc29-8e60a18ced9c'))
    ).text()
    expect(html).toContain('@ana-zerou no EuZerei')
  })

  it('handle hostil devolvido pela API não vira HTML', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        profileResponse({ user: { userName: '"><script>x</script>' } })
      )
    )
    const res = await handler.fetch(request('ana-zerou'))
    expect(await res.text()).not.toContain('<script>')
    expect(res.headers.get('cache-control')).toBe('no-store')
  })

  it('sem index.html nenhum: 503 sem cache, nunca 500 sem tratamento', async () => {
    vi.resetModules()
    vi.doMock('node:fs', () => ({
      readFileSync: () => {
        throw new Error('sem arquivo')
      },
    }))
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('down')))
    )
    const { default: fresh } = await import('../../api/profile')
    const res = await fresh.fetch(request('ana-zerou'))
    expect(res.status).toBe(503)
    expect(res.headers.get('cache-control')).toBe('no-store')
    vi.doUnmock('node:fs')
  })
})
