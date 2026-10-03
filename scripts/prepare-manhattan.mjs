import fs from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import earcut from 'earcut'
const records = JSON.parse(
  await fs.readFile(
    process.argv[2] || '.local-checks/lower-manhattan.json',
    'utf8',
  ),
)
const output = [],
  buildings = []
const project = ([lon, lat]) => [
  (lon + 74.011) * 84300 * 0.05,
  -31 - (lat - 40.699) * 111320 * 0.05,
]
// Small corner fillets (at most 36 cm at source scale), preserving street layout.
// These are presentation bevels, not additional survey measurements.
const softenCorners = (ring) =>
  ring.flatMap((p, i) => {
    const previous = ring[(i + ring.length - 1) % ring.length]
    const next = ring[(i + 1) % ring.length]
    const before = Math.hypot(previous[0] - p[0], previous[1] - p[1])
    const after = Math.hypot(next[0] - p[0], next[1] - p[1])
    const radius = Math.min(0.018, before * 0.12, after * 0.12)
    if (radius < 0.0001) return [p]
    const a = p.map((v, j) => v + ((previous[j] - v) * radius) / before)
    const b = p.map((v, j) => v + ((next[j] - v) * radius) / after)
    return [0, 1 / 3, 2 / 3, 1].map((t) =>
      p.map(
        (v, j) => (1 - t) ** 2 * a[j] + 2 * (1 - t) * t * v + t ** 2 * b[j],
      ),
    )
  })
const triangle = (a, b, c, m) => {
  const u = b.map((v, i) => v - a[i]),
    v = c.map((v, i) => v - a[i]),
    n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ],
    l = Math.hypot(...n) || 1
  for (const p of [a, b, c]) output.push(...p, ...n.map((x) => x / l), m)
}
const roofBox = (x, y, z, w, h, d, material) => {
  const p = [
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
  ]) {
    triangle(p[a], p[b], p[c], material)
    triangle(p[a], p[c], p[d], material)
  }
}
const inside = ([x, z], ring) => {
  let found = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j]
    if (
      a[1] > z !== b[1] > z &&
      x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]
    )
      found = !found
  }
  return found
}
for (const record of records) {
  const polygons =
    record.the_geom.type === 'MultiPolygon'
      ? record.the_geom.coordinates
      : [record.the_geom.coordinates]
  for (const polygon of polygons) {
    const rings = polygon
      .map((r) => r.slice(0, -1).map(project))
      .filter((r) => r.length >= 3)
      .map(softenCorners)
    if (!rings.length) continue
    const center = rings[0].reduce(
      (a, p) => [a[0] + p[0] / rings[0].length, a[1] + p[1] / rings[0].length],
      [0, 0],
    )
    buildings.push({
      bin: record.bin,
      rings,
      center,
      height: Number(record.height_roof) * 0.3048 * 0.05,
      year: Number(record.construction_year),
    })
  }
}
// Map six projects onto six actual, prominent building footprints, in left-to-right order.
const chosen = buildings
  .filter((b) => b.height > 4 && b.center[1] > -97)
  .sort((a, b) => b.height - a.height)
  .slice(0, 6)
  .sort((a, b) => a.center[0] - b.center[0])
for (let index = 0; index < buildings.length; index++) {
  const b = buildings[index],
    selected = chosen.indexOf(b),
    material = selected < 0 ? 10 + index : 4 + selected,
    base = -4.0,
    roof = base + b.height
  const flattened = [],
    holes = []
  for (let j = 0; j < b.rings.length; j++) {
    if (j) holes.push(flattened.length / 2)
    for (const p of b.rings[j]) flattened.push(...p)
  }
  const faces = earcut(flattened, holes, 2),
    point = (i) => [flattened[i * 2], roof, flattened[i * 2 + 1]]
  for (let i = 0; i < faces.length; i += 3) {
    const a = point(faces[i]),
      c = point(faces[i + 1]),
      d = point(faces[i + 2])
    triangle(a, c, d, material)
  }
  for (const ring of b.rings)
    for (let j = 0; j < ring.length; j++) {
      const a = ring[j],
        c = ring[(j + 1) % ring.length]
      triangle(
        [a[0], base, a[1]],
        [c[0], base, c[1]],
        [a[0], roof, a[1]],
        material,
      )
      triangle(
        [a[0], roof, a[1]],
        [c[0], base, c[1]],
        [c[0], roof, c[1]],
        material,
      )
    }
  // Illustrative rooftop equipment stays inside the actual footprint and clear of courtyards.
  const [rx, rz] = b.center
  if (
    inside(b.center, b.rings[0]) &&
    !b.rings.slice(1).some((r) => inside(b.center, r))
  ) {
    let clearance = Infinity
    for (const ring of b.rings)
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          c = ring[(i + 1) % ring.length],
          dx = c[0] - a[0],
          dz = c[1] - a[1]
        const t = Math.max(
          0,
          Math.min(
            1,
            ((rx - a[0]) * dx + (rz - a[1]) * dz) / (dx * dx + dz * dz || 1),
          ),
        )
        clearance = Math.min(
          clearance,
          Math.hypot(rx - a[0] - t * dx, rz - a[1] - t * dz),
        )
      }
    const r = Math.min(clearance * 0.55, 1.2)
    if (r > 0.1 && b.height > 1) {
      const equipment = -2
      roofBox(rx, roof, rz, r, 0.12 + b.height * 0.012, r * 0.7, equipment)
      roofBox(
        rx + r * 0.65,
        roof,
        rz + r * 0.45,
        r * 0.25,
        0.1,
        r * 0.25,
        equipment,
      )
      if (b.height > 6)
        roofBox(
          rx,
          roof + 0.12 + b.height * 0.012,
          rz,
          0.035,
          Math.min(b.height * 0.08, 0.8),
          0.035,
          equipment,
        )
    }
  }
}
const boundary = buildings
  .flatMap((b) => b.rings[0])
  .sort((a, b) => a[0] - b[0] || a[1] - b[1])
const cross = (a, b, c) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
const half = (points) => {
  const h = []
  for (const p of points) {
    while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], p) <= 0)
      h.pop()
    h.push(p)
  }
  return h.slice(0, -1)
}
const hull = [...half(boundary), ...half([...boundary].reverse())]
const cx = hull.reduce((v, p) => v + p[0], 0) / hull.length,
  cz = hull.reduce((v, p) => v + p[1], 0) / hull.length
for (let i = 0; i < hull.length; i++) {
  const a = hull[i],
    b = hull[(i + 1) % hull.length]
  triangle([cx, -4.05, cz], [a[0], -4.05, a[1]], [b[0], -4.05, b[1]], 0)
  triangle([a[0], -4.5, a[1]], [b[0], -4.5, b[1]], [a[0], -4.05, a[1]], 0)
  triangle([a[0], -4.05, a[1]], [b[0], -4.5, b[1]], [b[0], -4.05, b[1]], 0)
}

const bytes = new Float32Array(output)
await fs.writeFile(
  'src/assets/models/lower-manhattan.f32.gz',
  gzipSync(new Uint8Array(bytes.buffer), { level: 9 }),
)
await fs.writeFile(
  'src/assets/models/manhattan-manifest.json',
  JSON.stringify(
    {
      source:
        'https://data.cityofnewyork.us/City-Government/BUILDING/5zhs-2jue',
      date: new Date().toISOString().slice(0, 10),
      records: records.length,
      meshes: buildings.length,
      triangles: output.length / 21,
      projects: chosen.map((b) => ({
        bin: b.bin,
        center: b.center,
        height: b.height,
      })),
    },
    null,
    2,
  ),
)
console.log({
  buildings: buildings.length,
  triangles: output.length / 21,
  bytes: bytes.byteLength,
})
