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
    performance.mark('novagen-renderer')
    await pause()
    const V3 = THREE.Vector3
    // Keep a crisp drawing buffer without restoring the expensive mobile effects.
    let preferredRatio = Math.min(devicePixelRatio, mob0 ? 1.75 : 1.5)
    let minimumRatio = Math.min(devicePixelRatio, mob0 ? 1.25 : 1.5)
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
vec3 lit=vec3(.4,.6,1.)*1.25*dif*mix(.25,1.,vSh)+vec3(.18,.25,.38)*(.75+.25*N.y)*.9*vAo+vec3(.025,.045,.09)*max(dot(N,-uSun),0.)*vAo;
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
      vec3 light=vec3(.4,.6,1.)*1.25*max(dot(n,uSun),0.)*mix(.25,1.,aSh)+vec3(.18,.25,.38)*(.75+.25*n.y)*.9*aAo;
      vColor=pow(1.-exp(-albedo*light*1.3),vec3(1.12));vec4 world=modelMatrix*vec4(position,1.);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`
    const mobileFragment = `uniform sampler2D uDetail;varying vec3 vColor,vWorld;void main(){float detail=texture2D(uDetail,vWorld.xz*.045+vWorld.y*.006).r;float fine=texture2D(uDetail,vWorld.xz*.17).r;vec3 rockDetail=vColor*(.85+detail*.22+fine*.08);float fog=1.-exp(-length(vWorld-cameraPosition)*.0062);gl_FragColor=vec4(mix(rockDetail,vec3(.065,.095,.16),fog),1.);}`
    const mk = (m: number) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uSun: { value: SUN },
          uDetail: { value: null },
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
    S.add(createDistantRanges(terrain))
    if (!mob0) S.add(T2)
    else resources.add(T2.material)
    /* ---- sky, lake, mist, snow ---- */
    performance.mark('novagen-before-sky')
    const sky = createSky(R, mob0)
    T1.material.uniforms.uDetail.value = sky.noise
    T2.material.uniforms.uDetail.value = sky.noise
    performance.mark('novagen-after-sky')
    await pause()
    const onTextureReady = () =>
      window.dispatchEvent(new Event('mountain-active'))
    const cloudSea = createClouds(PK, mob0, onTextureReady)
    S.add(cloudSea.mesh)
    const planet = createWorld(cloudSea.texture, sky.noise, onTextureReady)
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
        uniforms: { uSun: { value: SUN }, uT: { value: 0 } },
        vertexShader:
          'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader:
          'uniform vec3 uSun;uniform float uT;varying vec3 vW;' +
          NZ +
          `void main(){vec3 V=normalize(cameraPosition-vW);vec2 p=vW.xz*.6;
vec3 N=normalize(vec3((fb(p+uT*.05)-.5)*.3,1.,(fb(p*1.3-uT*.04+9.)-.5)*.3));vec3 R=reflect(-V,N);float fr=pow(1.-max(dot(V,N),0.),3.)*.9+.1;
vec3 c=mix(vec3(.015,.035,.07),skyC(vec3(R.x,abs(R.y),R.z),uSun),fr);c+=vec3(1.,.8,.6)*pow(max(dot(R,uSun),0.),90.)*1.6;
float dist=length(vW-cameraPosition);c=mix(c,fogC(-V,uSun),(1.-exp(-dist*.0062))*.8);float edge=1.-smoothstep(55.,90.,max(abs(vW.x),abs(vW.z)));gl_FragColor=vec4(pow(1.-exp(-c*1.3),vec3(1.12)),.8*edge);}`,
      }),
    )
    lake.rotation.x = -Math.PI / 2
    lake.position.y = WL
    if (mob0)
      lake.material.fragmentShader = `uniform float uT; varying vec3 vW;
      void main(){float ripple=sin(vW.x*1.8+uT*.25)*sin(vW.z*2.2-uT*.2);float f=1.-exp(-length(vW-cameraPosition)*.009);vec3 col=mix(vec3(.015,.035,.065),vec3(.055,.085,.14),f);float edge=1.-smoothstep(55.,90.,max(abs(vW.x),abs(vW.z)));gl_FragColor=vec4(col+ripple*.006,.94*edge);}`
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
    const NS = mob0 ? 700 : 3200,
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
        'uniform float uT;uniform vec3 uCam;attribute float aS;varying float vAlpha;void main(){vec3 p=position;p.y-=uT*(1.5+aS*1.4);p.x+=uT*(.65+aS*.5)+sin(uT*.8+aS*20.)*.7+sin(uT*.23+aS*6.)*1.5;p=mod(p-uCam+vec3(30.,20.,30.),vec3(60.,40.,60.))-vec3(30.,20.,30.)+uCam;vec4 mv=viewMatrix*vec4(p,1.);float depth=-mv.z;vAlpha=smoothstep(.6,3.,depth)*(1.-smoothstep(24.,48.,depth));gl_PointSize=clamp((32.+aS*42.)/max(depth,.1),1.,8.);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'varying float vAlpha;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.08,.5,d))*vAlpha;if(a<.02)discard;gl_FragColor=vec4(.96,.98,1.,a*.9);}',
    })
    const snowfall = new THREE.Points(sg, snowM)
    snowfall.frustumCulled = false
    S.add(snowfall)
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
    let coveredAt = Infinity
    let layoutAt = Infinity
    const endOfJourney = () => {
      const summitTop = products
        ? products.getBoundingClientRect().top + scrollY
        : document.documentElement.scrollHeight - innerHeight
      coveredAt = world
        ? summitTop + innerHeight * (reduce ? 0.4 : 1.45)
        : Infinity
      layoutAt = world
        ? world.getBoundingClientRect().top + scrollY - innerHeight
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
      const targetJourney = THREE.MathUtils.clamp(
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
      travel =
        snap || !live
          ? targetJourney
          : travel + (targetJourney - travel) * (1 - Math.exp(-dt * 7))
      const journey = travel
      us = snap || !live ? u : us + (u - us) * (1 - Math.exp(-dt * 7))
      const renderPlanet = (target: THREE.WebGLRenderTarget | null = null) =>
        planet.render(
          R,
          journey,
          Math.min(exploration, 1),
          act,
          dt,
          reduce,
          viewWidth,
          viewHeight,
          THREE.MathUtils.smoothstep(scrollY, layoutAt, layoutAt + viewHeight * 0.8),
          target,
        )
      if (journey >= 0.34) {
        tag.style.opacity = '0'
        // Reuse the antialiased adaptive target for the globe on Retina phones.
        // The mountain sky still renders at native display resolution.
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
      sky.update(C, t)
      cloudSea.update(t)
      lake.material.uniforms.uT.value = t
      mists.forEach((m) => (m.material.uniforms.uT.value = t))
      snowM.uniforms.uT.value = t
      snowM.uniforms.uCam.value.copy(p)
      MK.position.set(PK.x, PK.y + 1.9 + Math.sin(t * 1.2) * 0.07, PK.z)
      MK.rotation.y = Math.atan2(p.x - PK.x, p.z - PK.z)
      const summitFocus = THREE.MathUtils.smoothstep(us, 0.65, 1)
      const launchGlow = reduce
        ? 0
        : THREE.MathUtils.smoothstep(journey, 0, 0.15)
      mg.material.opacity = 0.65 + 0.18 * Math.sin(t * 1.2) + launchGlow * 0.17
      mg.scale.setScalar(5.5 + summitFocus * 1.2 + launchGlow * 5)
      summitRingMaterial.uniforms.time.value = t
      summitRingMaterial.uniforms.opacity.value = 0.28 + summitFocus * 0.5
      summitRing.scale.setScalar(1 + launchGlow * 2.5)
      summitRing.rotation.z = reduce ? 0 : t * 0.035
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
        Math.abs(us - Math.min(1, scrollY / scrollRange)) > 0.001 ||
        Math.abs(
          travel -
            THREE.MathUtils.clamp(
              (scrollY - scrollRange) / Math.max(1, coveredAt - scrollRange),
              0,
              1,
            ),
        ) > 0.001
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
    window.addEventListener('resize', onResize)
    window.visualViewport?.addEventListener('resize', onResize)
    const canvasObserver = new ResizeObserver(onResize)
    canvasObserver.observe(cv)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('mountain-active', onActive)
    document.addEventListener('visibilitychange', onVisibility)
    performance.mark('novagen-before-frame')
    size()
    cv.dataset.ready = 'true'
    performance.mark('novagen-scene-ready')
    if (live) animationId = requestAnimationFrame(loop)
    let disposed = false
    const warmPlanetTimer = window.setTimeout(() => {
      void planet.prepare(R, () => disposed)
    }, 200)
    return () => {
      disposed = true
      clearTimeout(warmPlanetTimer)
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
      canvasObserver.disconnect()
      terrainTarget.dispose()
      sky.dispose()
      planet.dispose()
      cancelAnimationFrame(resizeFrame)
      viewportObserver.disconnect()
      S.remove(cloudSea.mesh)
      cloudSea.dispose()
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
      resources.forEach((resource) => resource.dispose())
      R.dispose()
      delete cv.dataset.ready
      tag.style.opacity = '0'
    }
  }
}
