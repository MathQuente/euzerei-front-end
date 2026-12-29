import { ImageResponse } from '@vercel/og'
import { BG, LOGO, PURPLE, PURPLE_LINK, SURFACE } from '../src/utils/brand.js'
import { gamesLabel } from '../src/utils/listMeta.js'
import { fetchCoverDataUri } from './_lib/images.js'
import { LIST_CACHE, type ListLookup, lookupList } from './_lib/list.js'
import {
  FALLBACK,
  type Node,
  fontOptions,
  genericImage,
  h,
} from './_lib/render.js'

const MAX_SHOWN = 4
const WALL_TILES = 40
const SOFT = '#C3C6D4'

const LOGO_URI = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 40 216 176"><path fill="${PURPLE}" d="${LOGO}"/></svg>`
).toString('base64')}`

/** Largura e altura da capa conforme quantas aparecem. */
const SIZES: [number, number][] = [
  [0, 0],
  [330, 440],
  [270, 360],
  [264, 352],
  [216, 288],
]

export interface ListCardData {
  list: ListLookup
  /** Na ordem dos jogos; `null` vira uma caixa com a inicial. */
  covers: (string | null)[]
}

const img = (src: string, width: number, height: number, style = {}) =>
  h('img', { width, height, ...style }, undefined, { src, width, height })

const text = (style: Record<string, string | number>, value: string) =>
  h('div', { display: 'flex', ...style }, value)

function wall(images: string[]): Node {
  return h(
    'div',
    {
      position: 'absolute',
      left: -150,
      top: -190,
      width: 1500,
      display: 'flex',
      flexWrap: 'wrap',
      gap: 18,
      transform: 'rotate(-12deg)',
    },
    Array.from({ length: WALL_TILES }, (_, i) =>
      img(images[(i * 3 + Math.floor(i / 10)) % images.length], 132, 176, {
        borderRadius: 10,
        opacity: 0.38,
      })
    )
  )
}

function cover(
  { list, covers }: ListCardData,
  index: number,
  [w, ch]: [number, number]
): Node {
  const src = covers[index]
  const top = index < 3
  const face = src
    ? img(src, w, ch, {
        borderRadius: 16,
        objectFit: 'cover',
        border: '3px solid rgba(255,255,255,0.22)',
        boxShadow: '0 18px 40px rgba(0,0,0,0.6)',
      })
    : h(
        'div',
        {
          width: w,
          height: ch,
          borderRadius: 16,
          background: SURFACE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 96,
          color: PURPLE_LINK,
        },
        list.games[index].name.charAt(0).toUpperCase()
      )
  const badge = h(
    'div',
    {
      position: 'absolute',
      left: w / 2 - 34,
      bottom: -34,
      width: 68,
      height: 68,
      borderRadius: 34,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 32,
      color: '#ffffff',
      background: top ? PURPLE : '#1A1C26',
      border: `4px solid ${top ? '#9D52E8' : SURFACE}`,
    },
    String(index + 1)
  )
  return h(
    'div',
    { display: 'flex', position: 'relative', width: w, height: ch },
    list.ranked ? [face, badge] : [face]
  )
}

export function card(data: ListCardData): Node {
  const { list, covers } = data
  const shown = Math.min(list.total, MAX_SHOWN)
  /** Com um ou dois jogos, o texto vai ao lado das capas. */
  const side = shown <= 2
  const images = covers.filter((c): c is string => c !== null)

  const veil = h('div', {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 1200,
    height: 630,
    display: 'flex',
    backgroundImage: side
      ? 'linear-gradient(100deg, rgba(15,17,23,0.97) 45%, rgba(122,56,202,0.55) 100%)'
      : 'linear-gradient(180deg, rgba(15,17,23,0.96) 18%, rgba(15,17,23,0.6) 50%, rgba(40,20,70,0.84) 100%)',
  })

  const long = list.title.length > 24
  const size = side ? (long ? 48 : 66) : long ? 46 : 56
  const lines = side ? (shown === 1 ? 3 : 4) : 2
  const kind = `${list.ranked ? 'Lista ranqueada' : 'Lista'} de @${list.author}`
  const head = h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      width: side ? (shown === 1 ? 680 : 460) : 860,
    },
    [
      h(
        'div',
        {
          display: 'flex',
          fontSize: size,
          lineHeight: 1.15,
          color: '#ffffff',
          maxHeight: Math.ceil(size * 1.15 * lines),
          overflow: 'hidden',
          wordBreak: 'break-word',
        },
        list.title
      ),
      text(
        { fontSize: 28, color: SOFT, marginTop: 12 },
        side ? kind : `${kind} · ${gamesLabel(list.total)}`
      ),
      ...(side
        ? [text({ fontSize: 28, color: SOFT }, gamesLabel(list.total))]
        : []),
    ]
  )

  const brand = h(
    'div',
    {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      fontSize: 32,
      color: PURPLE_LINK,
    },
    [img(LOGO_URI, 42, 34), text({ width: 150, flexShrink: 0 }, 'EuZerei')]
  )

  const items: Node[] = Array.from({ length: shown }, (_, i) =>
    cover(data, i, SIZES[shown])
  )
  const rest = list.total - shown
  if (rest > 0)
    items.push(
      h(
        'div',
        {
          width: 128,
          height: SIZES[shown][1],
          borderRadius: 16,
          background: 'rgba(122,56,202,0.35)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
        },
        [
          text({ fontSize: 44 }, `+${rest}`),
          text({ fontSize: 24, color: '#D9C2FA' }, 'jogos'),
        ]
      )
    )

  const at = (style: Record<string, string | number>, children: unknown) =>
    h('div', { position: 'absolute', display: 'flex', ...style }, children)
  const body = side
    ? [
        at(
          {
            left: 64,
            top: 64,
            height: 502,
            flexDirection: 'column',
            justifyContent: 'space-between',
          },
          [head, brand]
        ),
        at(
          {
            right: shown === 1 ? 90 : 56,
            top: shown === 1 ? 78 : 118,
            gap: 24,
          },
          items
        ),
      ]
    : [
        at({ left: 64, top: 44 }, [head]),
        at(
          {
            left: 0,
            top: shown === 3 ? 222 : 262,
            width: 1200,
            gap: 22,
            justifyContent: 'center',
          },
          items
        ),
        at({ right: 40, top: 40 }, [brand]),
      ]

  return h(
    'div',
    {
      width: 1200,
      height: 630,
      display: 'flex',
      position: 'relative',
      overflow: 'hidden',
      background: BG,
      fontFamily: 'JetBrains Mono',
    },
    [...(images.length >= 3 ? [wall(images)] : []), veil, ...body]
  )
}

export default {
  async fetch(request: Request): Promise<Response> {
    const list = await lookupList(new URL(request.url).searchParams.get('id'))
    if (!list || list.total === 0) return genericImage()
    try {
      const covers = await Promise.all(
        list.games.map(game => (game.url ? fetchCoverDataUri(game.url) : null))
      )
      const image = new ImageResponse(card({ list, covers }) as never, {
        width: 1200,
        height: 630,
        fonts: fontOptions(),
      })
      // Carregado aqui: se o binário falhar no deploy, ainda sai a genérica.
      const { default: sharp } = await import('sharp')
      // O gerador só faz PNG, pesado demais para a prévia dos apps de mensagem.
      const body = await sharp(Buffer.from(await image.arrayBuffer()))
        .jpeg({ quality: 85 })
        .toBuffer()
      const degraded = list.games.some((game, i) => game.url && !covers[i])
      return new Response(new Uint8Array(body), {
        headers: {
          'content-type': 'image/jpeg',
          'cache-control': degraded ? FALLBACK : LIST_CACHE,
        },
      })
    } catch {
      return genericImage()
    }
  },
}
