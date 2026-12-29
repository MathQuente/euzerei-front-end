import { applyProfileMeta, cardVersion } from '../src/utils/profileMeta.js'
import { NO_STORE, page, withIndexHtml } from './_lib/html.js'
import { lookupProfile, lookupZerados, siteOrigin } from './_lib/profile.js'

const HIT = 'public, s-maxage=300, stale-while-revalidate=86400'

export default {
  async fetch(request: Request): Promise<Response> {
    return withIndexHtml(async html => {
      const ref = new URL(request.url).searchParams.get('ref')
      const [profile, zerados] = await Promise.all([
        lookupProfile(ref),
        lookupZerados(ref),
      ])
      if (!profile) return page(html, NO_STORE)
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
    })
  },
}
