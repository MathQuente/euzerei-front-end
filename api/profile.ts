import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { applyProfileMeta, cardVersion } from '../src/utils/profileMeta.js'
import { lookupProfile, lookupZerados, siteOrigin } from './_lib/profile.js'

const HIT = 'public, s-maxage=300, stale-while-revalidate=86400'
const MISS = 'no-store'

let cachedHtml: string | undefined

/** Do arquivo embutido no deploy; se faltar, busca o `index.html` estático. */
async function indexHtml(): Promise<string> {
  if (cachedHtml) return cachedHtml
  try {
    cachedHtml = readFileSync(
      fileURLToPath(new URL('../dist/index.html', import.meta.url)),
      'utf8'
    )
  } catch {
    const response = await fetch(`${siteOrigin()}/index.html`, {
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) throw new Error(`index.html: ${response.status}`)
    cachedHtml = await response.text()
  }
  return cachedHtml
}

function page(html: string, cacheControl: string): Response {
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': cacheControl,
    },
  })
}

export default {
  async fetch(request: Request): Promise<Response> {
    let html: string
    try {
      html = await indexHtml()
    } catch {
      return new Response('Página indisponível no momento.', {
        status: 503,
        headers: { 'cache-control': MISS, 'retry-after': '5' },
      })
    }
    const ref = new URL(request.url).searchParams.get('ref')
    const [profile, zerados] = await Promise.all([
      lookupProfile(ref),
      lookupZerados(ref),
    ])
    if (!profile) return page(html, MISS)
    const stats = { ...profile.stats, zerados }
    // Sobe quando o desenho ou os textos do cartão mudam, para furar o cache.
    const layout = 2

    const origin = siteOrigin()
    const imageUrl = `${origin}/_share/og?ref=${encodeURIComponent(profile.handle)}&v=${cardVersion([layout, profile.avatar, stats.games, stats.zerados, Math.round(stats.hours), stats.hundred, stats.followers])}`
    return page(
      applyProfileMeta(html, {
        handle: profile.handle,
        stats,
        origin,
        imageUrl,
      }),
      HIT
    )
  },
}
