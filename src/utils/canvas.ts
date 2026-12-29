import { LOGO, PURPLE, PURPLE_LINK } from './brand'

const IMAGE_TIMEOUT_MS = 8000

/** Resolve `null` em qualquer falha: quem desenha põe uma letra no lugar. */
export function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = url
    setTimeout(() => resolve(null), IMAGE_TIMEOUT_MS)
  })
}

export function roundRect(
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

/** Recorta o centro da imagem para preencher a caixa, sem distorcer. */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const ratio = w / h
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
    w,
    h
  )
}

export function toPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      blob =>
        blob ? resolve(blob) : reject(new Error('falha ao gerar a imagem')),
      'image/png'
    )
  )
}

export const MONO = '"JetBrains Mono", monospace'
/** Maior corpo, de `max` a `min`, em que todos os textos cabem na largura. */
export function fitSize(
  ctx: CanvasRenderingContext2D,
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

export function ellipsis(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number
) {
  let out = text
  while (ctx.measureText(out).width > width && out.length > 2)
    out = `${out.slice(0, -2)}…`
  return out
}

/** Símbolo e nome centrados em `centerX`, com a linha de base em `y`. */
export function drawBrand(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number
) {
  ctx.font = `800 44px ${MONO}`
  const left = centerX - (ctx.measureText('EuZerei').width + 62) / 2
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
}
