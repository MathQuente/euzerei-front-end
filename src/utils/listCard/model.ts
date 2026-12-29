import { hiResCover } from '../hiResCover'
import { LIST_CARD_GAMES, authorName } from '../listMeta'
import { normalizeText } from '../normalizeText'

export const STORY = {
  width: 1080,
  height: 1920,
  /** Faixa onde ficam as capas e a marca; o que passa de `bottom` some atrás do Story. */
  coversTop: 560,
  bottom: 1580,
  brandSpace: 100,
}

const COLUMN_GAP = 28
const ROW_GAP = 64

/** Fileiras `[quantas capas, largura]` da lista ranqueada: os primeiros são maiores. */
const RANKED: [number, number][][] = [
  [],
  [[1, 540]],
  [[2, 400]],
  [[3, 280]],
  [
    [1, 380],
    [3, 230],
  ],
  [
    [2, 330],
    [3, 250],
  ],
  [
    [3, 270],
    [3, 230],
  ],
  [
    [3, 260],
    [4, 190],
  ],
  [
    [3, 240],
    [5, 150],
  ],
  [
    [3, 240],
    [3, 180],
    [3, 180],
  ],
  [
    [3, 240],
    [4, 176],
    [3, 176],
  ],
]
const RANKED_MORE: [number, number][] = [
  [3, 240],
  [4, 176],
  [4, 176],
]

/** Sem ranking, todas as capas têm o mesmo tamanho. */
const UNRANKED: number[][] = [
  [],
  [1],
  [2],
  [3],
  [2, 2],
  [3, 2],
  [3, 3],
  [4, 3],
  [4, 4],
  [3, 3, 3],
  [5, 5],
]
const UNRANKED_MORE = [4, 4, 3]
const UNRANKED_WIDTH: Record<number, number> = {
  1: 540,
  2: 400,
  3: 280,
  4: 200,
  5: 160,
}

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

function rowsFor(total: number, ranked: boolean): [number, number][] {
  const count = Math.min(total, LIST_CARD_GAMES)
  const more = total > LIST_CARD_GAMES
  if (ranked) return more ? RANKED_MORE : RANKED[count]
  const sizes = more ? UNRANKED_MORE : UNRANKED[count]
  // Duas capas por fileira cabem largas, mas duas fileiras delas não cabem altas.
  const tallest =
    (STORY.bottom -
      STORY.coversTop -
      STORY.brandSpace -
      ROW_GAP * (sizes.length - 1)) /
    sizes.length
  const width = Math.min(
    UNRANKED_WIDTH[Math.max(...sizes)],
    Math.floor((tallest * 3) / 4)
  )
  return sizes.map(size => [size, width])
}

/** Caixas em ordem de posição; acima de 10 jogos, a última é o quadro "+N". */
export function storyLayout(total: number, ranked: boolean) {
  if (total <= 0) return { boxes: [] as Box[], brandY: 0 }
  const rows = rowsFor(total, ranked)
  const heights = rows.map(([, width]) => Math.round((width * 4) / 3))
  const used =
    heights.reduce((sum, h) => sum + h, 0) +
    ROW_GAP * (rows.length - 1) +
    STORY.brandSpace
  const free = STORY.bottom - STORY.coversTop - used
  let y = STORY.coversTop + Math.max(0, Math.floor(free / 2))
  const boxes: Box[] = []
  rows.forEach(([size, w], row) => {
    const h = heights[row]
    const left = (STORY.width - (size * w + (size - 1) * COLUMN_GAP)) / 2
    for (let i = 0; i < size; i++)
      boxes.push({ x: left + i * (w + COLUMN_GAP), y, w, h })
    y += h + ROW_GAP
  })
  // Linha de base da marca, logo abaixo da última fileira.
  return { boxes, brandY: y + 20 }
}

export interface ListCardModel {
  title: string
  author: string
  ranked: boolean
  total: number
  games: { name: string; url: string | null }[]
}

export function buildListCard(input: {
  title: string
  owner: { userName: string | null }
  ranked: boolean
  items: { name: string; coverUrl: string | null }[]
}): ListCardModel {
  return {
    title: input.title,
    author: authorName(input.owner.userName),
    ranked: input.ranked,
    total: input.items.length,
    games: input.items.slice(0, LIST_CARD_GAMES).map(game => ({
      name: game.name,
      url: game.coverUrl ? hiResCover(game.coverUrl) : null,
    })),
  }
}

/**
 * Quebra o título em até `maxLines` linhas pela largura medida; palavra maior que
 * a linha é partida, e o que sobra vira reticências.
 */
export function wrapTitle(
  title: string,
  maxWidth: number,
  measure: (text: string) => number,
  maxLines = 2
): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of title.split(/\s+/).filter(Boolean)) {
    const joined = line ? `${line} ${word}` : word
    if (measure(joined) <= maxWidth) {
      line = joined
      continue
    }
    if (line) lines.push(line)
    line = ''
    // Por caractere (e não por unidade UTF-16), para não partir emoji ao meio.
    for (const char of word) {
      if (line && measure(line + char) > maxWidth) {
        lines.push(line)
        line = ''
      }
      line += char
    }
  }
  if (line) lines.push(line)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  const last = [...kept[maxLines - 1]]
  while (last.length > 1 && measure(`${last.join('')}…`) > maxWidth) last.pop()
  kept[maxLines - 1] = `${last.join('')}…`
  return kept
}

export function listCardFileName(title: string) {
  const slug = normalizeText(title)
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)
    .replace(/^-+|-+$/g, '')
  return `euzerei-lista-${slug || 'jogos'}.png`
}
