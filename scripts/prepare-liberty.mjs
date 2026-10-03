import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { MeshoptSimplifier } from 'meshoptimizer'
const input = process.argv[2] || '.local-checks/liberty-complete.glb'
const b = await fs.readFile(input)
if (
  createHash('md5').update(b).digest('hex') !==
  '10635d07bf02d176bae177db634c3371'
)
  throw Error('Source checksum mismatch')
const length = b.readUInt32LE(12),
  doc = JSON.parse(b.subarray(20, 20 + length)),
  offset = 28 + length
function accessor(i) {
  const a = doc.accessors[i],
    v = doc.bufferViews[a.bufferView],
    start = offset + (v.byteOffset || 0) + (a.byteOffset || 0),
    count = a.count * (a.type === 'VEC3' ? 3 : 1)
  if (v.byteStride && v.byteStride !== (a.type === 'VEC3' ? 12 : 4))
    throw Error('Unexpected stride')
  return a.componentType === 5126
    ? new Float32Array(b.buffer, b.byteOffset + start, count)
    : new Uint32Array(b.buffer, b.byteOffset + start, count)
}
const positions = [],
  normals = [],
  indices = []
for (const mesh of doc.meshes)
  for (const p of mesh.primitives) {
    const base = positions.length / 3
    for (const x of accessor(p.attributes.POSITION)) positions.push(x)
    for (const x of accessor(p.attributes.NORMAL)) normals.push(x)
    for (const x of accessor(p.indices)) indices.push(x + base)
  }
const pos = new Float32Array(positions),
  idx = new Uint32Array(indices)
await MeshoptSimplifier.ready
const remap = MeshoptSimplifier.generatePositionRemap(pos, 3)
for (let i = 0; i < idx.length; i++) idx[i] = remap[idx[i]]
const [simplified, error] = MeshoptSimplifier.simplify(
  idx,
  pos,
  3,
  600000,
  0.001,
  [],
)
const bounds = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
for (let i = 0; i < pos.length; i += 3)
  for (let j = 0; j < 3; j++) {
    bounds[j] = Math.min(bounds[j], pos[i + j])
    bounds[j + 3] = Math.max(bounds[j + 3], pos[i + j])
  }
const scale = 16 / (bounds[4] - bounds[1]),
  cx = (bounds[0] + bounds[3]) / 2,
  cz = (bounds[2] + bounds[5]) / 2
const packed = new Int16Array(simplified.length * 6)
for (let i = 0; i < simplified.length; i++) {
  const k = simplified[i] * 3,
    p = [
      1 + (pos[k] - cx) * scale,
      -3.8 + (bounds[4] - pos[k + 1]) * scale,
      -(pos[k + 2] - cz) * scale,
    ]
  for (let j = 0; j < 3; j++) {
    packed[i * 6 + j] = Math.round((p[j] / 20) * 32767)
    packed[i * 6 + 3 + j] = Math.round(
      normals[k + j] * 32767 * (j === 0 ? 1 : -1),
    )
  }
}
await fs.writeFile(
  'src/assets/models/liberty-scan.bin.gz',
  gzipSync(new Uint8Array(packed.buffer), { level: 9 }),
)
console.log(
  JSON.stringify({
    sourceTriangles: idx.length / 3,
    triangles: simplified.length / 3,
    error,
    bytes: packed.byteLength,
    bounds,
  }),
)
