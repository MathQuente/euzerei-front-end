import { FALLBACK_TINT, type CoverTint } from '../../hooks/useCoverTint'
import type { WrappedGame } from '../../types/wrapped'
import { hiResCover } from '../hiResCover'
import { plural } from './format'

export const SHARE_HIGHLIGHTS = 11
const IMAGE_TIMEOUT_MS = 8000
export const SHARE_WIDTH = 1080
export const SHARE_HEIGHT = 1920

/** Até 11 destaques mais o "+N"; com 12 ou menos, todos os jogos. */
export function shareSelection(games: WrappedGame[], total: number) {
  const cells = total > SHARE_HIGHLIGHTS + 1 ? SHARE_HIGHLIGHTS : total
  return { shown: games.slice(0, cells), more: total - cells }
}

/** Menos jogos, capas maiores: 1, 2 ou 3 e 4 colunas. */
export function shareColumns(cells: number) {
  if (cells <= 2) return Math.max(1, cells)
  if (cells <= 4) return 2
  if (cells <= 9) return 3
  return 4
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = url
    setTimeout(() => resolve(null), IMAGE_TIMEOUT_MS)
  })
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r)
    return
  }
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

interface ShareInput {
  year: number
  total: number
  games: WrappedGame[]
  handle: string
  showHandle: boolean
  tint: CoverTint
}

export async function renderShareImage({
  year,
  total,
  games,
  handle,
  showHandle,
  tint,
}: ShareInput): Promise<Blob> {
  const { shown, more } = shareSelection(games, total)
  await Promise.all([
    document.fonts.load('800 160px "JetBrains Mono"'),
    document.fonts.load('600 40px "Inter"'),
  ])
  const images = await Promise.all(
    shown.map(game =>
      game.coverUrl
        ? loadImage(hiResCover(game.coverUrl))
        : Promise.resolve(null)
    )
  )

  const canvas = document.createElement('canvas')
  canvas.width = SHARE_WIDTH
  canvas.height = SHARE_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas indisponível')

  const [vivid, average] = tint ?? FALLBACK_TINT
  ctx.fillStyle = '#0F1117'
  ctx.fillRect(0, 0, SHARE_WIDTH, SHARE_HEIGHT)
  const glow = ctx.createRadialGradient(
    SHARE_WIDTH * 0.2,
    0,
    0,
    SHARE_WIDTH * 0.2,
    0,
    1500
  )
  glow.addColorStop(0, average)
  glow.addColorStop(1, 'rgba(15,17,23,0)')
  ctx.globalAlpha = 0.75
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, SHARE_WIDTH, SHARE_HEIGHT)
  ctx.globalAlpha = 1

  const pad = 84
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#E4D3FA'
  ctx.font = '600 46px Inter, sans-serif'
  ctx.fillText(`Meu ${year} em jogos`, pad, 200)

  ctx.fillStyle = '#B88AF2'
  ctx.font = '800 300px "JetBrains Mono", monospace'
  ctx.fillText(String(total), pad - 8, 470)

  ctx.fillStyle = '#F2F2F7'
  ctx.font = '800 76px "JetBrains Mono", monospace'
  ctx.fillText(plural(total, 'jogo zerado', 'jogos zerados'), pad, 580)

  const cells = shown.length + (more > 0 ? 1 : 0)
  const cols = shareColumns(cells)
  const gap = 24
  const cellW = Math.min(
    (SHARE_WIDTH - pad * 2 - gap * (cols - 1)) / cols,
    cols === 1 ? 560 : 480
  )
  const cellH = cellW * (4 / 3)
  const rows = Math.ceil(cells / cols)
  const gridW = cols * cellW + gap * (cols - 1)
  const gridH = rows * cellH + gap * (rows - 1)
  const x0 = (SHARE_WIDTH - gridW) / 2
  const areaTop = 660
  const areaH = SHARE_HEIGHT - 220 - areaTop
  const top = areaTop + Math.max(0, (areaH - gridH) / 2)
  for (let i = 0; i < cells; i++) {
    const x = x0 + (i % cols) * (cellW + gap)
    const y = top + Math.floor(i / cols) * (cellH + gap)
    ctx.save()
    roundRect(ctx, x, y, cellW, cellH, 18)
    ctx.clip()
    const image = images[i]
    if (i < shown.length && image) {
      const ratio = cellW / cellH
      const sw = Math.min(image.width, image.height * ratio)
      const sh = sw / ratio
      ctx.drawImage(
        image,
        (image.width - sw) / 2,
        (image.height - sh) / 2,
        sw,
        sh,
        x,
        y,
        cellW,
        cellH
      )
    } else {
      ctx.fillStyle = '#25262F'
      ctx.fillRect(x, y, cellW, cellH)
      ctx.fillStyle = i < shown.length ? '#B88AF2' : '#CDB0F7'
      ctx.textAlign = 'center'
      ctx.font = '800 64px "JetBrains Mono", monospace'
      const label =
        i < shown.length ? shown[i].name.slice(0, 1).toUpperCase() : `+${more}`
      ctx.fillText(label, x + cellW / 2, y + cellH / 2 + 22)
      ctx.textAlign = 'left'
    }
    ctx.restore()
  }

  ctx.fillStyle = vivid
  ctx.globalAlpha = 0.9
  ctx.fillRect(pad, SHARE_HEIGHT - 150, 8, 56)
  ctx.globalAlpha = 1
  ctx.fillStyle = '#F2F2F7'
  ctx.font = '800 40px "JetBrains Mono", monospace'
  ctx.fillText('EuZerei', pad + 28, SHARE_HEIGHT - 106)
  if (showHandle) {
    ctx.textAlign = 'right'
    ctx.fillStyle = '#B4B6C4'
    ctx.font = '600 38px Inter, sans-serif'
    ctx.fillText(handle, SHARE_WIDTH - pad, SHARE_HEIGHT - 106)
    ctx.textAlign = 'left'
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      blob =>
        blob ? resolve(blob) : reject(new Error('falha ao gerar a imagem')),
      'image/png'
    )
  )
}

export function shareFileName(year: number) {
  return `euzerei-retrospectiva-${year}.png`
}
