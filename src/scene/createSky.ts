import * as THREE from 'three'

/** Full-resolution sky. Noise comes from a small filtered texture, avoiding
 * precision-dependent sin/hash artifacts on mobile GPUs. */
export function createSky(renderer: THREE.WebGLRenderer, mobile = false) {
  const scene = new THREE.Scene()
  const pixels = new Uint8Array(128 * 128 * 4)
  let seed = 1729
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    pixels[i] = pixels[i + 1] = pixels[i + 2] = seed >>> 24
    pixels[i + 3] = 255
  }
  const noise = new THREE.DataTexture(pixels, 128, 128, THREE.RGBAFormat)
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping
  noise.magFilter = noise.minFilter = THREE.LinearFilter
  noise.needsUpdate = true
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    extensions: { derivatives: true },
    uniforms: { uNoise: { value: noise } },
    vertexShader: `varying vec3 vDirection;
      void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      uniform sampler2D uNoise;
      varying vec3 vDirection;
      float noise2(vec2 p){
        vec2 cell=floor(p),f=fract(p);
        f=f*f*f*(f*(f*6.-15.)+10.);
        return texture2D(uNoise,(cell+f+.5)/128.).r;
      }
      float clouds(vec2 p){
        float sum=0.,weight=.5;mat2 rotate=mat2(.8,-.6,.6,.8);
        for(int i=0;i<5;i++){
          float footprint=max(length(dFdx(p)),length(dFdy(p)));
          float filtered=mix(noise2(p),.5,smoothstep(.35,1.2,footprint));
          sum+=weight*filtered;p=rotate*p*2.03+7.1;weight*=.5;
        }
        return sum;
      }
      void main(){
        vec3 direction=normalize(vDirection);float height=max(direction.y,0.);
        // Moonlit clouds fade into a deep blue zenith.
        float horizon=exp(-height*6.);
        vec3 color=mix(vec3(.009,.021,.061),vec3(.19,.265,.38),horizon);
        vec2 p=direction.xz/(height+.32)*2.15;
        float field=clouds(p*vec2(.78,1.45));
        float coverage=smoothstep(.47,.73,field)*smoothstep(.01,.23,height);
        vec3 cloud=mix(vec3(.126,.175,.263),vec3(.046,.069,.126),smoothstep(.42,.72,field));
        gl_FragColor=vec4(mix(color,cloud,coverage*.87),coverage);
      }
    `,
  })
  const geometry = new THREE.SphereGeometry(600, 32, 16)
  const sky = new THREE.Mesh(geometry, material)
  sky.frustumCulled = false
  scene.add(sky)
  // Bake cloud color and coverage together. Only the clouds drift.
  const cubeTarget = new THREE.WebGLCubeRenderTarget(mobile ? 512 : 1024, {
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: true,
    depthBuffer: false,
  })
  const capture = new THREE.CubeCamera(0.1, 1400, cubeTarget)
  capture.update(renderer, scene)
  const displayMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uSky: { value: cubeTarget.texture },
      uNoise: { value: noise },
      uTime: { value: 0 },
      uViewport: { value: new THREE.Vector2() },
    },
    vertexShader: material.vertexShader,
    fragmentShader: `
      uniform vec2 uViewport;uniform sampler2D uNoise;uniform samplerCube uSky;uniform float uTime;varying vec3 vDirection;
      void main(){
        vec3 d=normalize(vDirection);float angle=uTime*.0025;
        vec3 cloudDirection=vec3(d.x*cos(angle)-d.z*sin(angle),d.y,d.x*sin(angle)+d.z*cos(angle));
        vec4 sky=textureCube(uSky,cloudDirection);
        vec3 color=sky.rgb;
        vec2 uv=d.xz/(1.+max(d.y,0.))*185.;
        float seed=texture2D(uNoise,(floor(uv)+.5)/128.).r;
        vec2 offset=fract(vec2(73.1,137.6)*seed)*.66+.17;
        vec2 delta=fract(uv)-offset;
        float star=exp(-dot(delta,delta)*155.)*smoothstep(.963,1.,seed);
        color+=vec3(.66,.76,.9)*star*(1.-sky.a)*smoothstep(.08,.36,d.y);
        color+=vec3(.036,.057,.091)*pow(max(dot(d,normalize(vec3(-.62,.38,-.69))),0.),9.);
        // A short meteor every 22 seconds, dimmed where clouds obscure it.
        float phase=mod(uTime+16.,22.);
        if(phase<1.1 && uTime>0.){
          vec2 q=gl_FragCoord.xy/uViewport;
          float y=.82+.09*sin(floor((uTime+16.)/22.)*7.);
          vec2 v=q-vec2(.84-phase*.36,y-phase*.19);
          float tail=exp(-abs(v.y-v.x*.528)*750.)*exp(-max(v.x,0.)*26.);
          color+=vec3(.54,.73,.94)*tail*step(0.,v.x)*sin(phase*2.855)*(1.-sky.a);
        }
        float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        color+=(grain-.5)/255.;gl_FragColor=vec4(color,1.);
      }
    `,
  })
  sky.material = displayMaterial
  material.dispose()
  return {
    scene,
    reflection: cubeTarget.texture,
    noise,
    update(camera: THREE.Camera, time: number) {
      sky.position.copy(camera.position)
      displayMaterial.uniforms.uTime.value = time
      renderer.getDrawingBufferSize(displayMaterial.uniforms.uViewport.value)
    },
    dispose() {
      noise.dispose()
      geometry.dispose()
      displayMaterial.dispose()
      cubeTarget.dispose()
    },
  }
}
