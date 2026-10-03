type V = [number, number, number]
// An original architectural interpretation of New York Harbor, not a surveyed replica.
export function harborGeometry() {
  const data: number[] = []
  const tri = (a: V, b: V, c: V, material: number) => {
    const u = b.map((v, i) => v - a[i]),
      v = c.map((n, i) => n - a[i])
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ]
    const l = Math.hypot(...n) || 1
    for (const p of [a, b, c]) data.push(...p, ...n.map((x) => x / l), material)
  }
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m = 1,
  ) => {
    const p: V[] = [
      [x - w / 2, y, z - d / 2],
      [x + w / 2, y, z - d / 2],
      [x + w / 2, y + h, z - d / 2],
      [x - w / 2, y + h, z - d / 2],
      [x - w / 2, y, z + d / 2],
      [x + w / 2, y, z + d / 2],
      [x + w / 2, y + h, z + d / 2],
      [x - w / 2, y + h, z + d / 2],
    ]
    for (const [a, b, c, d] of [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 4, 7, 3],
      [1, 2, 6, 5],
      [3, 7, 6, 2],
      [0, 1, 5, 4],
    ]) {
      tri(p[a], p[b], p[c], m)
      tri(p[a], p[c], p[d], m)
    }
  }
  const tube = (a: V, b: V, r1: number, r2: number, m = 2, sides = 24) => {
    const axis = b.map((v, i) => v - a[i]),
      len = Math.hypot(...axis),
      n = axis.map((v) => v / len)
    const ref = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]
    const u = [
        n[1] * ref[2] - n[2] * ref[1],
        n[2] * ref[0] - n[0] * ref[2],
        n[0] * ref[1] - n[1] * ref[0],
      ],
      ul = Math.hypot(...u)
    const v = [
      n[1] * u[2] - n[2] * u[1],
      n[2] * u[0] - n[0] * u[2],
      n[0] * u[1] - n[1] * u[0],
    ]
    const point = (p: V, r: number, t: number): V =>
      p.map(
        (q, i) => q + (r * (u[i] * Math.cos(t) + v[i] * Math.sin(t))) / ul,
      ) as V
    for (let i = 0; i < sides; i++) {
      const t = (i * Math.PI * 2) / sides,
        s = ((i + 1) * Math.PI * 2) / sides
      tri(point(a, r1, t), point(b, r2, t), point(a, r1, s), m)
      tri(point(a, r1, s), point(b, r2, t), point(b, r2, s), m)
      tri(b, point(b, r2, s), point(b, r2, t), m)
    }
  }
  // Lower Manhattan is loaded from the municipal building dataset.
  // Liberty's island and stone pedestal.
  tube([1, -4.55, 0], [1, -3.95, 0], 7.1, 7, 0, 64)
  tube([1, -3.95, 0], [1, -3.82, 0], 6.9, 6.9, -1, 64)
  // A star-shaped masonry terrace anchors the scanned pedestal to its lawn.
  const bastion: V[] = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2
    const radius = i % 2 ? 3.15 : 4.15
    return [1 + Math.cos(angle) * radius, -3.25, Math.sin(angle) * radius]
  })
  for (let i = 0; i < bastion.length; i++) {
    const a = bastion[i],
      b = bastion[(i + 1) % bastion.length]
    const lowA: V = [a[0], -3.82, a[2]],
      lowB: V = [b[0], -3.82, b[2]]
    tri([1, -3.25, 0], a, b, 0)
    tri(lowA, a, lowB, 0)
    tri(lowB, a, b, 0)
  }
  box(1, -3.81, 5.1, 0.85, 0.025, 3.5, 0)
  box(-4.1, -3.81, 0, 3.5, 0.025, 0.85, 0)
  // Raised terrace and low perimeter wall give the pedestal a grounded setting.
  box(1, -3.82, 0, 4.4, 0.12, 4.3, 0)
  for (let step = 0; step < 4; step++)
    box(1, -3.95 + step * 0.04, 2.4 - step * 0.17, 2.6, 0.05, 0.3, 0)
  return data
}
