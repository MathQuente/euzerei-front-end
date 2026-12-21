const IMAGE_TIMEOUT_MS = 2000
const AVATAR_MAX_BYTES = 1_000_000
const COVER_MAX_BYTES = 400_000

/** Pede um PNG pequeno: o desenhista do cartão não lê WebP nem imagem grande. */
function asSquarePng(url: string): string {
  if (new URL(url).hostname === 'cdn.discordapp.com') return `${url}?size=256`
  if (!/\/upload\/v\d+\//.test(url)) return url
  return url.replace('/upload/', '/upload/c_fill,g_face,w_280,h_280,f_png/')
}

async function fetchDataUri(
  url: string,
  maxBytes: number,
  fetchImpl: typeof fetch
): Promise<string | null> {
  try {
    const response = await fetchImpl(url, {
      signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS),
      redirect: 'error',
    })
    const type = response.headers.get('content-type') ?? ''
    if (!response.ok || !/^image\/(png|jpeg)$/.test(type)) return null
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length === 0 || bytes.length > maxBytes) return null
    return `data:${type};base64,${bytes.toString('base64')}`
  } catch {
    return null
  }
}

/** Baixa o avatar já validado e devolve `data:`; qualquer falha vira `null`. */
export function fetchAvatarDataUri(
  url: string,
  fetchImpl: typeof fetch = fetch
): Promise<string | null> {
  return fetchDataUri(asSquarePng(url), AVATAR_MAX_BYTES, fetchImpl)
}

/** Baixa uma capa já validada (host da IGDB); falha vira `null`. */
export function fetchCoverDataUri(
  url: string,
  fetchImpl: typeof fetch = fetch
): Promise<string | null> {
  return fetchDataUri(url, COVER_MAX_BYTES, fetchImpl)
}
