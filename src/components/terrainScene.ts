import { harborLighting } from './harborLighting'
import { harborGeometry } from './harborGeometry'
import scanUrl from '../assets/models/liberty-scan.bin.gz?url'
import cityUrl from '../assets/models/lower-manhattan.f32.gz?url'

async function readGeometry(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Unable to load scene geometry')
  let bytes = await response.arrayBuffer()
  const signature = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength))
  if (signature[0] === 0x1f && signature[1] === 0x8b) {
    bytes = await new Response(
      new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),
    ).arrayBuffer()
  }
  return bytes
}
let cityPromise: Promise<Float32Array> | undefined
function loadCity() {
  return (cityPromise ??= readGeometry(cityUrl)
    .then((bytes) => {
      const data = new Float32Array(bytes)
      if (!data.length || data.length % 21)
        throw new Error('Invalid city geometry')
      return data
    })
    .catch((error) => {
      cityPromise = undefined
      throw error
    }))
}

let scanPromise: Promise<Float32Array> | undefined
function loadScan() {
  return (scanPromise ??= fetch(scanUrl)
    .then(async (response) => {
      if (!response.ok) throw new Error('Unable to load Liberty scan')
      let bytes = await response.arrayBuffer()
      const signature = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength))
      // Vite serves .gz with Content-Encoding: gzip, so fetch already decodes it.
      // Static servers may return the compressed bytes without that header.
      if (signature[0] === 0x1f && signature[1] === 0x8b) {
        const decoded = new Blob([bytes])
          .stream()
          .pipeThrough(new DecompressionStream('gzip'))
        bytes = await new Response(decoded).arrayBuffer()
      }
      const packed = new Int16Array(bytes)
      if (!packed.length || packed.length % 18)
        throw new Error('Invalid scan geometry')
      const result = new Float32Array((packed.length / 6) * 7)
      for (let i = 0; i < packed.length / 6; i++) {
        for (let j = 0; j < 6; j++)
          result[i * 7 + j] = (packed[i * 6 + j] / 32767) * (j < 3 ? 20 : 1)
        result[i * 7 + 6] =
          result[i * 7 + 1] < 0.7 ? 0 : result[i * 7 + 1] > 11.6 ? 3 : 2
      }
      return result
    })
    .catch((error) => {
      scanPromise = undefined
      throw error
    }))
}
// Procedural harbor, patinated copper sculpture, illuminated facades and water.
// Scan is bundled locally; no third-party requests are made by the website.
type Vec3 = [number, number, number]
const vertex = `precision highp float;
attribute vec3 position;attribute vec4 normal;
uniform vec3 eye;uniform vec3 focus;uniform vec2 resolution;
uniform float reflected;uniform float time;uniform float water;uniform float shadowPass;
varying vec3 world;varying vec3 surfaceNormal;varying float shade;varying vec3 shadowPosition;
vec3 lightProjection(vec3 p){
 vec3 l=normalize(vec3(-.62,.58,.52));
 vec3 r=normalize(cross(vec3(0.,1.,0.),l)),u=cross(l,r),q=p-vec3(0.,0.,-65.);
 return vec3(dot(q,r)/115.,dot(q,u)/115.,-dot(q,l)/180.);
}
void main(){
 vec3 p=position;
 if(water>.5){
  for(int i=0;i<4;i++){
   float f=float(i),angle=f*2.39996+.35;
   vec2 direction=vec2(cos(angle),sin(angle));
   p.y+=sin(dot(position.xz,direction)*(.22*pow(1.9,f))-time*(.42+f*.19))*(.10/(1.+f));
  }
 }
 world=p;surfaceNormal=normal.xyz;shade=normal.w;
 shadowPosition=lightProjection(p)*.5+.5;
 if(shadowPass>.5){gl_Position=vec4(lightProjection(p),1.);return;}
 if(reflected>.5)p.y=-9.-p.y;
 vec3 f=normalize(focus-eye),r=normalize(cross(f,vec3(0.,1.,0.))),u=cross(r,f),q=p-eye;
 float z=dot(q,f);gl_Position=vec4(dot(q,r)*1.8/(resolution.x/resolution.y),dot(q,u)*1.8,z*1.0004-.2,z);
}`
const fragment = `
precision highp float;
uniform vec3 eye;uniform float time;uniform float water;uniform float phase;
uniform float selected;uniform vec3 selectedColor;uniform float reflected;uniform float shadowPass;
uniform sampler2D shadowMap;uniform sampler2D reflectionMap;uniform vec2 resolution;uniform float shadowSize;
varying vec3 world;varying vec3 surfaceNormal;varying float shade;varying vec3 shadowPosition;
${harborLighting}
float unpackDepth(vec4 c){return dot(c,vec4(1./16777216.,1./65536.,1./256.,1.));}
vec4 packDepth(float v){vec4 c=fract(v*vec4(16777216.,65536.,256.,1.));return c-c.xxyz*vec4(0.,1./256.,1./256.,1./256.);}
float visibility(vec3 n){
 if(any(lessThan(shadowPosition,vec3(0.)))||any(greaterThan(shadowPosition,vec3(1.))))return 1.;
 float bias=max(.00012,.00065*(1.-max(dot(n,sunDirection()),0.))),sum=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
  float depth=unpackDepth(texture2D(shadowMap,shadowPosition.xy+vec2(float(x),float(y))/shadowSize));
  sum+=step(shadowPosition.z-bias,depth);
 }
 return .15+.85*sum/9.;
}
float pixelWidth(vec2 uv){
 #ifdef HAS_DERIVATIVES
 return max(length(fwidth(uv)),.002);
 #else
 return .035;
 #endif
}
vec2 seaSlope(vec2 p,float distance){
 vec2 slope=vec2(0.);
 for(int i=0;i<9;i++){
  float f=float(i),angle=f*2.39996+.35,frequency=.22*pow(1.9,f);
  vec2 direction=vec2(cos(angle),sin(angle));
  float amplitude=i<4?frequency*.10/(1.+f):.13/(1.+(f-4.)*.4);
  float filter=1.-smoothstep(80.,450.,distance*frequency/resolution.y*900.);
  float wave=dot(p,direction)*frequency-time*(.42+f*.19)+noise(p*.22+f*3.)*3.;
  slope+=direction*cos(wave+sin(wave*.37)*.45)*amplitude*filter;
 }
 return slope;
}
void main(){
 if(shadowPass>.5){gl_FragColor=packDepth(gl_FragCoord.z);return;}
 vec3 viewEye=eye;if(reflected>.5)viewEye.y=-9.-viewEye.y;
 vec3 n=normalize(surfaceNormal),v=normalize(viewEye-world);
 if(dot(n,v)<0.)n=-n;
 float distance=length(viewEye-world);vec3 col;
 if(water>.5){
  vec2 slope=seaSlope(world.xz,distance);
  n=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 ray=reflect(-v,n);
  float fresnel=.02+.98*pow(1.-max(dot(n,v),0.),5.);
  vec2 screen=gl_FragCoord.xy/resolution;
  vec2 distortion=slope*.026*(1.-smoothstep(10.,200.,distance));
  vec4 mirror=texture2D(reflectionMap,clamp(screen+distortion,vec2(.002),vec2(.998)));
  vec3 reflectedLight=mix(atmosphere(ray),mirror.rgb,mirror.a);
  vec3 deep=vec3(.008,.038,.044)*(1.+max(dot(n,sunDirection()),0.)*.5);
  col=mix(deep,reflectedLight,fresnel);
  vec3 halfVector=normalize(v+sunDirection());
  float sparkle=pow(max(dot(n,halfVector),0.),850.);
  if(sparkle>.003)col+=vec3(4.5,3.6,2.3)*sparkle*visibility(n);
  float shore=1.-smoothstep(.0,.22,abs(length(world.xz-vec2(1.,0.))-7.1));
  float foam=shore*smoothstep(.52,.72,fbm(world.xz*8.+time*.25));
  col=mix(col,vec3(.50,.58,.56),foam*.6);
 }else{
  float patch=fbm(world.xz*1.8+world.y*.55);
  float fine=noise(world.xz*95.+world.y*39.);
  float shadow=visibility(n);
  if(shade>2.5&&shade<3.5){
   col=surfaceLight(vec3(.72,.43,.09),n,v,.24,.85,shadow);
  }else if(shade>1.5&&shade<2.5){
   float patina=fbm(world.xy*2.1+world.z*.7);
   float streak=noise(vec2(world.x*18.+world.z*11.,world.y*.6));
   vec3 copper=mix(vec3(.035,.115,.092),vec3(.18,.34,.245),patina);
   copper*=.80+streak*.25+fine*.07;
   vec3 bump=vec3(noise(world.yz*60.),noise(world.xz*60.),noise(world.xy*60.))-.5;
   n=normalize(n+bump*.075);
   col=surfaceLight(copper,n,v,.68+patch*.16,.15,shadow);
  }else if(shade>.5){
   float building=hash(vec2(shade,shade*.73));
   float modern=step(.46,building);
   vec2 facade=vec2(abs(n.x)>.5?world.z:world.x,world.y);
   vec2 grid=vec2(mix(3.6,6.,building),mix(4.7,5.6,modern));
   vec2 uv=facade*grid,cell=floor(uv),tile=fract(uv);
   float aa=clamp(pixelWidth(uv),.008,.35);
   float edge=mix(.16,.055,modern);
   float glass=smoothstep(edge-aa,edge+aa,tile.x)*(1.-smoothstep(1.-edge-aa,1.-edge+aa,tile.x))*smoothstep(.10-aa,.10+aa,tile.y)*(1.-smoothstep(.88-aa,.88+aa,tile.y));
   glass*=1.-smoothstep(.65,.9,abs(n.y));
   vec3 stone=mix(vec3(.34,.27,.185),vec3(.16,.19,.22),building);
   if(building<.2)stone=vec3(.24,.125,.075);
   stone*=.93+patch*.1;
   vec3 glazing=mix(vec3(.028,.055,.065),vec3(.07,.16,.22),building);
   float room=hash(cell+shade*7.);
   glazing*=.55+room*.55;
   vec3 albedo=mix(stone,glazing,glass);
   col=surfaceLight(albedo,n,v,mix(.8,.18,glass),glass*.45,shadow);
   // Slightly different pane normals break up perfect procedural reflections.
   vec3 paneNormal=normalize(n+vec3(sin(cell.y*7.+shade),cos(cell.x*3.),sin(cell.x+cell.y))*.014*glass);
   vec3 reflectedSky=atmosphere(reflect(-v,paneNormal));
   float reflectance=mix(.07,.28,modern)+.6*pow(1.-max(dot(n,v),0.),5.);
   col=mix(col,reflectedSky,glass*reflectance);
   // Recessed lintels, vertical mullions and alternating interior blinds.
   float recess=smoothstep(.68,.91,tile.y)*(1.-modern)*glass;
   col*=1.-recess*.38;
   float mullion=1.-smoothstep(.025,.025+aa,min(tile.x,1.-tile.x));
   col=mix(col,col*.45,mullion*modern*(1.-abs(n.y)));
   float blinds=step(.68,room)*smoothstep(.47-aa,.5+aa,tile.y);
   col*=1.-blinds*glass*.2;
   float lit=step(.94,room)*glass;
   col+=vec3(.7,.40,.15)*lit*.35;
   float floorBand=1.-smoothstep(.025,.025+aa,min(tile.y,1.-tile.y));
   col*=1.-floorBand*.2*(1.-abs(n.y));
   float chosen=1.-step(.1,abs(shade-4.-selected));
   if(shade>3.5&&selected>=0.)col+=selectedColor*chosen*(glass*.8+.1)*smoothstep(2.,2.8,phase);
   if(abs(n.y)>.8)col=surfaceLight(vec3(.09,.10,.105),n,v,.92,0.,shadow);
  }else if(shade<-1.5){
   float vent=.7+.3*step(.45,fract(world.y*35.+world.x*14.));
   col=surfaceLight(vec3(.13,.15,.16)*vent,n,v,.48,.55,shadow);
  }else if(shade<-.5){
   vec3 grass=mix(vec3(.035,.06,.015),vec3(.12,.17,.045),patch);
   col=surfaceLight(grass*(.87+fine*.23),n,v,.95,0.,shadow);
  }else{
   vec2 masonry=vec2(abs(n.x)>.5?world.z:world.x,world.y)*vec2(2.2,3.5);
   if(abs(n.y)>.8)masonry=world.xz*2.;
   masonry.x+=mod(floor(masonry.y),2.)*.5;
   vec2 tile=fract(masonry);float aa=clamp(pixelWidth(masonry),.005,.10);
   float mortar=1.-smoothstep(.015,.015+aa,min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y)));
   float block=hash(floor(masonry));
   vec3 stone=vec3(.27,.255,.22)*(.78+block*.35+fine*.08);
   stone=mix(stone,vec3(.075,.08,.075),mortar*.65);
   col=surfaceLight(stone,n,v,.9,0.,shadow);
   col*=mix(.65,1.,smoothstep(-4.5,-3.5,world.y));
  }
 }
 float fog=1.-exp(-distance*.0018);
 col=mix(col,vec3(.43,.52,.58),fog*.55);
 gl_FragColor=vec4(col,1.);
}`
export function createTerrain(gl: WebGLRenderingContext, onReady: () => void) {
  const derivatives = gl.getExtension('OES_standard_derivatives')
  const shaders: WebGLShader[] = []
  const compile = (type: number, source: string) => {
    const s = gl.createShader(type)
    if (!s) return null
    shaders.push(s)
    gl.shaderSource(
      s,
      type === gl.FRAGMENT_SHADER && derivatives
        ? '#extension GL_OES_standard_derivatives : enable\n#define HAS_DERIVATIVES\n' +
            source
        : source,
    )
    gl.compileShader(s)
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
  }
  const vs = compile(gl.VERTEX_SHADER, vertex),
    fs = compile(gl.FRAGMENT_SHADER, fragment),
    program = gl.createProgram()
  if (!vs || !fs || !program) {
    shaders.forEach((s) => gl.deleteShader(s))
    if (program) gl.deleteProgram(program)
    return null
  }
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    shaders.forEach((s) => gl.deleteShader(s))
    gl.deleteProgram(program)
    return null
  }
  const vertices = harborGeometry()
  let landCount = vertices.length / 7
  const waterSegments = 112
  for (let row = 0; row < waterSegments; row++) {
    for (let col = 0; col < waterSegments; col++) {
      // Extend to the horizon, keeping most vertices near the foreground waves.
      const z = 60 - 1660 * (1 - row / waterSegments) ** 3
      const nextZ = 60 - 1660 * (1 - (row + 1) / waterSegments) ** 3
      const x = 1800 * ((col * 2) / waterSegments - 1) ** 3
      const nextX = 1800 * (((col + 1) * 2) / waterSegments - 1) ** 3
      const dx = nextX - x,
        dz = nextZ - z
      for (const p of [
        [x, z],
        [x, z + dz],
        [x + dx, z],
        [x + dx, z],
        [x, z + dz],
        [x + dx, z + dz],
      ])
        vertices.push(p[0], -4.5, p[1], 0, 1, 0, 1)
    }
  }
  const waterCount = vertices.length / 7 - landCount
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)
  let disposed = false
  let shadowDirty = true
  const baseCount = landCount
  let sculpture: Float32Array = new Float32Array(0)
  let city: Float32Array = new Float32Array(0)
  const upload = () => {
    if (disposed) return
    const combined = new Float32Array(
      vertices.length + sculpture.length + city.length,
    )
    combined.set(vertices.slice(0, baseCount * 7))
    combined.set(sculpture, baseCount * 7)
    combined.set(city, baseCount * 7 + sculpture.length)
    combined.set(
      vertices.slice(baseCount * 7),
      baseCount * 7 + sculpture.length + city.length,
    )
    landCount = baseCount + (sculpture.length + city.length) / 7
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, combined, gl.STATIC_DRAW)
    shadowDirty = true
    onReady()
  }
  void loadCity()
    .then((data) => {
      if (disposed) return
      city = data
      ;(gl.canvas as HTMLCanvasElement).dataset.city = 'nyc'
      upload()
    })
    .catch(() => {
      if (!disposed)
        (gl.canvas as HTMLCanvasElement).dataset.city = 'unavailable'
    })
  void loadScan()
    .then((scan) => {
      if (disposed) return
      sculpture = scan
      ;(gl.canvas as HTMLCanvasElement).dataset.sculpture = 'scan'
      upload()
    })
    .catch(() => {
      if (!disposed)
        (gl.canvas as HTMLCanvasElement).dataset.sculpture = 'unavailable'
    })
  const pos = gl.getAttribLocation(program, 'position'),
    normal = gl.getAttribLocation(program, 'normal')
  const uniforms = Object.fromEntries(
    [
      'eye',
      'focus',
      'resolution',
      'time',
      'water',
      'phase',
      'reflected',
      'selected',
      'selectedColor',
      'shadowPass',
      'shadowMap',
      'reflectionMap',
      'shadowSize',
    ].map((n) => [n, gl.getUniformLocation(program, n)]),
  )
  const maxTargetSize = Math.min(
    gl.getParameter(gl.MAX_TEXTURE_SIZE),
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
  )
  const shadowSize = Math.min(
    (gl.canvas as HTMLCanvasElement).clientWidth < 650 ? 1024 : 2048,
    maxTargetSize,
  )
  const target = () => ({
    texture: gl.createTexture(),
    framebuffer: gl.createFramebuffer(),
    depth: gl.createRenderbuffer(),
    width: 0,
    height: 0,
  })
  const shadowTarget = target(),
    reflectionTarget = target()
  let reflectionKey = ''
  let reflectionFrames = 0
  const allocate = (
    t: ReturnType<typeof target>,
    width: number,
    height: number,
  ) => {
    if (t.width === width && t.height === height) return
    t.width = width
    t.height = height
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, t.texture)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    )
    const filter = t === shadowTarget ? gl.NEAREST : gl.LINEAR
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.framebuffer)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      t.texture,
      0,
    )
    gl.bindRenderbuffer(gl.RENDERBUFFER, t.depth)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height)
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      t.depth,
    )
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw new Error('Harbor render target unavailable')
  }
  return {
    draw(
      eye: Vec3,
      focus: Vec3,
      width: number,
      height: number,
      time: number,
      phase: number,
      selected: number,
      selectedColor: Vec3,
      mainTarget: WebGLFramebuffer | null,
    ) {
      const nextReflectionKey =
        [...eye, ...focus, phase].map((v) => Math.round(v * 100)).join(',') +
        ':' +
        selected +
        ':' +
        width +
        ':' +
        height
      const refreshReflection =
        shadowDirty || nextReflectionKey !== reflectionKey
      allocate(shadowTarget, shadowSize, shadowSize)
      const reflectionScale = Math.min(
        0.65,
        1280 / width,
        maxTargetSize / height,
      )
      allocate(
        reflectionTarget,
        Math.max(1, Math.round(width * reflectionScale)),
        Math.max(1, Math.round(height * reflectionScale)),
      )
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(pos)
      gl.vertexAttribPointer(pos, 3, gl.FLOAT, false, 28, 0)
      gl.enableVertexAttribArray(normal)
      gl.vertexAttribPointer(normal, 4, gl.FLOAT, false, 28, 12)
      gl.uniform3fv(uniforms.eye, eye)
      gl.uniform3fv(uniforms.focus, focus)
      gl.uniform2f(uniforms.resolution, width, height)
      gl.uniform1f(uniforms.time, time)
      gl.uniform1f(uniforms.phase, phase)
      gl.uniform1f(uniforms.selected, selected)
      gl.uniform3fv(uniforms.selectedColor, selectedColor)
      gl.uniform1i(uniforms.shadowMap, 2)
      gl.uniform1i(uniforms.reflectionMap, 3)
      gl.uniform1f(uniforms.shadowSize, shadowSize)
      gl.uniform1f(uniforms.water, 0)
      gl.uniform1f(uniforms.reflected, 0)
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.activeTexture(gl.TEXTURE3)
      gl.bindTexture(gl.TEXTURE_2D, null)
      if (shadowDirty) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget.framebuffer)
        gl.viewport(0, 0, shadowSize, shadowSize)
        gl.clearColor(1, 1, 1, 1)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.uniform1f(uniforms.shadowPass, 1)
        gl.drawArrays(gl.TRIANGLES, 0, landCount)
        shadowDirty = false
      }
      gl.uniform1f(uniforms.shadowPass, 0)
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, shadowTarget.texture)
      gl.clearColor(0, 0, 0, 0)
      if (refreshReflection) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, reflectionTarget.framebuffer)
        gl.viewport(0, 0, reflectionTarget.width, reflectionTarget.height)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.uniform1f(uniforms.reflected, 1)
        gl.drawArrays(gl.TRIANGLES, 0, landCount)
        reflectionKey = nextReflectionKey
        ;(gl.canvas as HTMLCanvasElement).dataset.reflectionFrames = String(
          ++reflectionFrames,
        )
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, mainTarget)
      gl.viewport(0, 0, width, height)
      gl.uniform1f(uniforms.reflected, 0)
      gl.drawArrays(gl.TRIANGLES, 0, landCount)
      gl.uniform1f(uniforms.water, 1)
      gl.activeTexture(gl.TEXTURE3)
      gl.bindTexture(gl.TEXTURE_2D, reflectionTarget.texture)
      gl.drawArrays(gl.TRIANGLES, landCount, waterCount)
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.activeTexture(gl.TEXTURE0)
      gl.disable(gl.BLEND)
      gl.disableVertexAttribArray(pos)
      gl.disableVertexAttribArray(normal)
    },
    dispose() {
      disposed = true
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      shaders.forEach((s) => gl.deleteShader(s))
      for (const t of [shadowTarget, reflectionTarget]) {
        gl.deleteTexture(t.texture)
        gl.deleteFramebuffer(t.framebuffer)
        gl.deleteRenderbuffer(t.depth)
      }
    },
  }
}
