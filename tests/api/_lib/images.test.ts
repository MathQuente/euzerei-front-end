import { describe, expect, it, vi } from 'vitest'
import { fetchAvatarDataUri, fetchCoverDataUri } from '../../../api/_lib/images'

const URL_OK = 'https://res.cloudinary.com/d/image/upload/v1/a.webp'
const png = (type = 'image/png', size = 10) =>
  new Response(new Uint8Array(size), { headers: { 'content-type': type } })

describe('fetchAvatarDataUri', () => {
  it('pede PNG quadrado ao Cloudinary e devolve data URI', async () => {
    const f = vi.fn(async () => png())
    const out = await fetchAvatarDataUri(URL_OK, f as unknown as typeof fetch)
    expect(out).toMatch(/^data:image\/png;base64,/)
    expect((f.mock.calls[0] as unknown[])[0]).toContain(
      '/upload/c_fill,g_face,w_280,h_280,f_png/'
    )
  })

  it.each([
    ['status de erro', () => new Response('x', { status: 500 })],
    ['WebP', () => png('image/webp')],
    ['não é imagem', () => png('text/html')],
    ['grande demais', () => png('image/png', 1_000_001)],
    ['vazio', () => png('image/png', 0)],
  ])('%s: null', async (_n, make) => {
    const f = vi.fn(async () => make())
    expect(
      await fetchAvatarDataUri(URL_OK, f as unknown as typeof fetch)
    ).toBeNull()
  })

  it('erro de rede ou timeout: null', async () => {
    const f = vi.fn(async () => {
      throw new Error('boom')
    })
    expect(
      await fetchAvatarDataUri(URL_OK, f as unknown as typeof fetch)
    ).toBeNull()
  })

  it('não segue redirecionamento', async () => {
    const f = vi.fn(async () => png())
    await fetchAvatarDataUri(URL_OK, f as unknown as typeof fetch)
    expect((f.mock.calls[0] as unknown[])[1]).toMatchObject({
      redirect: 'error',
    })
  })
})

describe('avatar já transformado', () => {
  it('não empilha transformações', async () => {
    const f = vi.fn(async () => png())
    await fetchAvatarDataUri(
      'https://res.cloudinary.com/d/image/upload/c_limit,w_500/a.png',
      f as unknown as typeof fetch
    )
    expect((f.mock.calls[0] as unknown[])[0]).not.toContain('f_png')
  })
})

describe('avatar do Discord', () => {
  it('pede tamanho reduzido e devolve data URI', async () => {
    const f = vi.fn(async () => png())
    const out = await fetchAvatarDataUri(
      'https://cdn.discordapp.com/avatars/1/abc.png',
      f as unknown as typeof fetch
    )
    expect(out).toMatch(/^data:image\/png/)
    expect((f.mock.calls[0] as unknown[])[0]).toBe(
      'https://cdn.discordapp.com/avatars/1/abc.png?size=256'
    )
  })
})

describe('fetchCoverDataUri', () => {
  const COVER = 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1.jpg'

  it('devolve data URI de capa jpeg sem transformar o endereço', async () => {
    const f = vi.fn(async () => png('image/jpeg'))
    const out = await fetchCoverDataUri(COVER, f as unknown as typeof fetch)
    expect(out).toMatch(/^data:image\/jpeg;base64,/)
    expect((f.mock.calls[0] as unknown[])[0]).toBe(COVER)
  })

  it.each([
    ['grande demais', () => png('image/jpeg', 400_001)],
    ['erro', () => new Response('x', { status: 404 })],
    ['não é imagem', () => png('text/html')],
  ])('%s: null', async (_n, make) => {
    const f = vi.fn(async () => make())
    expect(
      await fetchCoverDataUri(COVER, f as unknown as typeof fetch)
    ).toBeNull()
  })
})
