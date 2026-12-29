import { BG, PURPLE, PURPLE_LINK, SURFACE } from '../brand'
import {
  MONO,
  drawBrand,
  drawCover,
  loadImage,
  roundRect,
  toPng,
} from '../canvas'
import {
  type Box,
  type ListCardModel,
  STORY,
  storyLayout,
  wrapTitle,
} from './model'

const { width: WIDTH, height: HEIGHT } = STORY
const PAD = 72

type Context = CanvasRenderingContext2D

function fill(ctx: Context, style: string | CanvasGradient) {
  ctx.fillStyle = style
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
}

function gradient(
  line: CanvasGradient,
  stops: [number, string][]
): CanvasGradient {
  for (const [offset, color] of stops) line.addColorStop(offset, color)
  return line
}

/** Capas da própria lista, inclinadas e apagadas atrás de um véu escuro. */
function coverWall(ctx: Context, images: HTMLImageElement[]) {
  const w = 220
  const h = 293
  const gap = 26
  ctx.save()
  ctx.translate(WIDTH / 2, HEIGHT / 2)
  ctx.rotate((-12 * Math.PI) / 180)
  ctx.globalAlpha = 0.5
  for (let i = 0; i < 80; i++) {
    const x = (i % 8) * (w + gap) - 980
    const y = Math.floor(i / 8) * (h + gap) - 1500
    const image = images[(i * 3 + Math.floor(i / 8)) % images.length]
    drawCover(ctx, image, x, y, w, h)
  }
  ctx.restore()

  ctx.save()
  ctx.translate(WIDTH / 2, HEIGHT * 0.52)
  ctx.scale(1, 900 / 760)
  const veil = gradient(ctx.createRadialGradient(0, 0, 0, 0, 0, 1100), [
    [0, 'rgba(15,17,23,0.93)'],
    [0.4, 'rgba(15,17,23,0.9)'],
    [1, 'rgba(15,17,23,0.62)'],
  ])
  ctx.fillStyle = veil
  ctx.fillRect(-WIDTH, -HEIGHT, WIDTH * 2, HEIGHT * 2)
  ctx.restore()
  fill(
    ctx,
    gradient(ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.6), [
      [0, 'rgba(122,56,202,0.35)'],
      [1, 'rgba(122,56,202,0)'],
    ])
  )
}

/**
 * Com um ou dois jogos a parede repetiria a mesma capa: usa a primeira desfocada.
 * Reduzir e ampliar desfoca em todo navegador (`ctx.filter` falta no Safari).
 */
function blurredCover(ctx: Context, image: HTMLImageElement) {
  let source: CanvasImageSource = image
  for (const [w, h] of [
    [18, 32],
    [72, 128],
    [270, 480],
  ]) {
    const step = document.createElement('canvas')
    step.width = w
    step.height = h
    const small = step.getContext('2d')
    if (!small) return
    if (source === image) drawCover(small, image, 0, 0, w, h)
    else small.drawImage(source, 0, 0, w, h)
    source = step
  }
  ctx.drawImage(source, 0, 0, WIDTH, HEIGHT)
  fill(
    ctx,
    gradient(ctx.createLinearGradient(0, 0, 0, HEIGHT), [
      [0, 'rgba(15,17,23,0.55)'],
      [0.55, 'rgba(15,17,23,0.82)'],
      [1, 'rgba(15,17,23,0.94)'],
    ])
  )
}

function background(
  ctx: Context,
  total: number,
  covers: (HTMLImageElement | null)[]
) {
  fill(ctx, BG)
  const images = covers.filter((c): c is HTMLImageElement => c !== null)
  if (total >= 3 && images.length >= 3) return coverWall(ctx, images)
  if (images[0]) blurredCover(ctx, images[0])
  fill(
    ctx,
    gradient(ctx.createRadialGradient(WIDTH, 0, 0, WIDTH, 0, 1500), [
      [0, 'rgba(122,56,202,0.55)'],
      [1, 'rgba(122,56,202,0)'],
    ])
  )
}

function frame(ctx: Context, { x, y, w, h }: Box, paint: () => void) {
  ctx.save()
  roundRect(ctx, x, y, w, h, 20)
  ctx.clip()
  paint()
  ctx.restore()
  roundRect(ctx, x, y, w, h, 20)
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'
  ctx.lineWidth = 3
  ctx.stroke()
}

function surface(ctx: Context, { x, y, w, h }: Box) {
  ctx.fillStyle = SURFACE
  ctx.fillRect(x, y, w, h)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
}

function badge(ctx: Context, position: number, { x, y, w, h }: Box) {
  const top = position <= 3
  ctx.beginPath()
  ctx.arc(x + w / 2, y + h, 38, 0, Math.PI * 2)
  ctx.fillStyle = top ? PURPLE : '#1A1C26'
  ctx.fill()
  ctx.strokeStyle = top ? '#9D52E8' : SURFACE
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `800 40px ${MONO}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(position), x + w / 2, y + h + 3)
}

export async function renderListCard(model: ListCardModel): Promise<Blob> {
  const [covers] = await Promise.all([
    Promise.all(model.games.map(g => (g.url ? loadImage(g.url) : null))),
    document.fonts.load(`800 100px ${MONO}`),
  ])

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas indisponível')
  background(ctx, model.total, covers)

  const width = WIDTH - PAD * 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `800 80px ${MONO}`
  const size = ctx.measureText(model.title).width <= width ? 80 : 60
  ctx.font = `800 ${size}px ${MONO}`
  const lines = wrapTitle(model.title, width, t => ctx.measureText(t).width)
  lines.forEach((line, i) => {
    ctx.fillText(line, WIDTH / 2, 345 + i * size * 1.15)
  })
  ctx.font = '600 40px system-ui, sans-serif'
  ctx.fillStyle = PURPLE_LINK
  ctx.fillText(`por @${model.author}`, WIDTH / 2, 510)

  const { boxes, brandY } = storyLayout(model.total, model.ranked)
  boxes.forEach((box, i) => {
    const game = model.games[i]
    if (!game) {
      frame(ctx, box, () => {
        surface(ctx, box)
        ctx.fillStyle = PURPLE_LINK
        ctx.font = `800 52px ${MONO}`
        const middle = box.y + box.h / 2
        ctx.fillText(
          `+${model.total - model.games.length}`,
          box.x + box.w / 2,
          middle - 16
        )
        ctx.fillStyle = '#B4B6C4'
        ctx.font = `800 34px ${MONO}`
        ctx.fillText('jogos', box.x + box.w / 2, middle + 36)
      })
      return
    }
    frame(ctx, box, () => {
      const image = covers[i]
      if (image) return drawCover(ctx, image, box.x, box.y, box.w, box.h)
      surface(ctx, box)
      ctx.fillStyle = PURPLE_LINK
      ctx.font = `800 ${Math.round(box.w / 3)}px ${MONO}`
      ctx.fillText(
        game.name.charAt(0).toUpperCase(),
        box.x + box.w / 2,
        box.y + box.h / 2
      )
    })
  })
  // Depois das capas: o selo passa da borda de baixo.
  if (model.ranked)
    boxes.slice(0, model.games.length).forEach((box, i) => {
      badge(ctx, i + 1, box)
    })

  ctx.textBaseline = 'alphabetic'
  drawBrand(ctx, WIDTH / 2, brandY)
  return toPng(canvas)
}
