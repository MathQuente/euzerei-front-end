import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { ImageResponse } from '@vercel/og'
import {
  type ProfileStats,
  formatCount,
  formatFollowers,
} from '../src/utils/profileMeta.js'
import { fetchAvatarDataUri, fetchCoverDataUri } from './_lib/images.js'
import {
  lookupFavoriteCovers,
  lookupProfile,
  lookupZerados,
  siteOrigin,
} from './_lib/profile.js'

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

const GOLD = '#E8B84B'
const MUTED = '#9CA3AF'
const SAFE_W = 840
const RING = 150
const HEAD_GAP = 36
const TEXT_WIDTH = SAFE_W - RING - HEAD_GAP
const MONO_ADVANCE = 0.6

/** Maior corpo em que o @ cabe na largura útil; abaixo de 36, corta com reticências. */
export function handleSize(handle: string): number {
  const fit = Math.floor(TEXT_WIDTH / (MONO_ADVANCE * (handle.length + 1)))
  return Math.max(36, Math.min(65, fit))
}

export interface CardData {
  handle: string
  avatar: string | null
  covers: string[]
  stats: ProfileStats
}

const row = (style: Style, children: unknown) =>
  h('div', { display: 'flex', ...style }, children)

function stat(
  value: string,
  label: string,
  opts: { gold?: boolean; unit?: string; first?: boolean } = {}
): Node {
  const number = row({ alignItems: 'flex-end' }, [
    h(
      'div',
      {
        fontSize: 62,
        lineHeight: 1,
        color: opts.gold ? GOLD : '#ffffff',
        display: 'flex',
      },
      value
    ),
    opts.unit
      ? h(
          'div',
          { fontSize: 30, color: MUTED, marginLeft: 8, display: 'flex' },
          opts.unit
        )
      : null,
  ])
  return h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      ...(opts.first
        ? {}
        : {
            borderLeft: '2px solid rgba(255,255,255,0.14)',
            paddingLeft: 56,
          }),
    },
    [
      number,
      h(
        'div',
        {
          fontSize: 22,
          color: MUTED,
          marginTop: 12,
          letterSpacing: 2,
          display: 'flex',
        },
        label
      ),
    ]
  )
}

function metaLine({ hundred, followers }: ProfileStats): Node | null {
  const parts: Node[] = []
  const piece = (value: string, rest: string) =>
    row({ fontSize: 26, color: MUTED }, [
      h('div', { color: PURPLE_LINK, display: 'flex' }, value),
      h('div', { display: 'flex', whiteSpace: 'pre' }, ` ${rest}`),
    ])
  if (hundred > 0)
    parts.push(
      piece(
        formatCount(hundred),
        `jogo${hundred === 1 ? '' : 's'} 100% completo${hundred === 1 ? '' : 's'}`
      )
    )
  if (followers > 0)
    parts.push(
      piece(
        formatFollowers(followers),
        followers === 1 ? 'seguidor' : 'seguidores'
      )
    )
  if (parts.length === 0) return null
  const out: unknown[] = []
  parts.forEach((p, i) => {
    if (i > 0)
      out.push(
        h(
          'div',
          { fontSize: 26, color: MUTED, margin: '0 14px', display: 'flex' },
          '·'
        )
      )
    out.push(p)
  })
  return row({ alignItems: 'center' }, out)
}

function card({ handle, avatar, covers, stats }: CardData): Node {
  const ring: Style = {
    width: RING,
    height: RING,
    boxSizing: 'border-box',
    borderRadius: RING / 2,
    border: `8px solid ${PURPLE}`,
    background: '#25262F',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  }
  const inner = RING - 16
  const face = avatar
    ? h('img', { width: inner, height: inner, objectFit: 'cover' }, undefined, {
        src: avatar,
        width: inner,
        height: inner,
      })
    : h(
        'div',
        { fontSize: 72, color: PURPLE_LINK, display: 'flex' },
        handle.charAt(0).toUpperCase()
      )

  const head = row({ alignItems: 'center', gap: HEAD_GAP }, [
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
          { fontSize: 28, color: MUTED, marginTop: 10, display: 'flex' },
          'Biblioteca de jogos'
        ),
      ]
    ),
  ])

  const hasLibrary = stats.games > 0
  const statsRow = hasLibrary
    ? row({ alignItems: 'flex-end', gap: 56 }, [
        stat(formatCount(stats.games), 'JOGOS', { first: true }),
        ...(stats.zerados && stats.zerados > 0
          ? [stat(formatCount(stats.zerados), 'JOGADOS', { gold: true })]
          : []),
        ...(stats.hours >= 1
          ? [stat(formatCount(stats.hours), 'JOGADAS', { unit: 'h' })]
          : []),
      ])
    : row({ flexDirection: 'column' }, [
        h(
          'div',
          { fontSize: 40, color: '#ffffff', display: 'flex' },
          'Começando a biblioteca'
        ),
        h(
          'div',
          {
            fontSize: 22,
            color: MUTED,
            marginTop: 12,
            letterSpacing: 2,
            display: 'flex',
          },
          'NENHUM JOGO AINDA'
        ),
      ])
  const meta = hasLibrary ? metaLine(stats) : null

  const brand = row(
    { alignItems: 'center', gap: 12, fontSize: 30, color: PURPLE_LINK },
    [
      h('div', {
        width: 30,
        height: 30,
        borderRadius: 7,
        background: PURPLE,
        display: 'flex',
      }),
      h('div', { display: 'flex' }, 'EuZerei'),
    ]
  )
  const foot = row(
    { alignItems: 'flex-end', justifyContent: 'space-between' },
    [
      row(
        { gap: 16 },
        covers.map(src =>
          h(
            'img',
            {
              width: 91,
              height: 136,
              borderRadius: 8,
              objectFit: 'cover',
              border: '2px solid rgba(255,255,255,0.12)',
            },
            undefined,
            {
              src,
              width: 91,
              height: 136,
            }
          )
        )
      ),
      brand,
    ]
  )

  const safe = h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      width: SAFE_W,
      height: 630,
      padding: '24px 0',
      gap: 36,
    },
    [head, statsRow, meta, foot].filter(Boolean)
  )

  return h(
    'div',
    {
      width: 1200,
      height: 630,
      display: 'flex',
      justifyContent: 'center',
      background: BG,
      backgroundImage:
        'radial-gradient(circle at 90% 0%, rgba(122,56,202,0.42), rgba(15,17,23,0) 55%)',
      fontFamily: 'JetBrains Mono',
    },
    [safe]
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
    const ref = new URL(request.url).searchParams.get('ref')
    const [profile, zerados, coverUrls] = await Promise.all([
      lookupProfile(ref),
      lookupZerados(ref),
      lookupFavoriteCovers(ref),
    ])
    if (!profile) return genericImage()
    try {
      const [avatar, coverData] = await Promise.all([
        profile.avatar ? fetchAvatarDataUri(profile.avatar) : null,
        Promise.all((coverUrls ?? []).map(url => fetchCoverDataUri(url))),
      ])
      const covers = coverData.filter((c): c is string => c !== null)
      const data: CardData = {
        handle: profile.handle,
        avatar,
        covers,
        stats: { ...profile.stats, zerados },
      }
      const image = new ImageResponse(card(data) as never, {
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
      const degraded =
        (profile.avatar !== null && avatar === null) ||
        zerados === null ||
        coverUrls === null ||
        covers.length < (coverUrls?.length ?? 0)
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
