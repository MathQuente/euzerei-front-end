import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { siteOrigin } from './profile.js'

export const FALLBACK = 'public, s-maxage=60'

let font: ArrayBuffer | undefined
function loadFont(): ArrayBuffer {
  if (!font) {
    const buf = readFileSync(
      fileURLToPath(
        new URL('../_fonts/JetBrainsMono-ExtraBold.ttf', import.meta.url)
      )
    )
    font = buf.buffer.slice(
      buf.byteOffset,
      buf.byteOffset + buf.byteLength
    ) as ArrayBuffer
  }
  return font
}

export type Style = Record<string, string | number>
export type Node = { type: string; props: Record<string, unknown> }
export const h = (
  type: string,
  style: Style,
  children?: unknown,
  extra: Record<string, unknown> = {}
): Node => ({ type, props: { style, children, ...extra } })

export function fontOptions() {
  return [
    {
      name: 'JetBrains Mono',
      data: loadFont(),
      weight: 800 as const,
      style: 'normal' as const,
    },
  ]
}

export function genericImage(): Response {
  return new Response(null, {
    status: 302,
    headers: {
      location: `${siteOrigin()}/og-image.jpg`,
      'cache-control': FALLBACK,
    },
  })
}
