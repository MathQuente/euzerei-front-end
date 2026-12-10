import { snowPath } from './snowPath'

/** Quantos montes diferentes os cards sorteiam (ver `--cap` no GameCard). */
export const SNOW_VARIANTS = 6

const SNOW = '#EDF2FC'
const SHADE = '#AEBFE3'
const ICE = '#C6D6F6'
const RED = '#C73E5C'
const WHITE = '#F4F7FF'
const PINE = '#3F8F7A'
const PINE_DARK = '#2F6F60'
const CREAM = '#FFF3D6'
const LILAC = '#C9A2F5'
const PURPLE = '#9D52E8'

const dataUrl = (svg: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

const svg = (width: number, height: number, body: string, extra = '') =>
  dataUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" ${extra}>${body}</svg>`
  )

function drift(width: number, height: number, seed: number, taper = true) {
  const { body, shade, line } = snowPath(width, height, seed, taper)
  return `<path d="${body}" fill="${SNOW}"/><path d="${shade}" fill="${SHADE}"/><path d="${line}" fill="none" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`
}

/** Monte que se estica até a largura do elemento. */
const cap = (width: number, height: number, seed: number) =>
  svg(width, height, drift(width, height, seed), 'preserveAspectRatio="none"')

const icicle = (x: number, y: number, length: number) =>
  `<path transform="translate(${x} ${y}) scale(.9 ${length / 20})" d="M0 0H8C6 3 5.4 8 4.7 13C4.4 18 4.1 20 3.8 20C3.4 20 3.2 15 2.8 10C2.2 5 1.4 2 0 0Z" fill="${ICE}"/>`

const ledge = svg(
  360,
  26,
  `${drift(360, 12, 3, false)}${icicle(68, 11, 13)}${icicle(74, 11, 7)}${icicle(248, 11, 11)}${icicle(254, 11, 6)}`
)

function lights() {
  const colors = [CREAM, LILAC, PURPLE]
  let wire = 'M0 2'
  let bulbs = ''
  for (let i = 0; i < 9; i++) {
    const x = i * 36 + 18
    const sag = i % 2 ? 6 : 3
    wire += `Q${x - 18} ${sag + 4} ${x} ${sag}`
    bulbs += `<rect x="${x - 2}" y="${sag}" width="4" height="3" fill="#6A6D85"/><ellipse cx="${x}" cy="${sag + 7}" rx="5" ry="7" fill="${colors[i % 3]}" opacity=".25"/><ellipse cx="${x}" cy="${sag + 7}" rx="3" ry="4.5" fill="${colors[i % 3]}"/>`
  }
  return svg(
    324,
    22,
    `<path d="${wire}Q324 6 324 2" fill="none" stroke="#55586E"/>${bulbs}`
  )
}

type Pixel = [number, number, number, number, string]

const pixels = (rects: Pixel[]) =>
  rects
    .map(
      ([x, y, w, h, fill]) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
    )
    .join('')

const hat = svg(
  12,
  7,
  pixels([
    [5, 0, 3, 1, RED],
    [3, 1, 6, 1, RED],
    [2, 2, 7, 1, RED],
    [1, 3, 8, 2, RED],
    [9, 1, 2, 1, RED],
    [10, 2, 2, 2, WHITE],
    [0, 5, 10, 2, WHITE],
  ]),
  'shape-rendering="crispEdges"'
)

// Gorro do avatar: a aba é um arco que acompanha o alto da foto redonda.
const avatarHat = svg(
  120,
  76,
  `<path d="M14 62C20 24 44 7 66 8C92 9 111 26 114 52L101 55C99 44 93 37 84 34C89 43 92 52 93 62Q52 36 14 62Z" fill="${RED}"/><path d="M10 64Q52 38 94 64" fill="none" stroke="${WHITE}" stroke-width="15" stroke-linecap="round"/><circle cx="108" cy="56" r="10" fill="${WHITE}"/>`
)

const tree = pixels([
  [7, 0, 2, 2, CREAM],
  [7, 2, 2, 2, PINE],
  [6, 4, 4, 2, PINE],
  [5, 6, 6, 2, PINE],
  [6, 8, 4, 1, PINE_DARK],
  [4, 9, 8, 2, PINE],
  [3, 11, 10, 2, PINE],
  [5, 13, 6, 1, PINE_DARK],
  [2, 14, 12, 2, PINE],
  [1, 16, 14, 2, PINE],
  [7, 18, 2, 3, '#6B4A3A'],
  [6, 6, 1, 1, LILAC],
  [9, 11, 1, 1, CREAM],
  [4, 15, 1, 1, PURPLE],
  [11, 16, 1, 1, LILAC],
])

const snowman = pixels([
  [5, 0, 6, 3, '#4A4D60'],
  [3, 3, 10, 1, '#4A4D60'],
  [5, 4, 6, 5, WHITE],
  [6, 5, 1, 1, '#222'],
  [9, 5, 1, 1, '#222'],
  [8, 6, 3, 1, '#E58A3C'],
  [4, 9, 8, 2, RED],
  [11, 11, 2, 4, RED],
  [3, 11, 8, 7, WHITE],
  [2, 13, 12, 6, WHITE],
  [3, 19, 10, 2, WHITE],
  [7, 12, 2, 1, PURPLE],
  [7, 15, 2, 1, PURPLE],
])

const gift = (fill: string) =>
  pixels([
    [3, 0, 3, 2, CREAM],
    [10, 0, 3, 2, CREAM],
    [5, 2, 6, 2, CREAM],
    [0, 4, 16, 3, fill],
    [1, 7, 14, 9, fill],
    [7, 4, 2, 12, CREAM],
  ])

const place = (art: string, x: number, height: number, rows = 21) =>
  `<g transform="translate(${x} ${80 - height}) scale(${height / rows})">${art}</g>`

const scene = svg(
  330,
  80,
  [
    place(tree, 0, 48),
    place(tree, 46, 80),
    place(snowman, 116, 58),
    place(gift(PURPLE), 166, 24, 16),
    place(tree, 200, 64),
    place(gift(RED), 256, 19, 16),
    place(tree, 286, 40),
  ].join(''),
  'shape-rendering="crispEdges"'
)

/** Variáveis CSS que os enfeites de `index.css` consomem. */
export const NATAL_VARS: Record<string, string> = {
  ...Object.fromEntries(
    Array.from({ length: SNOW_VARIANTS }, (_, i) => [
      `--season-cap-${i}`,
      cap(150, 13, 100 + i * 7),
    ])
  ),
  '--season-panel': cap(560, 16, 41),
  '--season-ground': cap(1200, 14, 77),
  '--season-ledge': ledge,
  '--season-lights': lights(),
  '--season-hat': hat,
  '--season-avatar-hat': avatarHat,
  '--season-scene': scene,
}
