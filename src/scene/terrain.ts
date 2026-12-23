/** Deterministic terrain generation, independent of Three.js and the DOM. */
export async function buildTerrain(
  mob0: boolean,
  pause: () => Promise<void> = async () => {},
) {
  const N = mob0 ? 192 : 448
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
    const wx = x + (fbm(x * 0.07 + 3, z * 0.07, 3) - 0.5) * 4.4,
      wz = z + (fbm(x * 0.07, z * 0.07 + 7, 3) - 0.5) * 4.4,
      rw = Math.hypot(wx, wz)
    // Long rock ribs radiate from the summit. Narrow gullies widen downhill.
    // A long, broken western shoulder and a steeper east face.
    const crest = Math.hypot(wx * (wx < 0 ? 0.78 : 1.08), wz + wx * 0.28)
    const cone = Math.pow(Math.max(0, 1 - crest / 26), 1.26)
    const bearing = Math.atan2(wz, wx)
    const channel = bearing + 0.08 * Math.sin(rw * 0.42 + bearing * 3)
    const ribs = ridge(
      Math.cos(channel) * 5 + rw * 0.045,
      Math.sin(channel) * 5 + rw * 0.08,
      4,
    )
    const spur =
      Math.cos(bearing * 3 + 0.55) * 0.14 + Math.sin(bearing * 5) * 0.08
    const m =
      15 * cone * (1 + sm(0, 8, rw) * spur) +
      (ribs - 0.38) * 4.2 * sm(1.2, 7, rw) * cone +
      ridge(wx * 0.27, wz * 0.27, 5) *
        (1.25 + sm(0, 5, rw)) *
        Math.pow(cone, 0.65) +
      1.15 * Math.pow(cone, 9)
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
      aSh[k] = 1 - sm(0, 1.45, oc)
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
  for (let pass = 0; pass < 1; pass++) {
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
