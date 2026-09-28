type Point = { x: number; y: number; z: number; size: number; phase: number }
type Projected = { x: number; y: number; scale: number }

type SceneOptions = {
  width: number
  height: number
  time: number
  pointerX: number
  pointerY: number
  progress: number
  opacity: number
  quality: number
}

/** Cached star geometry, perspective projection and a bounded constellation graph. */
export function createConstellationScene(glow: HTMLCanvasElement) {
  let seed = 7819
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const stars: Point[] = Array.from({ length: 540 }, () => ({
    x: (random() - 0.5) * 7,
    y: (random() - 0.5) * 5.5,
    z: (random() - 0.5) * 4,
    size: 0.35 + random() * 0.7,
    phase: random() * Math.PI * 2,
  }))
  const nodes: Point[] = []
  const edges: { a: number; b: number; group: number }[] = []
  const centers = [
    [-1.55, -0.85, 0.2],
    [0.15, -1, 1.1],
    [1.45, -0.65, -0.25],
    [-1.3, 0.8, -0.5],
    [0.15, 0.45, 0.7],
    [1.4, 0.85, 0.25],
  ]
  const shape = [
    [-0.5, -0.15],
    [-0.17, -0.5],
    [0.18, -0.32],
    [0.52, -0.1],
    [0.3, 0.22],
    [0, 0.05],
    [-0.25, 0.4],
    [0.18, 0.58],
    [0.6, 0.48],
  ]
  const links = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 1],
    [5, 6],
    [6, 7],
    [7, 8],
  ]
  centers.forEach(([cx, cy, cz], group) => {
    const angle = group * 1.05
    const offset = nodes.length
    shape.forEach(([x, y], index) => {
      nodes.push({
        x: cx + (x * Math.cos(angle) - y * Math.sin(angle)) * 0.8,
        y: cy + (x * Math.sin(angle) + y * Math.cos(angle)) * 0.8,
        z: cz + (random() - 0.5) * 0.65,
        size: index === 5 ? 2.4 : 0.9 + random() * 0.7,
        phase: random() * Math.PI * 2,
      })
    })
    links.forEach(([a, b]) =>
      edges.push({ a: a + offset, b: b + offset, group }),
    )
  })
  const projectedStars = stars.map(() => ({ x: 0, y: 0, scale: 0 }))
  const projectedNodes = nodes.map(() => ({ x: 0, y: 0, scale: 0 }))

  return (context: CanvasRenderingContext2D, options: SceneOptions) => {
    const {
      width,
      height,
      time,
      pointerX,
      pointerY,
      progress,
      opacity,
      quality,
    } = options
    const focal = Math.min(width, height) * 0.74
    const aspect = Math.max(0.8, Math.min(1.8, width / height))
    const yaw = Math.sin(time * 0.035) * 0.16 + pointerX * 0.16 + progress * 0.2
    const pitch = Math.cos(time * 0.025) * 0.06 + pointerY * 0.12
    const cosYaw = Math.cos(yaw),
      sinYaw = Math.sin(yaw)
    const cosPitch = Math.cos(pitch),
      sinPitch = Math.sin(pitch)
    const project = (point: Point, output: Projected) => {
      const x = point.x * cosYaw + point.z * sinYaw
      const z = -point.x * sinYaw + point.z * cosYaw
      const y = point.y * cosPitch - z * sinPitch
      const depth = z * cosPitch + point.y * sinPitch + 4.8 - progress * 0.32
      output.scale = 2.6 / Math.max(1.5, depth)
      output.x =
        width * 0.5 +
        x * focal * aspect * output.scale -
        pointerX * 28 * output.scale
      output.y =
        height * 0.48 + y * focal * output.scale - pointerY * 28 * output.scale
    }
    context.save()
    context.globalCompositeOperation = 'source-over'
    context.globalAlpha = opacity
    context.fillStyle = '#020305'
    context.fillRect(0, 0, width, height)
    context.globalCompositeOperation = 'lighter'
    // Broad atmospheric depth from the same small glow sprite, without blur filters.
    context.globalAlpha = opacity * 0.045
    const fogSize = Math.max(width, height) * 1.25
    context.drawImage(
      glow,
      width * 0.7 - fogSize / 2,
      height * 0.4 - fogSize / 2,
      fogSize,
      fogSize,
    )
    const count = Math.round((width < 700 ? 260 : stars.length) * quality)
    for (let index = 0; index < count; index++)
      project(stars[index], projectedStars[index])
    // Four depth batches keep dust drawing costs independent of star count.
    for (let layer = 0; layer < 4; layer++) {
      context.globalAlpha = opacity * (0.2 + layer * 0.16)
      context.fillStyle = layer === 3 ? '#dce8ec' : '#8e9fac'
      context.beginPath()
      for (let index = layer; index < count; index += 4) {
        const point = projectedStars[index]
        const radius = Math.max(0.5, stars[index].size * point.scale)
        if (point.x < 0 || point.x > width || point.y < 0 || point.y > height)
          continue
        context.moveTo(point.x + radius, point.y)
        context.arc(point.x, point.y, radius, 0, Math.PI * 2)
      }
      context.fill()
    }
    nodes.forEach((node, index) => project(node, projectedNodes[index]))
    for (let group = 0; group < centers.length; group++) {
      context.globalAlpha =
        opacity * (0.23 + Math.sin(time * 0.3 + group) * 0.025)
      context.strokeStyle = group === 4 ? '#cbbba0' : '#a6c0ce'
      context.lineWidth = 0.7
      context.beginPath()
      for (const edge of edges) {
        if (edge.group !== group) continue
        const a = projectedNodes[edge.a],
          b = projectedNodes[edge.b]
        context.moveTo(a.x, a.y)
        context.lineTo(b.x, b.y)
      }
      context.stroke()
    }
    for (let index = 0; index < nodes.length; index++) {
      const point = projectedNodes[index]
      const node = nodes[index]
      if (
        point.x < -30 ||
        point.x > width + 30 ||
        point.y < -30 ||
        point.y > height + 30
      )
        continue
      const shimmer = 0.75 + Math.sin(time * 0.65 + node.phase) * 0.15
      const radius = Math.max(0.6, node.size * point.scale)
      const size = radius * 19
      context.globalAlpha = opacity * shimmer * 0.62
      context.drawImage(
        glow,
        point.x - size / 2,
        point.y - size / 2,
        size,
        size,
      )
      context.globalAlpha = opacity * shimmer
      context.fillStyle = index % 9 === 5 ? '#fff3d9' : '#dbe7ef'
      context.beginPath()
      context.arc(point.x, point.y, radius, 0, Math.PI * 2)
      context.fill()
      if (index % 9 === 5) {
        context.globalAlpha = opacity * 0.3
        context.strokeStyle = '#dbe7ef'
        context.lineWidth = 0.6
        context.beginPath()
        context.moveTo(point.x - radius * 5, point.y)
        context.lineTo(point.x + radius * 5, point.y)
        context.moveTo(point.x, point.y - radius * 5)
        context.lineTo(point.x, point.y + radius * 5)
        context.stroke()
      }
    }
    context.restore()
  }
}
