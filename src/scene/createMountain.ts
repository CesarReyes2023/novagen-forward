import { atlas } from '../data/atlas'
import { quality } from '../preferences'
import * as THREE from 'three'
import type { TerrainData } from './terrain'
import { createSky } from './createSky'
import { createWorld } from './createWorld'
import { createClouds } from './createClouds'
import { createDistantRanges } from './createDistantRanges'
import { categories, ventures, categoryOf } from '../data/portfolio'
const CATS = categories.map((c) => [c.title, c.color] as const)
const V = ventures.map(
  (v) => [v.name, categories.indexOf(categoryOf(v.categoryId))] as const,
)
export async function createMountain(
  cv: HTMLCanvasElement,
  tag: HTMLDivElement,
  getActive: () => number,
  terrain: TerrainData,
  reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches,
): Promise<() => void> {
  const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
  performance.mark('novagen-init-start')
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
  const reduce = reducedMotion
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
    throw new Error('Unable to start the 3D background')
  }

  {
    performance.mark('novagen-renderer')
    await pause()
    const V3 = THREE.Vector3
    // Keep a crisp drawing buffer without restoring the expensive mobile effects.
    let preferredRatio = Math.min(devicePixelRatio, mob0 ? 1.75 : 3)
    let minimumRatio = Math.min(devicePixelRatio, mob0 ? 1.25 : 1)
    let pixelRatio = Math.min(preferredRatio, mob0 ? 1.5 : preferredRatio)
    R.setPixelRatio(pixelRatio)
    R.outputEncoding = THREE.sRGBEncoding
    R.setClearColor(0x050a14)
    const S = new THREE.Scene(),
      C = new THREE.PerspectiveCamera(46, 1, 0.3, 1400)
    /* ---- terrain: procedural alpine massif ---- */
    const { N, SZ, hf, peak, pos, nor, aSh, aAo, idx } = terrain
    const G = N + 1
    const PK = new V3(...peak)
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
    const SUN = new V3(-0.75, 0.3, 0.42).normalize()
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
vec3 fogC(vec3 vd,vec3 sun){vec3 h=normalize(vec3(sun.x,0.,sun.z));return mix(vec3(.035,.06,.12),vec3(.12,.19,.3),pow(max(dot(vd,h),0.),5.));}`
    const TV =
      'attribute float aSh,aAo;varying vec3 vO,vW,vN;varying float vSh,vAo;void main(){vO=position;vN=normal;vSh=aSh;vAo=aAo;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}'
    const TF = `
      uniform vec3 uSun;
      uniform float uMirror, uWL;
      uniform vec2 uFill;
      uniform sampler2D uDetail;
      varying vec3 vO, vW, vN;
      varying float vSh, vAo;

      float grain(vec2 p) {
        return texture2D(uDetail, p / 128.).r - .5;
      }
      void main() {
        if (uMirror > .5 && vW.y > uWL) discard;
        vec3 n = normalize(vN);
        vec3 ray = vW - cameraPosition;
        float distanceToEye = length(ray);
        vec3 view = ray / distanceToEye;

        // Oblique strata continue around the cliffs and across the reflection.
        vec2 p = vec2(vO.x + .43*vO.z, vO.y + .29*vO.x - .66*vO.z);
        float fold = grain(p*.78) + .38*grain(p*2.6);
        vec2 beds = vec2(p.x*2.6, p.y*6. + fold*2.);
        float layer = grain(beds);
        float fracture = grain(p*12. + layer*.75);
        float grit = grain(p*31.);
        float rough = layer*.55 + fracture*.32 + grit*.13;
        float shelter = 1. - vAo;
        // Wind packs snow into gullies and cuts shallow ribs across open slopes.
        vec2 driftUV = vec2(vO.x-.38*vO.z, vO.y+.16*vO.x+.48*vO.z);
        float drift = grain(driftUV*vec2(1.8,5.) + fold);
        float ripple = grain(driftUV*vec2(5.,27.) + drift*1.6);
        float accumulation = n.y + shelter*.44 + fold*.18 + rough*.4 + drift*.16;
        float line = .66 - .405*smoothstep(3.,22.,vO.y);
        float snow = smoothstep(line-.058,line+.06,accumulation)
                   * smoothstep(1.8,8.,vO.y + fold*2.6 + drift);
        vec3 detail = vec3(fracture + .55*layer, rough, grain(beds.yx+3.));
        vec3 crust = vec3(.24*drift+.16*ripple, .075*grit, .19*ripple-.14*drift);
        vec3 normal = normalize(n + mix(detail*.56,crust,snow));

        vec3 rock = mix(vec3(.095,.102,.119), vec3(.39,.365,.335),
                        clamp(.42 + fold*.48 + rough*1.5,0.,1.));
        vec3 ice = mix(vec3(.73,.85,1.),vec3(.97,.985,1.),vSh) * (1. + .18*drift + .14*ripple + .08*grit);
        vec3 base = mix(rock,ice,snow);
        float direct = max(dot(normal,uSun),0.) * vSh;
        vec3 skylight = vec3(.116,.184,.303) * (.46 + .54*n.y) * vAo;
        float moonlight = smoothstep(4.,20.,vO.y + fold);
        vec3 light = skylight + vec3(.94,1.08,1.32) * direct * (.32+.68*moonlight);
        // The pointer changes reflected sky light, never the baked shadow direction.
        light += vec3(.026,.041,.06)*dot(normal.xy,uFill)*vAo;
        vec3 color = base*light;
        float rim = pow(1.-clamp(dot(-view,normal),0.,1.),4.);
        color += vec3(.14,.19,.24)*rim*snow*direct;
        color = 1. - exp(-color*1.58);
        float mist = exp(-max(vW.y-1.,0.)*.23);
        float haze = 1. - exp(-distanceToEye*(.003 + mist*.006));
        gl_FragColor = vec4(mix(color,vec3(.079,.123,.195),haze),1.);
      }`
    const skyFill = new THREE.Vector2()
    const mk = (m: number) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uSun: { value: SUN },
          uDetail: { value: null },
          uFill: { value: skyFill },
          uMirror: { value: m },
          uWL: { value: WL },
        },
        vertexShader: TV,
        fragmentShader: TF,
      })
    const T1 = new THREE.Mesh(tg, mk(0)),
      T2 = new THREE.Mesh(tg, mk(1))
    T2.scale.y = -1
    T2.position.y = 2 * WL
    T1.frustumCulled = T2.frustumCulled = false
    S.add(T1)
    S.add(createDistantRanges(terrain))
    if (!mob0) S.add(T2)
    else resources.add(T2.material)
    /* ---- sky, lake and mist ---- */
    performance.mark('novagen-before-sky')
    const sky = createSky(R, mob0)
    // Mipmaps filter distant rock grain without changing the sky noise lookup.
    const grain = sky.noise.clone()
    grain.generateMipmaps = true
    grain.minFilter = THREE.LinearMipmapLinearFilter
    grain.needsUpdate = true
    resources.add(grain)
    T1.material.uniforms.uDetail.value = grain
    T2.material.uniforms.uDetail.value = grain
    performance.mark('novagen-after-sky')
    await pause()
    const onTextureReady = () =>
      window.dispatchEvent(new Event('mountain-active'))
    const cloudSea = createClouds(PK, mob0, onTextureReady)
    S.add(cloudSea.mesh)
    let disposed = false
    let planet: ReturnType<typeof createWorld> | undefined
    function getPlanet() {
      return (planet ??= createWorld(
        cloudSea.texture,
        sky.noise,
        onTextureReady,
      ))
    }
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

    const lake = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uSun: { value: SUN },
          uT: { value: 0 },
          uSky: { value: sky.reflection },
        },
        vertexShader:
          'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader:
          'uniform samplerCube uSky;uniform vec3 uSun;uniform float uT;varying vec3 vW;' +
          NZ +
          `void main(){vec3 V=normalize(cameraPosition-vW);vec2 p=vW.xz*.6;
vec3 N=normalize(vec3((fb(p+uT*.05)-.5)*.3,1.,(fb(p*1.3-uT*.04+9.)-.5)*.3));vec3 R=reflect(-V,N);float fr=pow(1.-max(dot(V,N),0.),3.)*.9+.1;
vec3 c=mix(vec3(.016,.034,.061),textureCube(uSky,vec3(R.x,abs(R.y),R.z)).rgb,fr*.42);c+=vec3(1.,.8,.6)*pow(max(dot(R,uSun),0.),90.)*1.6;
float dist=length(vW-cameraPosition);c=mix(c,fogC(-V,uSun),(1.-exp(-dist*.0062))*.8);float edge=1.-smoothstep(55.,90.,max(abs(vW.x),abs(vW.z)));gl_FragColor=vec4(pow(1.-exp(-c*1.3),vec3(1.12)),.8*edge);}`,
      }),
    )
    lake.rotation.x = -Math.PI / 2
    lake.position.y = WL
    if (mob0)
      lake.material.fragmentShader = `uniform float uT; varying vec3 vW;
      void main(){float ripple=sin(vW.x*1.8+uT*.25)*sin(vW.z*2.2-uT*.2);float f=1.-exp(-length(vW-cameraPosition)*.009);vec3 col=mix(vec3(.012,.026,.05),vec3(.058,.098,.16),f);float edge=1.-smoothstep(55.,90.,max(abs(vW.x),abs(vW.z)));gl_FragColor=vec4(col+ripple*.006,.94*edge);}`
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
    /* ---- the NovaGen mark crowns the summit ---- */
    await pause()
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
    const silver = new THREE.MeshPhongMaterial({
        color: 0xc7dae8,
        specular: 0xe2f3ff,
        shininess: 90,
      }),
      blue = new THREE.MeshPhongMaterial({
        color: 0x399ad6,
        specular: 0xaddfff,
        shininess: 65,
        emissive: 0x0f3e60,
        emissiveIntensity: 0.3,
      })
    const logoLight = new THREE.DirectionalLight(0xcce9ff, 1.3)
    logoLight.position.set(PK.x - 5, PK.y + 8, PK.z + 10)
    logoLight.target.position.copy(PK)
    S.add(logoLight, logoLight.target)
    const M = new THREE.Group()
    for (const p of PATHS) {
      await pause()
      const g = new THREE.ExtrudeGeometry(shape(p[0]), {
        depth: 18,
        bevelEnabled: true,
        bevelThickness: 5,
        bevelSize: 3.5,
        bevelSegments: mob0 ? 3 : 5,
        curveSegments: mob0 ? 12 : 18,
      })
      g.translate(0, 0, -9)
      M.add(new THREE.Mesh(g, p[1] === '#88CCF5' ? blue : silver))
    }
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
    const summitRingMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { time: { value: 0 }, opacity: { value: 0 } },
      vertexShader:
        'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float time,opacity;varying vec2 p;void main(){float wave=.55+.45*sin(atan(p.y,p.x)*3.-time*.6);gl_FragColor=vec4(.48,.84,1.,opacity*wave);}',
    })
    const summitRing = new THREE.Mesh(
      new THREE.RingGeometry(1.72, 1.735, 96),
      summitRingMaterial,
    )
    summitRing.position.z = -0.16
    MK.add(summitRing)
    const outerRing = new THREE.Mesh(summitRing.geometry, summitRingMaterial)
    outerRing.scale.setScalar(1.13)
    outerRing.rotation.x = 0.32
    summitRing.add(outerRing)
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
        P(2, 0.19, 54),
        P(-19, 0.32, 40),
        P(-28, 0.5, 23),
        P(-18, 0.75, 12),
        P(-6, 0.98, 9),
        P(3, 1.08, 8),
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
    const launchPoint = new V3(PK.x, PK.y + 2.05, PK.z + 1.15)
    /* ---- loop ---- */
    let mx = 0,
      my = 0,
      us = 0,
      travel = 0
    const live = !reduce
    const products = document.getElementById('products')
    const world = document.querySelector('.solutions-world')
    const passage = document.querySelector('.summit-arrival')
    let coveredAt = Infinity
    let layoutAt = Infinity
    const endOfJourney = () => {
      const summitTop = products
        ? products.getBoundingClientRect().top + scrollY
        : document.documentElement.scrollHeight - innerHeight
      coveredAt = world
        ? summitTop +
          Math.max(
            1,
            (passage?.getBoundingClientRect().height ?? innerHeight * 2) * 0.65,
          )
        : Infinity
      layoutAt = world
        ? Math.max(
            coveredAt,
            world.getBoundingClientRect().top + scrollY - innerHeight * 0.65,
          )
        : Infinity
      return Math.max(1, summitTop)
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
    let lastDpr = 0
    function size() {
      const bounds = cv.getBoundingClientRect()
      const w = Math.max(1, Math.round(bounds.width)),
        h = Math.max(1, Math.round(bounds.height))
      if (w === viewWidth && h === viewHeight && lastDpr === devicePixelRatio)
        return
      lastDpr = devicePixelRatio
      preferredRatio = Math.min(devicePixelRatio, mob0 ? 1.75 : 3)
      minimumRatio = Math.min(devicePixelRatio, mob0 ? 1.25 : 1)
      pixelRatio = THREE.MathUtils.clamp(
        pixelRatio,
        minimumRatio,
        preferredRatio,
      )
      const limit = Math.min(3840 / Math.max(w, h), 2160 / Math.min(w, h))
      const displayRatio =
        quality === 'auto'
          ? Math.min(
              devicePixelRatio,
              mob0 ? 2 : 3,
              Math.sqrt((mob0 ? 4000000 : 3840 * 2160) / (w * h)),
            )
          : quality === 'eco'
            ? Math.min(1, Math.sqrt((1280 * 720) / (w * h)))
            : quality === '4k'
              ? Math.min(
                  limit,
                  R.capabilities.maxTextureSize / Math.max(w, h),
                  4,
                )
              : Math.min(Math.max(devicePixelRatio, 1.5), 2, limit)
      if (quality !== 'auto')
        pixelRatio = preferredRatio = minimumRatio = displayRatio
      else {
        preferredRatio = Math.min(preferredRatio, displayRatio)
        minimumRatio = Math.min(minimumRatio, displayRatio)
        pixelRatio = Math.min(pixelRatio, displayRatio)
      }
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
      const targetJourney = THREE.MathUtils.clamp(
        (scrollY - scrollRange) / Math.max(1, coveredAt - scrollRange),
        0,
        1,
      )
      const exploration = Math.max(
        0,
        (scrollY - coveredAt) / Math.max(1, viewHeight * 3),
      )

      const act = getActive()
      const t = reduce ? 0 : ms * 0.001,
        dh = scrollRange,
        u = dh > 0 ? Math.min(1, Math.max(0, scrollY / dh)) : 0
      const dt = lastFrame
        ? Math.min(Math.max((ms - lastFrame) / 1000, 0), 0.05)
        : 1 / 60
      travel =
        snap || !live
          ? targetJourney
          : travel + (targetJourney - travel) * (1 - Math.exp(-dt * 7))
      const journey = atlas.open ? 1 : travel
      us = snap || !live ? u : us + (u - us) * (1 - Math.exp(-dt * 7))
      const renderPlanet = (target: THREE.WebGLRenderTarget | null = null) =>
        getPlanet().render(
          R,
          journey,
          Math.min(exploration, 1),
          atlas.open ? -1 : act,
          dt,
          reduce,
          viewWidth,
          viewHeight,
          THREE.MathUtils.smoothstep(
            scrollY,
            layoutAt,
            layoutAt + viewHeight * 0.8,
          ),
          target,
        )
      if (journey >= 0.34) {
        tag.style.opacity = '0'
        // Reuse the antialiased adaptive target for the globe on Retina phones.
        // The sky uses the canvas resolution.
        R.setRenderTarget(mob0 ? terrainTarget : null)
        R.setClearColor(0x020713, 1)
        R.clear()
        renderPlanet(mob0 ? terrainTarget : null)
        if (mob0) {
          R.setRenderTarget(null)
          R.clear()
          R.render(compositeScene, compositeCamera)
        }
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
      const gain = quality === 'eco' ? 0 : 1
      skyFill.x += (mx * gain - skyFill.x) * (1 - Math.exp(-dt * 4))
      skyFill.y += (-my * gain - skyFill.y) * (1 - Math.exp(-dt * 4))
      p.x += mx * 0.5
      p.y += -my * 0.25
      p.y = Math.max(p.y, hs(p.x, p.z) + 1.4, WL + 1.2)
      if (!reduce && journey > 0) {
        launchPoint.z = PK.z + 2.4 / Math.min(1, C.aspect)
        const push =
          THREE.MathUtils.smoothstep(journey, 0, 0.13) *
          (1 - THREE.MathUtils.smoothstep(journey, 0.13, 0.3))
        p.lerp(launchPoint, push * 0.94)
        const lift = THREE.MathUtils.smoothstep(journey, 0.12, 0.34)
        p.y += lift * 42
        p.z += lift * 36
        p.x += Math.sin(lift * Math.PI) * 8
        q.y += lift * 16
      }
      if (!reduce) {
        const drift = 1 - THREE.MathUtils.smoothstep(us, 0.85, 1)
        p.x += Math.sin(t * 0.17) * 0.55 * drift
        p.y += Math.cos(t * 0.13) * 0.18 * drift
      }
      C.position.copy(p)
      C.lookAt(q)
      if (!reduce) C.rotateZ(Math.sin(us * Math.PI * 2) * 0.018)
      sky.update(C, quality === 'eco' ? 0 : t)
      cloudSea.update(t)
      lake.material.uniforms.uT.value = t
      mists.forEach((m) => (m.material.uniforms.uT.value = t))
      MK.position.set(PK.x, PK.y + 1.9 + Math.sin(t * 1.2) * 0.07, PK.z)
      MK.rotation.y = Math.atan2(p.x - PK.x, p.z - PK.z)
      const summitFocus = THREE.MathUtils.smoothstep(us, 0.65, 1)
      const launchGlow = reduce
        ? 0
        : THREE.MathUtils.smoothstep(journey, 0, 0.15)
      mg.material.opacity = 0.24 + 0.05 * Math.sin(t * 1.2) + launchGlow * 0.17
      mg.scale.setScalar(5.5 + summitFocus * 1.2 + launchGlow * 5)
      summitRingMaterial.uniforms.time.value = t
      summitRingMaterial.uniforms.opacity.value = summitFocus * 0.6
      summitRing.scale.setScalar(1 + launchGlow * 2.5)
      summitRing.rotation.z = reduce ? 0 : t * 0.035
      BE.forEach((b, i) => {
        const on = i === act,
          ts = on ? 1.9 : 1,
          op = act < 0 ? 0.38 : on ? 1 : 0.16
        b.g.visible = act >= 0 || us > 0.08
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
        Math.abs(us - Math.min(1, scrollY / scrollRange)) > 0.001 ||
        Math.abs(
          travel -
            THREE.MathUtils.clamp(
              (scrollY - scrollRange) / Math.max(1, coveredAt - scrollRange),
              0,
              1,
            ),
        ) > 0.001
      const interval =
        quality === 'eco'
          ? 1000 / (scrolling || atlas.open ? 24 : 12) - 1
          : scrolling || atlas.open
            ? 0
            : 1000 / 30 - 1
      if (elapsed >= interval) {
        if (quality === 'auto' && scrolling && lastFrame) {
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
    let paused = false
    const onVisibility = () => {
      paused =
        document.hidden ||
        !!document.querySelector(
          '.tools-modal.deck[open],.zoom-gallery[open]',
        ) ||
        !!document.fullscreenElement?.classList.contains('movie')

      cancelAnimationFrame(animationId)
      lastFrame = 0
      if (!paused && live) animationId = requestAnimationFrame(loop)
    }
    const onActive = () => {
      if (!live) frame(0, true)
    }
    // Direct portfolio links settle at the destination without a delayed flight.
    const onJump = () => {
      scrollRange = endOfJourney()
      frame(performance.now(), true)
    }
    let resizeFrame = 0
    const onQuality = () => {
      lastDpr = 0
      pixelRatio = Math.min(devicePixelRatio, 1.5)
      size()
    }
    const onResize = () => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(size)
    }
    // Compile one material at a time so the browser can process input between steps.
    const warmScene = new THREE.Scene()
    S.traverse((object) => {
      if (object instanceof THREE.Light) warmScene.add(object.clone())
    })
    const warmed = new Set<THREE.Material>()
    const renderables: (THREE.Mesh | THREE.Points | THREE.Sprite)[] = []
    S.traverse((object) => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.Points ||
        object instanceof THREE.Sprite
      )
        renderables.push(object)
    })
    for (const object of renderables) {
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material]
      if (materials.every((material) => warmed.has(material))) continue
      materials.forEach((material) => warmed.add(material))
      const representative = object.clone(false)
      warmScene.add(representative)
      R.compile(warmScene, C)
      warmScene.remove(representative)
      await pause()
    }
    R.compile(sky.scene, C)
    await pause()
    R.compile(compositeScene, compositeCamera)
    await pause()
    window.addEventListener('graphics-change', onQuality)
    window.addEventListener('resize', onResize)
    window.visualViewport?.addEventListener('resize', onResize)
    const canvasObserver = new ResizeObserver(onResize)
    canvasObserver.observe(cv)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('mountain-active', onActive)
    window.addEventListener('mountain-jump', onJump)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('fullscreenchange', onVisibility)
    const dialogs = new MutationObserver(onVisibility)
    dialogs.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    })
    performance.mark('novagen-before-frame')
    size()
    cv.style.visibility = 'visible'
    cv.dataset.ready = 'true'
    performance.mark('novagen-scene-ready')
    onVisibility()
    // Warm the globe after first paint, before the visitor starts scrolling.
    const warmPlanetTimer = window.setTimeout(() => {
      if (!planet && !paused && quality !== 'eco')
        void getPlanet().prepare(R, () => disposed || travel > 0)
    }, 200)
    return () => {
      disposed = true
      clearTimeout(warmPlanetTimer)
      cancelAnimationFrame(animationId)
      window.removeEventListener('graphics-change', onQuality)
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
      canvasObserver.disconnect()
      terrainTarget.dispose()
      sky.dispose()
      planet?.dispose()
      cancelAnimationFrame(resizeFrame)
      viewportObserver.disconnect()
      S.remove(cloudSea.mesh)
      cloudSea.dispose()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('mountain-active', onActive)
      window.removeEventListener('mountain-jump', onJump)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('fullscreenchange', onVisibility)
      dialogs.disconnect()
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
      resources.forEach((resource) => resource.dispose())
      R.dispose()
      delete cv.dataset.ready
      tag.style.opacity = '0'
    }
  }
}
