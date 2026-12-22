import { drawCover, loadImage, roundRect, toPng } from '../canvas'
import type { ProfileCardModel } from './model'

const WIDTH = 1080
const HEIGHT = 1920
/** Faixas que a interface do Story cobre. */
const SAFE_TOP = 250
const SAFE_BOTTOM = 340
const PAD = 96
const GAP = 24

const MONO = '"JetBrains Mono", monospace'
const SANS = 'system-ui, sans-serif'
const PURPLE = '#7A38CA'
const PURPLE_LINK = '#B88AF2'
const SURFACE = '#25262F'
const MUTED = '#B4B6C4'
const GOLD = '#E8B84B'
/** O símbolo de `public/favicon.svg`, numa caixa de 216 a partir de (20, 40). */
const LOGO =
  'M20 40L236 40L236 80L140 176L236 176L236 216L20 216Z M60 176L84 176L180 80L60 80Z M60 112L108 112L108 144L60 144Z'

type Context = CanvasRenderingContext2D

/** Maior corpo, de `max` a `min`, em que todos os textos cabem na largura. */
function fitSize(
  ctx: Context,
  texts: string[],
  max: number,
  min: number,
  width: number
) {
  let size = max
  for (; size > min; size -= 2) {
    ctx.font = `800 ${size}px ${MONO}`
    if (texts.every(text => ctx.measureText(text).width <= width)) break
  }
  ctx.font = `800 ${size}px ${MONO}`
}

function ellipsis(ctx: Context, text: string, width: number) {
  let out = text
  while (ctx.measureText(out).width > width && out.length > 2)
    out = `${out.slice(0, -2)}…`
  return out
}

function avatarRing(
  ctx: Context,
  image: HTMLImageElement | null,
  initial: string,
  cx: number,
  cy: number,
  size: number
) {
  const circle = () => {
    ctx.beginPath()
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2)
  }
  ctx.save()
  circle()
  ctx.fillStyle = SURFACE
  ctx.fill()
  ctx.clip()
  if (image) {
    drawCover(ctx, image, cx - size / 2, cy - size / 2, size, size)
  } else {
    ctx.fillStyle = PURPLE_LINK
    ctx.textAlign = 'center'
    ctx.font = `800 ${size * 0.48}px ${MONO}`
    ctx.fillText(initial, cx, cy + size * 0.17)
  }
  ctx.restore()
  circle()
  ctx.strokeStyle = PURPLE
  ctx.lineWidth = 10
  ctx.stroke()
}

function coverBox(
  ctx: Context,
  image: HTMLImageElement | null,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save()
  roundRect(ctx, x, y, w, h, 20)
  ctx.clip()
  if (image) {
    drawCover(ctx, image, x, y, w, h)
  } else {
    ctx.fillStyle = SURFACE
    ctx.fillRect(x, y, w, h)
    ctx.fillStyle = PURPLE_LINK
    ctx.textAlign = 'center'
    ctx.font = `800 ${Math.round(w / 3)}px ${MONO}`
    ctx.fillText(name.charAt(0).toUpperCase(), x + w / 2, y + h / 2 + w / 9)
  }
  ctx.restore()
  roundRect(ctx, x, y, w, h, 20)
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 3
  ctx.stroke()
}

/** Destaque em cima e o resto embaixo; um ou dois favoritos ficam maiores. */
function coverLayout(count: number, stacked: boolean) {
  const row = (sizes: number, w: number, h: number, y: number) => {
    const left = (WIDTH - (sizes * w + (sizes - 1) * GAP)) / 2
    return Array.from({ length: sizes }, (_, i) => ({
      x: left + i * (w + GAP),
      y,
      w,
      h,
    }))
  }
  if (count === 0) return []
  if (count === 1) {
    const h = stacked ? 690 : 750
    return row(1, (h * 3) / 4, h, 0)
  }
  if (count === 2) return row(2, 375, 500, 0)
  const main = stacked ? 320 : 375
  const mainHeight = (main * 4) / 3
  return [
    ...row(1, main, mainHeight, 0),
    ...row(count - 1, 188, 250, mainHeight + GAP),
  ]
}

export async function renderProfileCard(
  model: ProfileCardModel
): Promise<Blob> {
  const urls = [model.avatarUrl, ...model.covers.map(cover => cover.url)]
  const [[avatar, ...covers]] = await Promise.all([
    Promise.all(urls.map(url => (url ? loadImage(url) : null))),
    document.fonts.load(`800 100px ${MONO}`),
  ])

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas indisponível')

  ctx.fillStyle = '#0F1117'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  const glow = ctx.createRadialGradient(WIDTH, 0, 0, WIDTH, 0, 1500)
  glow.addColorStop(0, 'rgba(122,56,202,0.62)')
  glow.addColorStop(1, 'rgba(15,17,23,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const handle = model.handle ?? 'Minha biblioteca'
  const alone = model.covers.length === 0
  ctx.font = `800 52px ${MONO}`
  // O @ é o único jeito de achar o perfil: se não cabe ao lado, ganha a linha toda.
  const stacked =
    !alone && ctx.measureText(handle).width > WIDTH - PAD * 2 - 200 - 40
  const centered = alone || stacked
  const avatarSize = alone ? 320 : stacked ? 170 : 200
  const headHeight = avatarSize + (alone ? 160 : stacked ? 90 : 0)
  const statsHeight = alone ? 190 : 130
  const boxes = coverLayout(model.covers.length, stacked)
  const coversHeight = Math.max(0, ...boxes.map(box => box.y + box.h))
  const total =
    headHeight + 70 + statsHeight + (alone ? 0 : 60 + coversHeight) + 110
  let y = SAFE_TOP + Math.max(0, (HEIGHT - SAFE_TOP - SAFE_BOTTOM - total) / 2)

  ctx.textBaseline = 'alphabetic'
  if (centered) {
    avatarRing(
      ctx,
      avatar,
      model.initial,
      WIDTH / 2,
      y + avatarSize / 2,
      avatarSize
    )
    ctx.textAlign = 'center'
    ctx.fillStyle = '#FFFFFF'
    const width = WIDTH - PAD * 2
    fitSize(ctx, [handle], alone ? 80 : 72, 34, width)
    ctx.fillText(
      ellipsis(ctx, handle, width),
      WIDTH / 2,
      y + avatarSize + (alone ? 110 : 80)
    )
  } else {
    avatarRing(
      ctx,
      avatar,
      model.initial,
      PAD + avatarSize / 2,
      y + avatarSize / 2,
      avatarSize
    )
    const x = PAD + avatarSize + 40
    ctx.textAlign = 'left'
    ctx.fillStyle = '#FFFFFF'
    fitSize(ctx, [handle], 72, 52, WIDTH - PAD - x)
    ctx.fillText(handle, x, y + avatarSize / 2 + 6)
    ctx.fillStyle = MUTED
    ctx.font = `600 36px ${SANS}`
    ctx.fillText('Biblioteca de jogos', x, y + avatarSize / 2 + 66)
  }
  y += headHeight + 70

  ctx.textAlign = 'center'
  if (model.stats.length === 0) {
    ctx.fillStyle = '#FFFFFF'
    ctx.font = `800 52px ${MONO}`
    ctx.fillText('Começando a biblioteca', WIDTH / 2, y + 90)
  } else {
    const column = (WIDTH - PAD * 2) / model.stats.length
    const values = model.stats.map(stat => stat.value)
    fitSize(ctx, values, alone ? 120 : 88, 36, column - 32)
    const valueFont = ctx.font
    model.stats.forEach((stat, i) => {
      const cx = PAD + column * i + column / 2
      ctx.font = valueFont
      ctx.fillStyle = stat.gold ? GOLD : '#FFFFFF'
      ctx.fillText(stat.value, cx, y + (alone ? 110 : 80))
      ctx.fillStyle = MUTED
      ctx.font = `600 ${alone ? 36 : 30}px ${SANS}`
      ctx.fillText(stat.label, cx, y + (alone ? 175 : 128))
      if (i > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.14)'
        ctx.fillRect(PAD + column * i, y + 14, 3, statsHeight - 20)
      }
    })
  }
  y += statsHeight

  if (!alone) {
    y += 60
    boxes.forEach((box, i) => {
      const { name } = model.covers[i]
      coverBox(ctx, covers[i], name, box.x, y + box.y, box.w, box.h)
    })
    y += coversHeight
  }

  y += 100
  ctx.font = `800 44px ${MONO}`
  const brandWidth = ctx.measureText('EuZerei').width + 62
  const left = (WIDTH - brandWidth) / 2
  ctx.save()
  ctx.translate(left, y - 34)
  ctx.scale(44 / 216, 44 / 216)
  ctx.translate(-20, -40)
  ctx.fillStyle = PURPLE
  ctx.fill(new Path2D(LOGO))
  ctx.restore()
  ctx.textAlign = 'left'
  ctx.fillStyle = PURPLE_LINK
  ctx.fillText('EuZerei', left + 62, y)

  return toPng(canvas)
}
