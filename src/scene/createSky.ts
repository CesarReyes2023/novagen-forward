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
    uniforms: { uNoise: { value: noise }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vDirection;
      void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      uniform sampler2D uNoise;
      uniform float uTime;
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
        vec3 color=mix(vec3(.055,.085,.16),vec3(.003,.008,.025),smoothstep(0.,.85,height));
        vec2 p=direction.xz/(height+.27)*3.4+vec2(uTime*.004,0.);
        float field=clouds(p);
        float coverage=smoothstep(.24,.59,field)*smoothstep(-.04,.14,direction.y);
        vec3 cloudColor=mix(vec3(.055,.08,.14),vec3(.36,.44,.57),smoothstep(.32,.68,field));
        color=mix(color,cloudColor,coverage*.94);
        color=1.-exp(-color*1.2);
        // Spatial dithering prevents visible 8-bit bands in dark sky gradients.

        gl_FragColor=vec4(color,1.);
      }
    `,
  })
  const geometry = new THREE.SphereGeometry(600, 32, 16)
  const sky = new THREE.Mesh(geometry, material)
  sky.frustumCulled = false
  scene.add(sky)
  // Bake clouds once. The display pass costs two texture reads per pixel,
  // instead of repeatedly evaluating five octaves at Retina resolution.
  const cubeTarget = new THREE.WebGLCubeRenderTarget(mobile ? 512 : 1024, {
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
    extensions: { derivatives: true },
    uniforms: {
      uSky: { value: cubeTarget.texture },
      uNoise: { value: noise },
      uTime: { value: 0 },
    },
    vertexShader: material.vertexShader,
    fragmentShader: `
      uniform samplerCube uSky;uniform sampler2D uNoise;uniform float uTime;varying vec3 vDirection;
      void main(){
        vec3 d=normalize(vDirection);float angle=uTime*.0025;
        vec3 cloudDirection=vec3(d.x*cos(angle)-d.z*sin(angle),d.y,d.x*sin(angle)+d.z*cos(angle));
        vec3 color=textureCube(uSky,cloudDirection).rgb;
        vec2 starUV=d.xz/(max(d.y,0.)+.7)*200.;
        float random=texture2D(uNoise,(floor(starUV)+.5)/128.).r;
        float aa=max(length(fwidth(starUV))*.6,.015);
        float star=(1.-smoothstep(max(0.,.075-aa),.075+aa,length(fract(starUV)-.5)))*step(.993,random);
        float clearSky=1.-smoothstep(.06,.2,color.b);
        color+=vec3(.7,.84,1.)*star*smoothstep(.25,.6,d.y)*clearSky;
        // Broad animated curtains, no extra render target or texture upload.
        float ribbon=.36+sin(d.x*5.+d.z*3.+uTime*.035)*.075+sin(d.z*13.-uTime*.055)*.02;
        float band=1.-smoothstep(.015,.11,abs(d.y-ribbon));
        float upper=1.-smoothstep(.0,.09,abs(d.y-ribbon-.095));
        float curtain=.55+.45*sin(d.x*32.+d.z*19.+uTime*.11);
        float visibility=smoothstep(.06,.25,d.y)*(.65+.35*clearSky);
        color+=(vec3(.025,.42,.28)*band*curtain+vec3(.16,.035,.25)*upper)*visibility;
        float moonAngle=dot(d,normalize(vec3(-.3,.38,-.86)));
        float moonHalo=smoothstep(.96,1.,moonAngle);
        color+=vec3(.09,.14,.23)*moonHalo*moonHalo*.6;
        float moonEdge=max(fwidth(moonAngle),.000015);
        float moon=smoothstep(.99965-moonEdge,.99965+moonEdge,moonAngle);
        if(moon>.001){float surface=texture2D(uNoise,d.xz*2.8).r;
          color+=vec3(.62,.72,.83)*moon*(.65+surface*.35)*(.35+.65*clearSky);}
        float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        color+=(grain-.5)/255.;gl_FragColor=vec4(color,1.);
      }
    `,
  })
  sky.material = displayMaterial
  material.dispose()
  return {
    scene,
    noise,
    update(camera: THREE.Camera, time: number) {
      sky.position.copy(camera.position)
      displayMaterial.uniforms.uTime.value = time
    },
    dispose() {
      noise.dispose()
      geometry.dispose()
      displayMaterial.dispose()
      cubeTarget.dispose()
    },
  }
}
