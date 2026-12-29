import { applyListMeta } from '../src/utils/listMeta.js'
import { cardVersion } from '../src/utils/profileMeta.js'
import { NO_STORE, page, withIndexHtml } from './_lib/html.js'
import { LIST_CACHE, lookupList } from './_lib/list.js'
import { siteOrigin } from './_lib/profile.js'

/** Sobe quando o desenho do cartão muda, para furar o cache. */
const LAYOUT = 1

export default {
  async fetch(request: Request): Promise<Response> {
    return withIndexHtml(async html => {
      const list = await lookupList(new URL(request.url).searchParams.get('id'))
      if (!list) return page(html, NO_STORE)

      const origin = siteOrigin()
      const version = cardVersion([
        LAYOUT,
        list.title,
        list.author,
        Number(list.ranked),
        list.total,
        ...list.games.map(game => game.url),
      ])
      return page(
        applyListMeta(html, {
          ...list,
          origin,
          imageUrl: `${origin}/_share/og-list?id=${list.id}&v=${version}`,
        }),
        LIST_CACHE
      )
    })
  },
}
