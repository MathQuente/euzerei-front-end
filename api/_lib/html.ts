import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { siteOrigin } from './profile.js'

export const NO_STORE = 'no-store'

let cachedHtml: string | undefined

/** Do arquivo embutido no deploy; se faltar, busca o `index.html` estático. */
async function indexHtml(): Promise<string> {
  if (cachedHtml) return cachedHtml
  try {
    cachedHtml = readFileSync(
      fileURLToPath(new URL('../../dist/index.html', import.meta.url)),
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

export function page(html: string, cacheControl: string): Response {
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': cacheControl,
    },
  })
}

/** Sem o `index.html` não há o que entregar: 503 para o navegador tentar de novo. */
export async function withIndexHtml(
  respond: (html: string) => Promise<Response>
): Promise<Response> {
  let html: string
  try {
    html = await indexHtml()
  } catch {
    return new Response('Página indisponível no momento.', {
      status: 503,
      headers: { 'cache-control': NO_STORE, 'retry-after': '5' },
    })
  }
  return respond(html)
}
