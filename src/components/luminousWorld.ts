import { createTerrain } from './terrainScene'
import { harborLighting } from './harborLighting'
import { ventures, categoryOf } from '../data/portfolio'

type Vec = [number, number, number]
const blend = (a: Vec, b: Vec, t: number): Vec =>
  a.map((v, i) => v + (b[i] - v) * t) as Vec
const ease = (t: number) => {
  t = Math.max(0, Math.min(1, t))
  return t * t * (3 - 2 * t)
}

export function createImmersiveScene(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!gl) return null
  const shaders: WebGLShader[] = []
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)
    if (!shader) return null
    shaders.push(shader)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
  }
  const vertex = compile(
    gl.VERTEX_SHADER,
    'attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}',
  )
  const fragment = compile(
    gl.FRAGMENT_SHADER,
    `precision highp float;
    varying vec2 uv;uniform sampler2D source;uniform vec3 eye;uniform vec3 focus;uniform vec2 resolution;
    ${harborLighting}
    vec3 toneMap(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
    void main(){
      vec4 scene=texture2D(source,uv);
      vec3 forward=normalize(focus-eye),right=normalize(cross(forward,vec3(0.,1.,0.))),up=cross(right,forward);
      vec2 screen=uv*2.-1.;
      vec3 ray=normalize(forward+right*screen.x*(resolution.x/resolution.y)/1.8+up*screen.y/1.8);
      vec3 col=mix(atmosphere(ray),scene.rgb,clamp(scene.a,0.,1.));
      col=pow(toneMap(col*1.10),vec3(1./2.2));
      float vignette=1.-smoothstep(.35,.85,length((uv-.5)*vec2(1.,.8)))*.12;
      gl_FragColor=vec4(col*vignette,1.);
    }`,
  )
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) {
    shaders.forEach((s) => gl.deleteShader(s))
    if (program) gl.deleteProgram(program)
    return null
  }
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    shaders.forEach((s) => gl.deleteShader(s))
    gl.deleteProgram(program)
    return null
  }
  const quad = gl.createBuffer(),
    texture = gl.createTexture(),
    framebuffer = gl.createFramebuffer(),
    depth = gl.createRenderbuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  )
  const position = gl.getAttribLocation(program, 'position')
  const uniforms = Object.fromEntries(
    ['source', 'eye', 'focus', 'resolution'].map((n) => [
      n,
      gl.getUniformLocation(program, n),
    ]),
  )
  const terrain = createTerrain(gl, () =>
    canvas.dispatchEvent(new Event('scene-ready')),
  )
  if (!terrain) {
    shaders.forEach((s) => gl.deleteShader(s))
    gl.deleteProgram(program)
    gl.deleteBuffer(quad)
    gl.deleteTexture(texture)
    gl.deleteFramebuffer(framebuffer)
    gl.deleteRenderbuffer(depth)
    return null
  }
  const maxSize = Math.min(
    gl.getParameter(gl.MAX_TEXTURE_SIZE),
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
  )
  const mobile = canvas.clientWidth < 650
  let pixelBudget = mobile ? 1100000 : 2400000
  let totalFrames = 0,
    lastWidth = 0,
    lastHeight = 0
  const resize = () => {
    const scale = Math.min(
      devicePixelRatio || 1,
      2,
      maxSize / Math.max(canvas.clientWidth, canvas.clientHeight),
      Math.sqrt(
        pixelBudget / Math.max(1, canvas.clientWidth * canvas.clientHeight),
      ),
    )
    const width = Math.max(1, Math.round(canvas.clientWidth * scale)),
      height = Math.max(1, Math.round(canvas.clientHeight * scale))
    if (width === lastWidth && height === lastHeight) return
    lastWidth = width
    lastHeight = height
    canvas.width = width
    canvas.height = height
    canvas.dataset.resolution = width + 'x' + height
    canvas.dataset.pixelBudget = String(pixelBudget)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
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
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    )
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height)
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      depth,
    )
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }
  return {
    resize,
    adjustQuality(factor: number) {
      const next = Math.round(
        Math.max(
          mobile ? 450000 : 800000,
          Math.min(mobile ? 1800000 : 8294400, pixelBudget * factor),
        ),
      )
      if (next === pixelBudget) return
      pixelBudget = next
      resize()
    },
    draw(time: number, phase: number, x: number, y: number, selected = -1) {
      const compact = canvas.clientWidth < 650,
        arrival = ease(phase),
        model = ease(phase - 1),
        products = ease(phase - 2)
      let eye = blend([0, 4, compact ? 37 : 28], [11, 5, 27], arrival)
      eye = blend(eye, [8, 7, -6], model)
      eye = blend(eye, compact ? [28, 12, -20] : [0, 6, -35], products)
      eye[0] += x * 0.7
      eye[1] += y * 0.4
      let focus = blend(
        compact ? [0, -2.1, 0] : [-5, 2.6, -2],
        compact ? [0, 2, -5] : [9, 3, -8],
        arrival,
      )
      focus = blend(focus, [0, 4, -60], model)
      focus = blend(focus, [0, 4, -85], products)
      const hex =
        selected >= 0 && ventures[selected]
          ? categoryOf(ventures[selected].categoryId).color.slice(1)
          : '90d8ef'
      const color = [0, 2, 4].map(
        (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
      ) as Vec
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      gl.disableVertexAttribArray(position)
      terrain.draw(
        eye,
        focus,
        canvas.width,
        canvas.height,
        time,
        phase,
        selected,
        color,
        framebuffer,
      )
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.disable(gl.DEPTH_TEST)
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, quad)
      gl.enableVertexAttribArray(position)
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.uniform1i(uniforms.source, 0)
      gl.uniform3fv(uniforms.eye, eye)
      gl.uniform3fv(uniforms.focus, focus)
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
      gl.bindTexture(gl.TEXTURE_2D, null)
      canvas.dataset.renderer = 'webgl'
      canvas.dataset.frame = String(++totalFrames)
    },
    dispose() {
      terrain.dispose()
      gl.deleteBuffer(quad)
      gl.deleteTexture(texture)
      gl.deleteFramebuffer(framebuffer)
      gl.deleteRenderbuffer(depth)
      gl.deleteProgram(program)
      shaders.forEach((s) => gl.deleteShader(s))
    },
  }
}
