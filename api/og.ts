import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { ImageResponse } from '@vercel/og'
import { fetchAvatarDataUri } from './_lib/avatar.js'
import { lookupProfile, siteOrigin } from './_lib/profile.js'

const HIT = 'public, s-maxage=86400, stale-while-revalidate=604800'
const FALLBACK = 'public, s-maxage=60'

const PURPLE = '#7A38CA'
const PURPLE_LINK = '#B88AF2'
const BG = '#0F1117'

let font: ArrayBuffer | undefined
function loadFont(): ArrayBuffer {
  if (!font) {
    const buf = readFileSync(
      fileURLToPath(
        new URL('./_fonts/JetBrainsMono-ExtraBold.ttf', import.meta.url)
      )
    )
    font = buf.buffer.slice(
      buf.byteOffset,
      buf.byteOffset + buf.byteLength
    ) as ArrayBuffer
  }
  return font
}

type Style = Record<string, string | number>
type Node = { type: string; props: Record<string, unknown> }
const h = (
  type: string,
  style: Style,
  children?: unknown,
  extra: Record<string, unknown> = {}
): Node => ({ type, props: { style, children, ...extra } })

const PAD = 84
const GAP = 64
const RING = 320
const TEXT_WIDTH = 1200 - PAD * 2 - RING - GAP
const MONO_ADVANCE = 0.6

/** Maior corpo em que o @ cabe na largura útil; abaixo de 44, corta com reticências. */
export function handleSize(handle: string): number {
  const fit = Math.floor(TEXT_WIDTH / (MONO_ADVANCE * (handle.length + 1)))
  return Math.max(44, Math.min(92, fit))
}

function card(handle: string, avatar: string | null): Node {
  const ring: Style = {
    width: RING,
    height: RING,
    boxSizing: 'border-box',
    borderRadius: RING / 2,
    border: `10px solid ${PURPLE}`,
    background: '#25262F',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  }
  const face = avatar
    ? h('img', { width: 300, height: 300, objectFit: 'cover' }, undefined, {
        src: avatar,
        width: 300,
        height: 300,
      })
    : h(
        'div',
        { fontSize: 150, color: PURPLE_LINK, display: 'flex' },
        handle.charAt(0).toUpperCase()
      )

  const main = h(
    'div',
    {
      display: 'flex',
      alignItems: 'center',
      flex: 1,
      padding: `0 ${PAD}px`,
      gap: GAP,
    },
    [
      h('div', ring, face),
      h(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          width: TEXT_WIDTH,
          overflow: 'hidden',
        },
        [
          h(
            'div',
            {
              fontSize: handleSize(handle),
              color: '#ffffff',
              lineHeight: 1.1,
              width: TEXT_WIDTH,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            },
            `@${handle}`
          ),
          h(
            'div',
            { fontSize: 34, color: '#9CA3AF', marginTop: 20, display: 'flex' },
            'Biblioteca de jogos'
          ),
        ]
      ),
    ]
  )

  const brand = h(
    'div',
    {
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: 14,
      padding: '0 56px 44px 0',
      fontSize: 38,
      color: PURPLE_LINK,
    },
    [
      h('div', {
        width: 38,
        height: 38,
        borderRadius: 8,
        background: PURPLE,
        display: 'flex',
      }),
      h('div', { display: 'flex' }, 'EuZerei'),
    ]
  )

  return h(
    'div',
    {
      width: 1200,
      height: 630,
      display: 'flex',
      flexDirection: 'column',
      background: BG,
      backgroundImage:
        'radial-gradient(circle at 90% 0%, rgba(122,56,202,0.42), rgba(15,17,23,0) 55%)',
      fontFamily: 'JetBrains Mono',
    },
    [main, brand]
  )
}

function genericImage(): Response {
  return new Response(null, {
    status: 302,
    headers: {
      location: `${siteOrigin()}/og-image.jpg`,
      'cache-control': FALLBACK,
    },
  })
}

export default {
  async fetch(request: Request): Promise<Response> {
    const profile = await lookupProfile(
      new URL(request.url).searchParams.get('ref')
    )
    if (!profile) return genericImage()
    try {
      const avatar = profile.avatar
        ? await fetchAvatarDataUri(profile.avatar)
        : null
      const image = new ImageResponse(card(profile.handle, avatar) as never, {
        width: 1200,
        height: 630,
        fonts: [
          {
            name: 'JetBrains Mono',
            data: loadFont(),
            weight: 800,
            style: 'normal',
          },
        ],
      })
      const body = await image.arrayBuffer()
      const degraded = profile.avatar !== null && avatar === null
      return new Response(body, {
        headers: {
          'content-type': 'image/png',
          'cache-control': degraded ? FALLBACK : HIT,
        },
      })
    } catch {
      return genericImage()
    }
  },
}
