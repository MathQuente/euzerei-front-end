function seeded(seed: number) {
  let value = (seed * 7919 + 13) % 2147483647
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

type Point = [number, number]

function curve(points: Point[]) {
  let d = ''
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]
    const [nx, ny] = points[i + 1]
    d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`
  }
  const [lx, ly] = points[points.length - 1]
  return `${d}L${lx.toFixed(1)} ${ly.toFixed(1)}`
}

/**
 * Perfil de um monte de neve de `width` × `height`: topo irregular e sombra na
 * base. `taper` afina as pontas; sem ele o desenho emenda ao se repetir.
 */
export function snowPath(
  width: number,
  height: number,
  seed: number,
  taper = true
) {
  const random = seeded(seed)
  const count = Math.max(8, Math.round(width / 4) + 1)
  const bumps = Math.max(2, Math.round(width / 62))
  let heights = Array<number>(count).fill(height * 0.3)

  for (let k = 0; k < bumps; k++) {
    const center = ((k + 0.1 + random() * 0.8) / bumps) * width
    const spread = ((0.3 + random() * 0.45) * width) / bumps
    const lift = (0.12 + random() * 0.65) * height
    heights = heights.map((value, i) => {
      const distance = ((i * width) / (count - 1) - center) / spread
      return value + lift * Math.exp(-(distance ** 2))
    })
  }

  for (let pass = 0; pass < 3; pass++) {
    heights = heights.map((value, i) =>
      i === 0 || i === count - 1
        ? value
        : (heights[i - 1] + 2.4 * value + heights[i + 1]) / 4.4
    )
  }
  if (!taper) {
    heights[0] = height * 0.55
    heights[count - 1] = height * 0.55
  }

  const points: Point[] = heights.map((value, i) => {
    const x = (i * width) / (count - 1)
    const edge = Math.min(x, width - x) / (height * 1.1)
    const factor = taper ? Math.sqrt(Math.min(1, edge)) : 1
    return [x, height - Math.min(value, height) * factor]
  })
  const shadePoints: Point[] = points.map(([x, y], i) => [
    x,
    height -
      Math.min(height - y, height * (0.2 + 0.12 * Math.sin(i * 0.35 + seed))),
  ])

  const [, first] = points[0]
  const [, shadeFirst] = shadePoints[0]
  const top = `M0 ${height}L0 ${first.toFixed(1)}${curve(points)}`
  return {
    body: `${top}L${width} ${height}Z`,
    shade: `M0 ${height}L0 ${shadeFirst.toFixed(1)}${curve(shadePoints)}L${width} ${height}Z`,
    line: `M0 ${first.toFixed(1)}${curve(points)}`,
  }
}
