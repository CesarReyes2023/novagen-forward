import * as THREE from 'three'
import { createSky } from './createSky'
import { createWorld } from './createWorld'
import { categories, ventures, categoryOf } from '../data/portfolio'
const CATS = categories.map((c) => [c.title, c.color] as const)
const V = ventures.map(
  (v) => [v.name, categories.indexOf(categoryOf(v.categoryId))] as const,
)
export function createMountain(
  cv: HTMLCanvasElement,
  tag: HTMLDivElement,
  getActive: () => number,
): () => void {
  const PATHS = [
    [
      'M 227.50,152 Q 225,152 222,156 Q 219,160 217.50,165.50 Q 216,171 216,173.50 Q 216,176 215.50,176.50 Q 215,177 215,192.50 Q 215,208 216.50,215 Q 218,222 219.50,225.50 Q 221,229 223,231 Q 225,233 227,233 Q 229,233 231.50,230.50 Q 234,228 236,222 Q 238,216 238.50,210.50 Q 239,205 239.50,204.50 Q 240,204 240,192.50 Q 240,181 239.50,180.50 Q 239,180 238.50,174 Q 238,168 235.50,161.50 Q 233,155 231.50,153.50 Q 230,152 227.50,152 Z',
      '#C6C6C6',
    ],
    [
      'M 254,134.50 Q 249,135 247.50,137 Q 246,139 246,143.50 Q 246,148 249.50,155.50 Q 253,163 257.50,168.50 Q 262,174 268,179 Q 274,184 279.50,187 Q 285,190 288.50,191 Q 292,192 295.50,191.50 Q 299,191 301,189 Q 303,187 303.50,184.50 Q 304,182 303.50,179.50 Q 303,177 301,172 Q 299,167 295.50,162 Q 292,157 286,151 Q 280,145 276.50,142.50 Q 273,140 266,137 Q 259,134 254,134.50 Z',
      '#C6C6C6',
    ],
    [
      'M 139.50,136.50 Q 136,139 136,141.50 Q 136,144 138,146 Q 140,148 143.50,149.50 Q 147,151 154,152.50 Q 161,154 176.50,154 Q 192,154 192.50,153.50 Q 193,153 195.50,153 Q 198,153 203.50,151.50 Q 209,150 213,147 Q 217,144 217,141.50 Q 217,139 214.50,137 Q 212,135 208,133.50 Q 204,132 196,130.50 Q 188,129 173,129.50 Q 158,130 150.50,132 Q 143,134 139.50,136.50 Z',
      '#C6C6C6',
    ],
    [
      'M 264.50,113 Q 261,116 261,117.50 Q 261,119 262.50,121 Q 264,123 270,125.50 Q 276,128 281,128.50 Q 286,129 286.50,129.50 Q 287,130 302,130 Q 317,130 317.50,129.50 Q 318,129 320.50,129 Q 323,129 328.50,127.50 Q 334,126 337.50,124 Q 341,122 342,120.50 Q 343,119 342.50,117 Q 342,115 340.50,113.50 Q 339,112 336,110.50 Q 333,109 323.50,107 Q 314,105 298,105.50 Q 282,106 275,108 Q 268,110 264.50,113 Z',
      '#C6C6C6',
    ],
    [
      'M 186,66.50 Q 182,67 180,69.50 Q 178,72 178.50,77.50 Q 179,83 180.50,86.50 Q 182,90 188,98 Q 194,106 198.50,110 Q 203,114 211,118.50 Q 219,123 221,123.50 Q 223,124 227.50,123.50 Q 232,123 234,120 Q 236,117 236,114.50 Q 236,112 233.50,105.50 Q 231,99 227.50,94 Q 224,89 218,83 Q 212,77 208.50,74.50 Q 205,72 197.50,69 Q 190,66 186,66.50 Z',
      '#C6C6C6',
    ],
    [
      'M 254,27.50 Q 251,25 249.50,25.50 Q 248,26 245.50,29.50 Q 243,33 241.50,37.50 Q 240,42 239.50,48 Q 239,54 238.50,54.50 Q 238,55 238,66.50 Q 238,78 238.50,78.50 Q 239,79 239.50,84.50 Q 240,90 242,96 Q 244,102 246.50,104.50 Q 249,107 251,107 Q 253,107 255,105 Q 257,103 258.50,99.50 Q 260,96 261.50,89 Q 263,82 263,76 Q 263,70 263.50,69.50 Q 264,69 263.50,60 Q 263,51 262.50,50.50 Q 262,50 261.50,45 Q 261,40 259,35 Q 257,30 254,27.50 Z',
      '#C6C6C6',
    ],
    [
      'M 258.50,187 Q 254,187 251,190 Q 248,193 247.50,194.50 Q 247,196 247.50,199.50 Q 248,203 249.50,205 Q 251,207 253,208 Q 255,209 259,209 Q 263,209 265.50,207 Q 268,205 269,203 Q 270,201 270,198 Q 270,195 267.50,191.50 Q 265,188 264,187.50 Q 263,187 258.50,187 Z',
      '#88CCF5',
    ],
    [
      'M 194,163.50 Q 189,163 185.50,166.50 Q 182,170 182,174 Q 182,178 184.50,181 Q 187,184 190.50,185 Q 194,186 196.50,185 Q 199,184 201,182 Q 203,180 204,177 Q 205,174 204,171 Q 203,168 201,166 Q 199,164 194,163.50 Z',
      '#88CCF5',
    ],
    [
      'M 305.50,139.50 Q 303,140 300,143 Q 297,146 296.50,147.50 Q 296,149 296.50,152.50 Q 297,156 298,157.50 Q 299,159 301.50,160.50 Q 304,162 308,162 Q 312,162 314.50,160 Q 317,158 318,156 Q 319,154 319,150.50 Q 319,147 315.50,143.50 Q 312,140 310,139.50 Q 308,139 305.50,139.50 Z',
      '#88CCF5',
    ],
    [
      'M 169.50,96.50 Q 165,96 162,98 Q 159,100 158,102 Q 157,104 157,107 Q 157,110 157.50,111.50 Q 158,113 160,115 Q 162,117 166,118 Q 170,119 172.50,118 Q 175,117 176.50,115.50 Q 178,114 179,112 Q 180,110 180,107.50 Q 180,105 178.50,102 Q 177,99 175.50,98 Q 174,97 169.50,96.50 Z',
      '#88CCF5',
    ],
    [
      'M 289,71.50 Q 285,71 283.50,71.50 Q 282,72 279.50,74.50 Q 277,77 276.50,81 Q 276,85 278.50,88.50 Q 281,92 283,93 Q 285,94 287.50,94 Q 290,94 291.50,93.50 Q 293,93 295.50,90.50 Q 298,88 298.50,83.50 Q 299,79 297.50,76.50 Q 296,74 294.50,73 Q 293,72 289,71.50 Z',
      '#88CCF5',
    ],
    [
      'M 219,50 Q 216,50 212.50,52.50 Q 209,55 208,59 Q 207,63 208,65.50 Q 209,68 210.50,69.50 Q 212,71 214.50,72 Q 217,73 219,73 Q 221,73 224.50,71 Q 228,69 229,67 Q 230,65 230,61.50 Q 230,58 228,55 Q 226,52 224,51 Q 222,50 219,50 Z',
      '#88CCF5',
    ],
  ]
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
  const mob0 = innerWidth < 860 || matchMedia('(pointer: coarse)').matches
  let R: THREE.WebGLRenderer
  const resources = new Set<
    THREE.BufferGeometry | THREE.Material | THREE.Texture
  >()
  try {
    R = new THREE.WebGLRenderer({
      canvas: cv,
      // Edge smoothing belongs to the terrain target, not the fullscreen sky.
      antialias: false,
      powerPreference: 'high-performance',
    })
  } catch {
    return () => {}
  }

  {
    const V3 = THREE.Vector3
    // Keep a crisp drawing buffer without restoring the expensive mobile effects.
    let preferredRatio = Math.min(devicePixelRatio, mob0 ? 1.75 : 1.5)
    let minimumRatio = Math.min(devicePixelRatio, mob0 ? 1.25 : 1.5)
    let pixelRatio = preferredRatio
    R.setPixelRatio(pixelRatio)
    R.outputEncoding = THREE.sRGBEncoding
    R.setClearColor(0x050a14)
    const S = new THREE.Scene(),
      C = new THREE.PerspectiveCamera(46, 1, 0.3, 1400)
    /* ---- terrain: procedural alpine massif ---- */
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
      N = mob0 ? 144 : 320,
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
            Math.sin(Math.atan2(wz, wx) * 5 + fbm(wx * 0.1, wz * 0.1, 3) * 6) +
          0.12 * Math.sin(Math.atan2(z, x) * 9 + 2)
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
    for (let j = 0; j < G; j++)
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
    const sc = 24 / pk
    for (let k = 0; k < hf.length; k++) hf[k] *= sc
    const PK = new V3((pi / N - 0.5) * SZ, hf[pj * G + pi], (pj / N - 0.5) * SZ)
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
    const SUN = new V3(-0.75, 0.3, 0.42).normalize(),
      sxz = Math.hypot(SUN.x, SUN.z),
      sdx = SUN.x / sxz,
      sdz = SUN.z / sxz,
      slope = SUN.y / sxz
    const pos = new Float32Array(G * G * 3),
      nor = new Float32Array(G * G * 3),
      aSh = new Float32Array(G * G),
      aAo = new Float32Array(G * G),
      cell = SZ / N
    for (let j = 0; j < G; j++)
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
    const tg = new THREE.BufferGeometry()
    tg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    tg.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
    tg.setAttribute('aSh', new THREE.BufferAttribute(aSh, 1))
    tg.setAttribute('aAo', new THREE.BufferAttribute(aAo, 1))
    tg.setIndex(new THREE.BufferAttribute(idx, 1))
    const WL = 0.34
    const NZ = `float hs_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs_(i),hs_(i+vec2(1.,0.)),f.x),mix(hs_(i+vec2(0.,1.)),hs_(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<${mob0 ? 3 : 5};i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 skyC(vec3 d,vec3 sun){float y=max(d.y,0.);vec3 hor=vec3(.055,.085,.16),mid=vec3(.015,.03,.075),top=vec3(.003,.008,.025);
vec3 c=mix(hor,mid,smoothstep(0.,.25,y));c=mix(c,top,smoothstep(.18,.85,y));float s=max(dot(d,sun),0.);
return c+vec3(.25,.38,.65)*pow(s,12.)*.16+vec3(.65,.8,1.)*pow(s,180.)*.35;}
vec3 fogC(vec3 vd,vec3 sun){vec3 h=normalize(vec3(sun.x,0.,sun.z));return mix(vec3(.035,.06,.12),vec3(.12,.19,.3),pow(max(dot(vd,h),0.),5.));}`
    const TV =
      'attribute float aSh,aAo;varying vec3 vO,vW,vN;varying float vSh,vAo;void main(){vO=position;vN=normal;vSh=aSh;vAo=aAo;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}'
    const TF =
      `uniform vec3 uSun;uniform float uMirror,uWL;varying vec3 vO,vW,vN;varying float vSh,vAo;` +
      NZ +
      `
void main(){if(uMirror>.5&&vW.y>uWL)discard;
vec3 Nn=normalize(vN);vec2 q=vO.xz*4.5+vO.y*1.7;float b0=fb(q);vec2 g=vec2(fb(q+vec2(.06,0.))-b0,fb(q+vec2(0.,.06))-b0)/.06;
vec3 N=normalize(Nn+vec3(g.x,0.,g.y)*.15);float y=vO.y;
float st=sin(y*2.2+fb(vO.xz*.5)*8.)*.5+.5;
vec3 rock=mix(vec3(.13,.125,.145),vec3(.34,.30,.28),clamp(st*.25+fb(vO.xz*3.+y)*.6,0.,1.));rock*=.75+.5*fb(vO.xz*14.);
float sl=1.4+fb(vO.xz*.3)*1.8,fl=smoothstep(.05,.65,N.y);
float snow=smoothstep(sl-1.,sl+1.2,y)*(.72+.28*fl)+smoothstep(.55,.9,Nn.y)*.2;
snow=clamp(snow+(fb(vO.xz*9.)-.5)*.12*step(.05,snow),0.,1.);
float low=1.-smoothstep(1.2,4.2,y);vec3 forest=vec3(.035,.07,.06)*(.7+.6*fb(vO.xz*18.));
vec3 alb=mix(rock,forest,low*smoothstep(.55,.8,Nn.y));alb=mix(alb,vec3(.86,.92,1.),snow);
float dif=max(dot(N,uSun),0.);
vec3 lit=vec3(.4,.6,1.)*1.05*dif*vSh+vec3(.09,.15,.29)*(.65+.35*N.y)*.8*vAo+vec3(.025,.045,.09)*max(dot(N,-uSun),0.)*vAo;
vec3 col=alb*lit;
vec3 vd=vW-cameraPosition;float dist=length(vd);vd/=dist;
col+=vec3(1.,.8,.6)*pow(max(dot(reflect(-uSun,N),-vd),0.),12.)*snow*vSh*.35;
float fogF=1.-exp(-dist*.0062),mist=exp(-max(vW.y-1.5,0.)*.3)*(1.-exp(-dist*.02))*.5;
col=mix(col,fogC(vd,uSun),clamp(fogF+mist,0.,.9));
col=pow(1.-exp(-col*1.3),vec3(1.12));gl_FragColor=vec4(col,1.);}`

    // Bake lighting per vertex on phones instead of sampling noise per pixel.
    const mobileVertex = `attribute float aSh,aAo; uniform vec3 uSun; varying vec3 vColor,vWorld;
      void main(){vec3 n=normalize(normal);float snow=smoothstep(1.,4.,position.y)*(.75+.25*smoothstep(.05,.65,n.y));
      vec3 albedo=mix(vec3(.12,.15,.2),vec3(.86,.92,1.),snow);
      vec3 light=vec3(.4,.6,1.)*1.05*max(dot(n,uSun),0.)*aSh+vec3(.09,.15,.29)*(.65+.35*n.y)*.8*aAo;
      vColor=pow(1.-exp(-albedo*light*1.3),vec3(1.12));vec4 world=modelMatrix*vec4(position,1.);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`
    const mobileFragment = `varying vec3 vColor,vWorld;void main(){float fog=1.-exp(-length(vWorld-cameraPosition)*.0062);gl_FragColor=vec4(mix(vColor,vec3(.045,.075,.14),fog),1.);}`
    const mk = (m: number) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uSun: { value: SUN },
          uMirror: { value: m },
          uWL: { value: WL },
        },
        vertexShader: mob0 ? mobileVertex : TV,
        fragmentShader: mob0 ? mobileFragment : TF,
      })
    const T1 = new THREE.Mesh(tg, mk(0)),
      T2 = new THREE.Mesh(tg, mk(1))
    T2.scale.y = -1
    T2.position.y = 2 * WL
    T1.frustumCulled = T2.frustumCulled = false
    S.add(T1)
    if (!mob0) S.add(T2)
    else resources.add(T2.material)
    /* ---- sky, lake, mist, snow ---- */
    const sky = createSky(R)
    const planet = createWorld()
    // Render only geometry at adaptive resolution. The sky stays at display resolution.
    const terrainTarget = R.capabilities.isWebGL2
      ? new THREE.WebGLMultisampleRenderTarget(1, 1)
      : new THREE.WebGLRenderTarget(1, 1)
    if (terrainTarget instanceof THREE.WebGLMultisampleRenderTarget)
      terrainTarget.samples = 2
    terrainTarget.texture.encoding = THREE.sRGBEncoding
    terrainTarget.texture.minFilter = THREE.LinearFilter
    terrainTarget.texture.magFilter = THREE.LinearFilter
    terrainTarget.texture.generateMipmaps = false
    const compositeScene = new THREE.Scene()
    const compositeCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const compositeGeometry = new THREE.PlaneGeometry(2, 2)
    const compositeMaterial = new THREE.ShaderMaterial({
      uniforms: { uScene: { value: terrainTarget.texture } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader:
        'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'uniform sampler2D uScene;varying vec2 vUv;void main(){gl_FragColor=texture2D(uScene,vUv);}',
      // Render-target RGB already contains alpha-weighted transparent layers.
      premultipliedAlpha: true,
    })
    compositeScene.add(new THREE.Mesh(compositeGeometry, compositeMaterial))
    resources.add(compositeGeometry)
    resources.add(compositeMaterial)
    R.autoClear = false

    // White cloud banks at different altitudes provide parallax along the route.
    const cloudGeometry = new THREE.PlaneGeometry(1, 1)
    const cloudMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: { value: 0 } },
      vertexShader:
        'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float uT;varying vec2 vUv;' +
        NZ +
        `
        void main(){
          vec2 p=(vUv-.5)*2.;
          float body=exp(-dot(p*vec2(1.7,2.6),p*vec2(1.7,2.6)));
          body+=.65*exp(-dot((p-vec2(-.38,.05))*vec2(3.,3.8),(p-vec2(-.38,.05))*vec2(3.,3.8)));
          body+=.8*exp(-dot((p-vec2(.23,.18))*vec2(3.2,3.3),(p-vec2(.23,.18))*vec2(3.2,3.3)));
          float noise=fb(vUv*7.+vec2(uT*.012,0.));
          float alpha=smoothstep(.18,.95,body+body*(noise-.5)*1.5);
          alpha*=1.-smoothstep(.65,1.,max(abs(p.x),abs(p.y)));
          if(alpha<.01)discard;
          vec3 color=mix(vec3(.10,.15,.24),vec3(.38,.47,.62),smoothstep(-.45,.65,p.y+noise*.5));
          gl_FragColor=vec4(color,alpha*.64);
        }
      `,
    })
    const clouds = Array.from({ length: mob0 ? 0 : 18 }, (_, i) => {
      const angle = i * 2.39996,
        radius = 32 + (i % 5) * 8
      const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial)
      const x = PK.x + Math.cos(angle) * radius,
        z = PK.z + Math.sin(angle) * radius
      cloud.position.set(x, 11 + (i % 7) * 4.5, z)
      cloud.scale.set(22 + (i % 4) * 6, 9 + (i % 3) * 3, 1)
      S.add(cloud)
      return { mesh: cloud, x, z, phase: i * 0.7 }
    })

    const lake = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uSun: { value: SUN }, uT: { value: 0 } },
        vertexShader:
          'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader:
          'uniform vec3 uSun;uniform float uT;varying vec3 vW;' +
          NZ +
          `void main(){vec3 V=normalize(cameraPosition-vW);vec2 p=vW.xz*.6;
vec3 N=normalize(vec3((fb(p+uT*.05)-.5)*.3,1.,(fb(p*1.3-uT*.04+9.)-.5)*.3));vec3 R=reflect(-V,N);float fr=pow(1.-max(dot(V,N),0.),3.)*.9+.1;
vec3 c=mix(vec3(.015,.035,.07),skyC(vec3(R.x,abs(R.y),R.z),uSun),fr);c+=vec3(1.,.8,.6)*pow(max(dot(R,uSun),0.),90.)*1.6;
float dist=length(vW-cameraPosition);c=mix(c,fogC(-V,uSun),(1.-exp(-dist*.0062))*.8);gl_FragColor=vec4(pow(1.-exp(-c*1.3),vec3(1.12)),.8);}`,
      }),
    )
    lake.rotation.x = -Math.PI / 2
    lake.position.y = WL
    if (mob0)
      lake.material.fragmentShader = `uniform float uT; varying vec3 vW;
      void main(){float ripple=sin(vW.x*1.8+uT*.25)*sin(vW.z*2.2-uT*.2);float f=1.-exp(-length(vW-cameraPosition)*.009);vec3 col=mix(vec3(.015,.035,.065),vec3(.055,.085,.14),f);gl_FragColor=vec4(col+ripple*.006,.94);}`
    S.add(lake)
    const mists = (mob0 ? [] : [1.3, 3.1, 5.6]).map((y, n) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(190, 190),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: {
            uT: { value: 0 },
            uSun: { value: SUN },
            uK: { value: n + 1 },
          },
          vertexShader:
            'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
          fragmentShader:
            'uniform float uT,uK;uniform vec3 uSun;varying vec3 vW;' +
            NZ +
            `void main(){vec2 p=vW.xz*.05*uK*.6+vec2(uT*.012,uT*.007)*uK;float m=fb(p)*fb(p*1.7+3.1)*2.3,a=smoothstep(.3,.78,m);
vec3 vd=vW-cameraPosition;float dist=length(vd);a*=smoothstep(3.,16.,dist)*(1.-smoothstep(55.,115.,dist));
gl_FragColor=vec4(mix(vec3(.15,.22,.35),fogC(vd/dist,uSun),.7),a*.3);}`,
        }),
      )
      m.rotation.x = -Math.PI / 2
      m.position.y = y
      S.add(m)
      return m
    })
    const NS = mob0 ? 550 : 3200,
      sp = new Float32Array(NS * 3),
      ss = new Float32Array(NS)
    for (let i = 0; i < NS; i++) {
      sp.set(
        [
          Math.random() * 60 - 30,
          Math.random() * 40 - 20,
          Math.random() * 60 - 30,
        ],
        i * 3,
      )
      ss[i] = Math.random()
    }
    const sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3))
    sg.setAttribute('aS', new THREE.BufferAttribute(ss, 1))
    const snowM = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: { value: 0 }, uCam: { value: new V3() } },
      vertexShader:
        'uniform float uT;uniform vec3 uCam;attribute float aS;varying float vAlpha;void main(){vec3 p=position;p.y-=uT*(1.5+aS*1.4);p.x+=uT*(.65+aS*.5)+sin(uT*.8+aS*20.)*.7;p=mod(p-uCam+vec3(30.,20.,30.),vec3(60.,40.,60.))-vec3(30.,20.,30.)+uCam;vec4 mv=viewMatrix*vec4(p,1.);float depth=-mv.z;vAlpha=smoothstep(.6,3.,depth)*(1.-smoothstep(24.,48.,depth));gl_PointSize=clamp((32.+aS*42.)/max(depth,.1),1.,8.);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'varying float vAlpha;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.08,.5,d))*vAlpha;if(a<.02)discard;gl_FragColor=vec4(.96,.98,1.,a*.9);}',
    })
    const snowfall = new THREE.Points(sg, snowM)
    snowfall.frustumCulled = false
    S.add(snowfall)
    /* ---- the NovaGen mark crowns the summit ---- */
    const pm = new THREE.PMREMGenerator(R),
      ec = document.createElement('canvas')
    ec.width = 1024
    ec.height = 512
    {
      const x = ec.getContext('2d')!,
        g = x.createLinearGradient(0, 0, 0, 512)
      g.addColorStop(0, '#38577c')
      g.addColorStop(0.5, '#263959')
      g.addColorStop(1, '#10182a')
      x.fillStyle = g
      x.fillRect(0, 0, 1024, 512)
      x.fillStyle = '#fff'
      ;[
        [150, 90, 360, 46],
        [640, 70, 300, 34],
        [420, 250, 200, 26],
      ].forEach((r) => x.fillRect(r[0], r[1], r[2], r[3]))
      x.fillStyle = '#b9d5ff'
      x.fillRect(40, 150, 60, 230)
    }
    const et = new THREE.CanvasTexture(ec)
    et.mapping = THREE.EquirectangularReflectionMapping
    et.encoding = THREE.sRGBEncoding
    const environmentTarget = pm.fromEquirectangular(et)
    S.environment = environmentTarget.texture
    S.add(
      new THREE.DirectionalLight(0xb6d4ff, 0.9),
      new THREE.HemisphereLight(0x8ab4ef, 0x080f20, 0.45),
    )
    function shape(d: string) {
      const s = new THREE.Shape(),
        t = d.match(/[MQZ]|-?[\d.]+/g)!
      let i = 0
      while (i < t.length) {
        const c = t[i++]
        if (c === 'M') {
          const x = +t[i++],
            y = +t[i++]
          s.moveTo(x, -y)
        } else if (c === 'Q') {
          const a = +t[i++],
            b = +t[i++],
            x = +t[i++],
            y = +t[i++]
          s.quadraticCurveTo(a, -b, x, -y)
        }
      }
      return s
    }
    const silver = new THREE.MeshPhysicalMaterial({
        color: 0xdfe6ee,
        metalness: 1,
        roughness: 0.2,
        clearcoat: 0.5,
        clearcoatRoughness: 0.15,
      }),
      blue = new THREE.MeshPhysicalMaterial({
        color: 0x2f93d6,
        metalness: 0.1,
        roughness: 0.22,
        clearcoat: 0.8,
        clearcoatRoughness: 0.08,
        emissive: 0x0f4f80,
        emissiveIntensity: 0.5,
        envMapIntensity: 0.6,
      })
    const M = new THREE.Group()
    PATHS.forEach((p) => {
      const g = new THREE.ExtrudeGeometry(shape(p[0]), {
        depth: 18,
        bevelEnabled: true,
        bevelThickness: 5,
        bevelSize: 3.5,
        bevelSegments: mob0 ? 2 : 5,
        curveSegments: mob0 ? 5 : 12,
      })
      g.translate(0, 0, -9)
      M.add(new THREE.Mesh(g, p[1] === '#88CCF5' ? blue : silver))
    })
    M.scale.setScalar(1 / 105)
    M.position.sub(new THREE.Box3().setFromObject(M).getCenter(new V3()))
    const MK = new THREE.Group()
    MK.add(M)
    S.add(MK)
    const glowTex = (() => {
      const c = document.createElement('canvas')
      c.width = c.height = 128
      const x = c.getContext('2d')!,
        g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, 'rgba(255,255,255,1)')
      g.addColorStop(0.25, 'rgba(255,255,255,.35)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      x.fillStyle = g
      x.fillRect(0, 0, 128, 128)
      return new THREE.CanvasTexture(c)
    })()
    const glow = (col: THREE.Color | string | number, s: number) => {
      const m = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: col,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
        }),
      )
      m.scale.setScalar(s)
      return m
    }
    const mg = glow(0x9bc8ff, 5.5)
    MK.add(mg)
    /* ---- product beacons on the mountain face ---- */
    const ANG = [-50, -22, 8, 34, 58, -74],
      RAD = [6.5, 8.5, 5.5, 9.5, 7, 10.5],
      BE = V.map((v, i) => {
        const a = (ANG[i] * Math.PI) / 180,
          x = PK.x + Math.sin(a) * RAD[i],
          z = PK.z + Math.cos(a) * RAD[i],
          y = hs(x, z),
          col = new THREE.Color(CATS[v[1]][1]).lerp(
            new THREE.Color(0xffffff),
            0.25,
          )
        const g = new THREE.Group()
        g.position.set(x, y + 0.05, z)
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.05, 1.6, 8, 1, true),
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        )
        beam.position.y = 0.8
        const gl = glow(col, 1.1)
        gl.position.y = 1.6
        const base = glow(col, 0.6)
        base.position.y = 0.1
        g.add(beam, gl, base)
        S.add(g)
        return { g, beam, gl, base, top: new V3(x, y + 1.7, z), col, s: 1 }
      })
    /* ---- camera path (scrubbed by scroll) ---- */
    const P = (dx: number, f: number, dz: number) =>
      new V3(PK.x + dx, PK.y * f, PK.z + dz)
    const CP = new THREE.CatmullRomCurve3(
      [
        P(2, 0.2, 50),
        P(-9, 0.3, 38),
        P(-18, 0.42, 25),
        P(-13, 0.62, 15),
        P(-5, 0.86, 8.5),
        P(1.5, 1.06, 5),
        P(0, 1.13, 6),
      ],
      false,
      'centripetal',
    )
    const CT = new THREE.CatmullRomCurve3(
      [
        P(0, 0.62, 0),
        P(0, 0.6, 0),
        P(0, 0.66, 0),
        P(1, 0.74, -1),
        P(0, 0.9, -2),
        P(0, 1.0, -6),
        new V3(PK.x, PK.y + 1.9, PK.z),
      ],
      false,
      'centripetal',
    )
    /* ---- loop ---- */
    let mx = 0,
      my = 0,
      us = 0
    const live = !reduce
    const products = document.getElementById('products')
    const world = document.querySelector('.solutions-world')
    let coveredAt = Infinity
    const endOfJourney = () => {
      coveredAt = world
        ? world.getBoundingClientRect().top + scrollY - innerHeight * 0.75
        : Infinity
      return Math.max(
        1,
        products
          ? products.getBoundingClientRect().top + scrollY
          : document.documentElement.scrollHeight - innerHeight,
      )
    }
    let scrollRange = endOfJourney()
    let lastFrame = 0,
      lastScroll = 0,
      slowFrames = 0,
      fastFrames = 0,
      lastQualityChange = 0
    let viewWidth = innerWidth,
      viewHeight = innerHeight
    const viewportObserver = new ResizeObserver(() => {
      scrollRange = endOfJourney()
    })
    viewportObserver.observe(document.documentElement)
    function size() {
      const bounds = cv.getBoundingClientRect()
      const w = Math.max(1, Math.round(bounds.width)),
        h = Math.max(1, Math.round(bounds.height))
      preferredRatio = Math.min(devicePixelRatio, mob0 ? 1.75 : 1.5)
      minimumRatio = Math.min(devicePixelRatio, mob0 ? 1.25 : 1.5)
      pixelRatio = THREE.MathUtils.clamp(
        pixelRatio,
        minimumRatio,
        preferredRatio,
      )
      const displayRatio = Math.min(
        devicePixelRatio,
        3,
        Math.sqrt(4000000 / (w * h)),
      )
      R.setPixelRatio(displayRatio)
      terrainTarget.setSize(
        Math.round(w * Math.min(pixelRatio, displayRatio)),
        Math.round(h * Math.min(pixelRatio, displayRatio)),
      )
      viewWidth = w
      viewHeight = h
      scrollRange = endOfJourney()
      R.setSize(w, h, false)
      C.aspect = w / h
      C.updateProjectionMatrix()
      if (w >= 900) {
        C.projectionMatrix.elements[8] = -0.3
        C.projectionMatrixInverse.copy(C.projectionMatrix).invert()
      }
      frame(performance.now(), true)
    }
    function frame(ms: number, snap = false) {
      const journey = THREE.MathUtils.clamp(
        (scrollY - scrollRange) / Math.max(1, coveredAt - scrollRange),
        0,
        1,
      )
      const exploration = Math.max(
        0,
        (scrollY - coveredAt) / Math.max(1, viewHeight * 3),
      )
      cv.style.visibility = 'visible'
      const act = getActive()
      const t = reduce ? 0 : ms * 0.001,
        dh = scrollRange,
        u = dh > 0 ? Math.min(1, Math.max(0, scrollY / dh)) : 0
      const dt = lastFrame
        ? Math.min(Math.max((ms - lastFrame) / 1000, 0), 0.05)
        : 1 / 60
      us = snap || !live ? u : us + (u - us) * (1 - Math.exp(-dt * 7))
      const renderPlanet = () =>
        planet.render(
          R,
          journey,
          Math.min(exploration, 1),
          act,
          dt,
          reduce,
          viewWidth,
          viewHeight,
        )
      if (journey >= 0.48) {
        tag.style.opacity = '0'
        R.setRenderTarget(null)
        R.setClearColor(0x020713, 1)
        R.clear()
        renderPlanet()
        return
      }
      if (viewWidth >= 900) {
        // Recenter the final shot as the introductory panels leave the view.
        C.projectionMatrix.elements[8] =
          -0.3 * (1 - THREE.MathUtils.smoothstep(us, 0.85, 1))
        C.projectionMatrixInverse.copy(C.projectionMatrix).invert()
      }
      const p = CP.getPoint(us),
        q = CT.getPoint(us)
      if (C.aspect < 0.85) {
        p.sub(q)
          .multiplyScalar(1 + (0.85 - C.aspect) * 1.4)
          .add(q)
      }
      p.x += mx * 0.5
      p.y += -my * 0.25
      p.y = Math.max(p.y, hs(p.x, p.z) + 1.4, WL + 1.2)
      if (!reduce && journey > 0) {
        p.y += journey * 30
        p.z += journey * 45
      }
      C.position.copy(p)
      C.lookAt(q)
      sky.update(C, t)
      cloudMaterial.uniforms.uT.value = t
      clouds.forEach(({ mesh, x, z, phase }) => {
        mesh.quaternion.copy(C.quaternion)
        mesh.position.x = x + Math.sin(t * 0.025 + phase) * 3
        mesh.position.z = z + Math.cos(t * 0.02 + phase) * 1.5
      })
      lake.material.uniforms.uT.value = t
      mists.forEach((m) => (m.material.uniforms.uT.value = t))
      snowM.uniforms.uT.value = t
      snowM.uniforms.uCam.value.copy(p)
      MK.position.set(PK.x, PK.y + 1.9 + Math.sin(t * 1.2) * 0.07, PK.z)
      MK.rotation.y = Math.atan2(p.x - PK.x, p.z - PK.z)
      mg.material.opacity = 0.7 + 0.2 * Math.sin(t * 1.7)
      BE.forEach((b, i) => {
        const on = i === act,
          ts = on ? 1.9 : 1,
          op = act < 0 ? 0.75 : on ? 1 : 0.28
        b.s += (ts - b.s) * 0.12
        b.gl.scale.setScalar(1.1 * b.s * (1 + 0.1 * Math.sin(t * 2.2 + i)))
        b.beam.material.opacity += (op * 0.7 - b.beam.material.opacity) * 0.12
        b.gl.material.opacity += (op - b.gl.material.opacity) * 0.12
        b.base.material.opacity = b.gl.material.opacity
      })
      if (act >= 0 && scrollY < scrollRange) {
        const v = BE[act].top.clone().project(C)
        const vis = v.z < 1 && Math.abs(v.x) < 1.1
        tag.style.opacity = vis ? '1' : '0'
        tag.style.left = (v.x * 0.5 + 0.5) * innerWidth + 'px'
        tag.style.top = (-v.y * 0.5 + 0.5) * innerHeight + 'px'
        tag.style.setProperty('--c', CATS[V[act][1]][1])
        tag.textContent = V[act][0]
      } else tag.style.opacity = '0'
      R.setRenderTarget(null)
      R.setClearColor(0x050a14, 1)
      R.clear()
      R.render(sky.scene, C)
      R.setRenderTarget(terrainTarget)
      R.setClearColor(0x000000, 0)
      R.clear()
      R.render(S, C)
      R.setRenderTarget(null)
      R.render(compositeScene, compositeCamera)
      if (journey > 0) renderPlanet()
    }

    let animationId = 0
    const loop = (ms: number) => {
      const elapsed = ms - lastFrame
      const scrolling =
        ms - lastScroll < 250 ||
        Math.abs(us - Math.min(1, scrollY / scrollRange)) > 0.001
      const interval = mob0 && !scrolling ? 1000 / 30 : 0
      if (elapsed >= interval) {
        if (mob0 && scrolling && lastFrame) {
          slowFrames =
            elapsed > 25 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
          fastFrames = elapsed < 20 ? fastFrames + 1 : 0
          const canChange = ms - lastQualityChange > 5000
          const decrease =
            canChange && slowFrames >= 45 && pixelRatio > minimumRatio
          const increase =
            canChange && fastFrames >= 180 && pixelRatio < preferredRatio
          if (decrease || increase) {
            pixelRatio = decrease
              ? Math.max(minimumRatio, pixelRatio - 0.25)
              : Math.min(preferredRatio, pixelRatio + 0.25)
            const sceneRatio = Math.min(pixelRatio, R.getPixelRatio())
            terrainTarget.setSize(
              Math.round(viewWidth * sceneRatio),
              Math.round(viewHeight * sceneRatio),
            )
            slowFrames = 0
            fastFrames = 0
            lastQualityChange = ms
          }
        }
        frame(ms)
        lastFrame = ms
      }
      animationId = requestAnimationFrame(loop)
    }
    const onScroll = () => {
      lastScroll = performance.now()
      if (!live) frame(performance.now(), true)
    }
    const onPointerMove = (event: PointerEvent) => {
      if (reduce || mob0) return
      mx = (event.clientX / innerWidth) * 2 - 1
      my = (event.clientY / innerHeight) * 2 - 1
    }
    const onVisibility = () => {
      cancelAnimationFrame(animationId)
      lastFrame = 0
      if (!document.hidden && live) animationId = requestAnimationFrame(loop)
    }
    const onActive = () => {
      if (!live) frame(0, true)
    }
    let resizeFrame = 0
    const onResize = () => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(size)
    }
    window.addEventListener('resize', onResize)
    window.visualViewport?.addEventListener('resize', onResize)
    const canvasObserver = new ResizeObserver(onResize)
    canvasObserver.observe(cv)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('mountain-active', onActive)
    document.addEventListener('visibilitychange', onVisibility)
    size()
    if (live) animationId = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
      canvasObserver.disconnect()
      terrainTarget.dispose()
      sky.dispose()
      planet.dispose()
      cancelAnimationFrame(resizeFrame)
      viewportObserver.disconnect()
      resources.add(cloudGeometry)
      resources.add(cloudMaterial)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('mountain-active', onActive)
      document.removeEventListener('visibilitychange', onVisibility)
      S.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Points ||
          object instanceof THREE.Sprite
        ) {
          if ('geometry' in object) resources.add(object.geometry)
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material]
          materials.forEach((material) => resources.add(material))
        }
      })
      resources.add(glowTex)
      resources.add(et)
      resources.forEach((resource) => resource.dispose())
      environmentTarget.dispose()
      pm.dispose()
      R.dispose()
      tag.style.opacity = '0'
    }
  }
}
