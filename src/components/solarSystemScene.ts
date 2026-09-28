import { createConstellationScene } from './constellationScene'

type Options = {
  width: number
  height: number
  time: number
  pointerX: number
  pointerY: number
  progress: number
  opacity: number
  quality: number
}

const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

// Analytic ray/sphere and ray/plane intersections: real perspective and occlusion,
// with one bounded shader pass, no meshes, texture downloads or ray marching.
const fragment = `
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform float progress;
uniform vec2 pointer;
uniform vec4 bodies[6];
const float PI = 3.14159265;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  vec2 k=i.xy+vec2(37.0,17.0)*i.z;
  return mix(mix(mix(hash(k),hash(k+vec2(1,0)),f.x),mix(hash(k+vec2(0,1)),hash(k+vec2(1,1)),f.x),f.y),
    mix(mix(hash(k+vec2(37,17)),hash(k+vec2(38,17)),f.x),mix(hash(k+vec2(37,18)),hash(k+vec2(38,18)),f.x),f.y),f.z);
}
float sphere(vec3 ro, vec3 rd, vec4 body) {
  vec3 oc=ro-body.xyz;
  float b=dot(oc,rd), c=dot(oc,oc)-body.w*body.w, h=b*b-c;
  if(h<0.0) return 10000.0;
  float t=-b-sqrt(h);
  return t>0.0?t:10000.0;
}
vec3 surface(vec3 n, int id) {
  float a=time*(id==3?0.1:0.045);
  n.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xz;
  float terrain=noise(n*5.0)*0.65+noise(n*14.0)*0.25+noise(n*35.0)*0.1;
  if(id==1) return mix(vec3(0.17,0.11,0.09),vec3(0.66,0.35,0.18),terrain);
  if(id==2) {
    vec3 c=mix(vec3(0.018,0.075,0.13),vec3(0.12,0.27,0.19),smoothstep(0.49,0.58,terrain));
    float clouds=smoothstep(0.6,0.77,noise(n*9.0+vec3(time*0.012,0,0)));
    return mix(c,vec3(0.79,0.83,0.8),max(clouds,smoothstep(0.82,0.97,abs(n.y)))*0.9);
  }
  if(id==3) {
    float bands=sin(n.y*38.0+terrain*5.0)*0.5+0.5;
    return mix(vec3(0.34,0.20,0.13),vec3(0.79,0.63,0.43),bands*0.65+terrain*0.35);
  }
  if(id==4) return mix(vec3(0.31,0.24,0.16),vec3(0.79,0.7,0.49),0.45+sin(n.y*32.0+terrain*3.0)*0.18+terrain*0.25);
  return mix(vec3(0.035,0.10,0.18),vec3(0.22,0.42,0.52),terrain+sin(n.y*20.0)*0.06);
}
vec3 sky(vec3 rd) {
  vec2 uv=vec2(atan(rd.z,rd.x)/(2.0*PI)+0.5,asin(rd.y)/PI+0.5);
  vec2 cell=floor(uv*vec2(1100,550));
  vec2 local=fract(uv*vec2(1100,550))-0.5;
  float seed=hash(cell);
  float stars=exp(-dot(local,local)*42.0)*step(0.935,seed);
  vec3 starColor=mix(vec3(0.62,0.78,1.0),vec3(1.0,0.86,0.64),hash(cell+17.0));
  vec3 col=vec3(0.003,0.004,0.008)+starColor*stars*1.8;
  // Sparse bright foreground stars: soft halos and restrained diffraction spikes.
  vec2 brightGrid=uv*vec2(240,120);
  vec2 brightLocal=fract(brightGrid)-0.5;
  float brightSeed=hash(floor(brightGrid)+43.0);
  float core=exp(-dot(brightLocal,brightLocal)*180.0);
  float halo=exp(-dot(brightLocal,brightLocal)*24.0)*0.14;
  float rays=exp(-abs(brightLocal.x)*130.0-abs(brightLocal.y)*18.0)
    +exp(-abs(brightLocal.y)*130.0-abs(brightLocal.x)*18.0);
  float shimmer=0.85+0.15*sin(time*0.65+brightSeed*100.0);
  col+=mix(vec3(0.7,0.83,1.0),vec3(1.0,0.89,0.7),brightSeed)
    *(core*2.8+halo+rays*0.25)*step(0.975,brightSeed)*shimmer;
  // A distant spiral galaxy lives on the sky sphere, so it follows camera rotation.
  vec2 g=vec2(atan(rd.x,-rd.z)+0.45,asin(rd.y)-0.06);
  g=mat2(0.91,-0.41,0.41,0.91)*g;
  g.y*=2.8;
  float r=length(g), theta=atan(g.y,g.x);
  float arms=pow(0.5+0.5*cos(theta*3.0-log(r+0.045)*6.5),5.0);
  float dust=noise(vec3(g*32.0,2.0));
  float envelope=exp(-r*r*6.0);
  col+=mix(vec3(0.22,0.16,0.30),vec3(0.48,0.34,0.20),exp(-r*7.0))*envelope*(0.22+arms*1.15)*(0.4+dust);
  col+=vec3(0.9,0.66,0.36)*exp(-r*r*160.0);
  // Dense stellar clusters follow the spiral arms without extra geometry.
  vec2 clusterGrid=g*480.0;
  vec2 clusterLocal=fract(clusterGrid)-0.5;
  float cluster=exp(-dot(clusterLocal,clusterLocal)*38.0)
    *step(0.86,hash(floor(clusterGrid)))*envelope*(0.15+arms);
  col+=vec3(0.72,0.78,1.0)*cluster*1.1;
  return col;
}
void main() {
  vec2 q=(gl_FragCoord.xy*2.0-resolution)/min(resolution.x,resolution.y);
  float yaw=0.18+sin(time*0.025)*0.10+pointer.x*0.38+progress*0.42;
  float elevation=0.42+pointer.y*0.15+progress*0.08;
  float distance=15.5-progress*1.3;
  vec3 ro=vec3(sin(yaw)*cos(elevation),sin(elevation),cos(yaw)*cos(elevation))*distance;
  vec3 forward=normalize(-ro);
  vec3 right=normalize(cross(forward,vec3(0,1,0)));
  vec3 up=cross(right,forward);
  vec3 rd=normalize(forward*1.75+right*q.x+up*(q.y+0.08));
  vec3 col=sky(rd);
  float nearest=10000.0;
  int hit=-1;
  for(int i=0;i<6;i++) {
    float t=sphere(ro,rd,bodies[i]);
    if(t<nearest) {nearest=t;hit=i;}
  }
  if(hit==0) {
    vec3 n=normalize(ro+rd*nearest);
    float grain=noise(n*24.0+vec3(0,time*0.15,0))*0.6+noise(n*60.0)*0.4;
    col=mix(vec3(1.0,0.34,0.06),vec3(1.0,0.81,0.36),grain)*2.4;
  }
  for(int i=1;i<6;i++) {
    if(hit==i) {
      vec3 p=ro+rd*nearest;
      vec3 n=normalize(p-bodies[i].xyz), light=normalize(-p);
      float diffuse=max(dot(n,light),0.0), shadow=1.0;
      for(int j=1;j<6;j++) {
        if(j!=i && sphere(p+n*0.015,light,bodies[j])<length(p)) shadow=0.12;
      }
      vec3 base=surface(n,i);
      float rim=pow(1.0-max(dot(n,-rd),0.0),3.5);
      col=base*(0.15+diffuse*shadow*1.85);
      col+=vec3(0.22,0.42,0.58)*rim*max(dot(n,light)+0.35,0.0)*(i==2?1.2:0.45);
    }
  }
  // Saturn-like ring plane: the sphere depth hides the far side automatically.
  vec3 normal=normalize(vec3(0.15,1.0,0.28));
  float denom=dot(rd,normal);
  if(abs(denom)>0.001) {
    float t=dot(bodies[4].xyz-ro,normal)/denom;
    vec3 rp=ro+rd*t-bodies[4].xyz;
    float radius=length(rp)/bodies[4].w;
    if(t>0.0 && t<nearest && radius>1.3 && radius<2.35) {
      float gap=1.0-smoothstep(1.87,1.9,radius)*(1.0-smoothstep(1.96,1.98,radius));
      float bands=0.5+0.5*sin(radius*95.0);
      float alpha=(0.28+bands*0.35)*gap;
      vec3 ringLight=normalize(-(ro+rd*t));
      float shadow=sphere(ro+rd*t+ringLight*0.03,ringLight,bodies[4])<length(ro+rd*t)?0.15:1.0;
      col=mix(col,vec3(0.95,0.78,0.53)*(0.12+shadow*0.88),alpha);
      nearest=t;
    }
  }
  // Warm stellar corona, occluded by planets and rings in front of the sun.
  float sunAlong=dot(-ro,rd);
  float sunDistance=length(ro+rd*sunAlong);
  if(sunAlong>0.0 && (hit==0 || nearest>sunAlong)) {
    float corona=exp(-max(0.0,sunDistance-bodies[0].w)*1.65)*0.62;
    float bloom=0.22/(0.35+sunDistance*sunDistance);
    col+=vec3(1.0,0.48,0.15)*(corona+bloom);
  }
  // Thin orbit paths sit on the world plane and obey planet occlusion.
  if(abs(rd.y)>0.001) {
    float t=-ro.y/rd.y;
    if(t>0.0 && t<nearest) {
      float r=length((ro+rd*t).xz), orbit=0.0;
      orbit+=exp(-abs(r-2.25)*95.0);
      orbit+=exp(-abs(r-3.6)*95.0);
      orbit+=exp(-abs(r-5.15)*95.0);
      orbit+=exp(-abs(r-7.2)*95.0);
      orbit+=exp(-abs(r-9.1)*95.0);
      col+=vec3(0.14,0.15,0.17)*orbit*0.28;
    }
  }
  col=vec3(1.0)-exp(-col*1.05);
  if(hit>=0) col=pow(col,vec3(0.82));
  col*=1.0-0.22*smoothstep(0.6,2.0,length(q));
  gl_FragColor=vec4(col,1.0);
}
`

export function createSolarSystemScene(glow: HTMLCanvasElement) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  })
  const fallback = createConstellationScene(glow)
  let disposed = false
  let lost = false
  let program: WebGLProgram | null = null
  let buffer: WebGLBuffer | null = null
  const uniforms: Record<string, WebGLUniformLocation | null> = {}
  const bodies = new Float32Array(24)
  const orbits = [0, 2.25, 3.6, 5.15, 7.2, 9.1]
  const radii = [1.0, 0.29, 0.62, 1.15, 0.95, 0.78]
  const phases = [0, 1.1, 3.5, 5.9, 2.7, 0.6]
  const speeds = [0, 0.13, 0.085, 0.04, 0.024, 0.016]
  const onLost = (event: Event) => {
    event.preventDefault()
    lost = true
  }
  canvas.addEventListener('webglcontextlost', onLost)
  const shaders: WebGLShader[] = []
  if (gl) {
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
    }
    const vs = compile(gl.VERTEX_SHADER, vertex),
      fs = compile(gl.FRAGMENT_SHADER, fragment)
    if (vs && fs) {
      program = gl.createProgram()
      if (program) {
        gl.attachShader(program, vs)
        gl.attachShader(program, fs)
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.deleteProgram(program)
          program = null
        }
      }
    }
    shaders.forEach((shader) => gl.deleteShader(shader))
    if (program) {
      gl.useProgram(program)
      buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      )
      const position = gl.getAttribLocation(program, 'position')
      gl.enableVertexAttribArray(position)
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
      for (const key of [
        'resolution',
        'time',
        'progress',
        'pointer',
        'bodies[0]',
      ])
        uniforms[key] = gl.getUniformLocation(program, key)
    }
  }
  const render = (context: CanvasRenderingContext2D, options: Options) => {
    if (disposed) return
    if (!gl || !program || lost) {
      fallback(context, options)
      return
    }
    const {
      width,
      height,
      time,
      progress,
      pointerX,
      pointerY,
      opacity,
      quality,
    } = options
    const ratio =
      Math.min(1.25, Math.sqrt(700_000 / (width * height))) * quality
    const w = Math.max(1, Math.round(width * ratio)),
      h = Math.max(1, Math.round(height * ratio))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
    for (let i = 0; i < 6; i++) {
      const angle = phases[i] + time * speeds[i] + progress * 0.12
      bodies[i * 4] = Math.cos(angle) * orbits[i]
      bodies[i * 4 + 1] = i === 0 ? 0 : Math.sin(angle) * 0.12
      bodies[i * 4 + 2] = Math.sin(angle) * orbits[i]
      bodies[i * 4 + 3] = radii[i]
    }
    gl.uniform2f(uniforms.resolution, w, h)
    gl.uniform1f(uniforms.time, time)
    gl.uniform1f(uniforms.progress, progress)
    gl.uniform2f(uniforms.pointer, pointerX, pointerY)
    gl.uniform4fv(uniforms['bodies[0]'], bodies)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    context.save()
    context.globalCompositeOperation = 'source-over'
    context.globalAlpha = opacity
    context.drawImage(canvas, 0, 0, width, height)
    context.restore()
  }
  return {
    render,
    get mode() {
      return gl && program && !lost ? 'webgl' : 'fallback'
    },
    dispose() {
      disposed = true
      canvas.removeEventListener('webglcontextlost', onLost)
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer)
        if (program) gl.deleteProgram(program)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
    },
  }
}
