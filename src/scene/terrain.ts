/** Deterministic terrain generation, independent of Three.js and the DOM. */
export async function buildTerrain(
  mob0: boolean,
  pause: () => Promise<void> = async () => {},
) {
  const N = mob0 ? 144 : 320
  const hash = (x: number, y: number) => {
    const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
    return h - Math.floor(h)
  }
  const vn = (x: number, y: number) => {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = x - ix,
      fy = y - iy,
      ux = fx * fx * (3 - 2 * fx),
      uy = fy * fy * (3 - 2 * fy)
    return (
      hash(ix, iy) * (1 - ux) * (1 - uy) +
      hash(ix + 1, iy) * ux * (1 - uy) +
      hash(ix, iy + 1) * (1 - ux) * uy +
      hash(ix + 1, iy + 1) * ux * uy
    )
  }
  const fbm = (x: number, y: number, o: number) => {
    let a = 0.5,
      s = 0
    for (let i = 0; i < o; i++) {
      s += a * vn(x, y)
      x = x * 2.03 + 17.1
      y = y * 2.03 + 9.3
      a *= 0.5
    }
    return s
  }
  const ridge = (x: number, y: number, o: number) => {
    let a = 0.5,
      s = 0,
      w = 1
    for (let i = 0; i < o; i++) {
      let n = 1 - Math.abs(vn(x, y) * 2 - 1)
      n *= n
      s += a * n * w
      w = Math.min(1, n * 2)
      x = x * 2.1 + 5.7
      y = y * 2.1 + 3.1
      a *= 0.5
    }
    return s
  }
  const sm = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  const SZ = 110,
    G = N + 1,
    hf = new Float32Array(G * G)
  function hAt(x: number, z: number) {
    const wx = x + (fbm(x * 0.07 + 3, z * 0.07, 3) - 0.5) * 7,
      wz = z + (fbm(x * 0.07, z * 0.07 + 7, 3) - 0.5) * 7,
      rw = Math.hypot(wx, wz)
    const cone = Math.pow(Math.max(0, 1 - rw / 24), 1.45),
      ar =
        1 +
        0.3 *
          sm(1.8, 9, rw) *
          Math.sin(Math.atan2(wz, wx) * 5 + fbm(wx * 0.1, wz * 0.1, 3) * 6) +
        0.12 * sm(2, 10, Math.hypot(x, z)) * Math.sin(Math.atan2(z, x) * 9 + 2)
    const m =
      13 * cone * ar +
      ridge(wx * 0.16, wz * 0.16, 6) * 5.5 * Math.pow(cone, 0.55) +
      1.3 * Math.pow(cone, 6)
    const r = Math.hypot(x, z),
      front = sm(12, 34, z) * (1 - sm(25, 55, Math.abs(x))),
      far = sm(15, 36, r) * (1 - 0.92 * front)
    let rg =
      ridge(x * 0.05 + 11, z * 0.05 + 4, 5) * 16 * far +
      fbm(x * 0.04, z * 0.04, 4) * 5 * far
    rg = 9.5 * (1 - Math.exp(-rg / 9.5))
    const fl = 0.35 + fbm(x * 0.1, z * 0.1, 3) * 0.9 - 2.4 * front,
      edge = sm(0.5 * SZ, 0.36 * SZ, Math.max(Math.abs(x), Math.abs(z)))
    return (fl + Math.max(m, rg)) * edge + (1 - edge) * -1.2
  }
  let pk = 0,
    pi = 0,
    pj = 0
  for (let j = 0; j < G; j++) {
    if (j % 4 === 0) await pause()
    for (let i = 0; i < G; i++) {
      const x = (i / N - 0.5) * SZ,
        z = (j / N - 0.5) * SZ,
        h = hAt(x, z)
      hf[j * G + i] = h
      if (Math.abs(x) < 14 && Math.abs(z) < 14 && h > pk) {
        pk = h
        pi = i
        pj = j
      }
    }
  }
  const sc = 24 / pk
  for (let k = 0; k < hf.length; k++) hf[k] *= sc
  const peak = [
    (pi / N - 0.5) * SZ,
    hf[pj * G + pi],
    (pj / N - 0.5) * SZ,
  ] as const
  const hs = (x: number, z: number) => {
    const u = (x / SZ + 0.5) * N,
      v = (z / SZ + 0.5) * N
    if (u < 0 || v < 0 || u >= N || v >= N) return -9
    const i = u | 0,
      j = v | 0,
      fu = u - i,
      fv = v - j,
      k = j * G + i
    return (
      hf[k] * (1 - fu) * (1 - fv) +
      hf[k + 1] * fu * (1 - fv) +
      hf[k + G] * (1 - fu) * fv +
      hf[k + G + 1] * fu * fv
    )
  }
  const sunLength = Math.hypot(-0.75, 0.3, 0.42)
  const SUN = { x: -0.75 / sunLength, y: 0.3 / sunLength, z: 0.42 / sunLength },
    sxz = Math.hypot(SUN.x, SUN.z),
    sdx = SUN.x / sxz,
    sdz = SUN.z / sxz,
    slope = SUN.y / sxz
  const pos = new Float32Array(G * G * 3),
    nor = new Float32Array(G * G * 3),
    aSh = new Float32Array(G * G),
    aAo = new Float32Array(G * G),
    cell = SZ / N
  for (let j = 0; j < G; j++) {
    if (j % 4 === 0) await pause()
    for (let i = 0; i < G; i++) {
      const k = j * G + i,
        x = (i / N - 0.5) * SZ,
        z = (j / N - 0.5) * SZ,
        y = hf[k]
      pos[k * 3] = x
      pos[k * 3 + 1] = y
      pos[k * 3 + 2] = z
      const hl = hf[j * G + Math.max(i - 1, 0)],
        hr = hf[j * G + Math.min(i + 1, N)],
        hu = hf[Math.max(j - 1, 0) * G + i],
        hd = hf[Math.min(j + 1, N) * G + i]
      const nx = (hl - hr) / (2 * cell),
        nz = (hu - hd) / (2 * cell),
        nl = Math.hypot(nx, 1, nz)
      nor[k * 3] = nx / nl
      nor[k * 3 + 1] = 1 / nl
      nor[k * 3 + 2] = nz / nl
      let oc = 0
      for (let s = 1; s <= (mob0 ? 20 : 64); s++) {
        const d = s * (mob0 ? 2.8 : 0.9),
          o = hs(x + sdx * d, z + sdz * d) - (y + slope * d)
        if (o > oc) oc = o
      }
      aSh[k] = 1 - sm(0, 3.2, oc)
      let av = 0
      const o5 = 5
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++)
          if (a || b)
            av +=
              hf[
                Math.min(N, Math.max(0, j + b * o5)) * G +
                  Math.min(N, Math.max(0, i + a * o5))
              ]
      aAo[k] = Math.max(0.35, Math.min(1, 1 - (av / 8 - y) * 0.3))
    }
  }
  for (let pass = 0; pass < 3; pass++) {
    const t = aSh.slice()
    for (let j = 1; j < N; j++)
      for (let i = 1; i < N; i++) {
        const k = j * G + i
        aSh[k] =
          (t[k] * 4 +
            t[k - 1] * 2 +
            t[k + 1] * 2 +
            t[k - G] * 2 +
            t[k + G] * 2 +
            t[k - G - 1] +
            t[k - G + 1] +
            t[k + G - 1] +
            t[k + G + 1]) /
          16
      }
  }
  const idx = new Uint32Array(N * N * 6)
  let q = 0
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const a = j * G + i,
        b = a + 1,
        c = a + G,
        d = c + 1
      idx.set([a, c, b, b, c, d], q)
      q += 6
    }

  return { N, SZ, hf, peak, pos, nor, aSh, aAo, idx }
}
export type TerrainData = Awaited<ReturnType<typeof buildTerrain>>
