import * as THREE from 'three'

/** Shared sphere, three lightweight layers; no bloom targets or external textures. */
export function createPlanetSurface(
  geometry: THREE.SphereGeometry,
  map: THREE.Texture,
  noise: THREE.Texture,
) {
  const vertexShader = `varying vec2 vUv;varying vec3 vNormal,vWorld;
    void main(){vUv=uv;vNormal=normalize(mat3(modelMatrix)*normal);
      vec4 world=modelMatrix*vec4(position,1.);vWorld=world.xyz;
      gl_Position=projectionMatrix*viewMatrix*world;}`
  const surfaceMaterial = new THREE.ShaderMaterial({
    transparent: true,
    extensions: { derivatives: true },
    uniforms: {
      map: { value: map },
      noise: { value: noise },
      opacity: { value: 0 },
    },
    vertexShader,
    fragmentShader: `uniform sampler2D map,noise;uniform float opacity;
      varying vec2 vUv;varying vec3 vNormal,vWorld;
      void main(){
        vec3 n=normalize(vNormal),view=normalize(cameraPosition-vWorld);
        vec3 sun=normalize(vec3(-.85,.45,.8));
        float facing=max(dot(n,view),0.),day=smoothstep(-.2,.65,dot(n,sun));
        vec3 atlas=texture2D(map,vUv).rgb;
        float land=smoothstep(.2,.4,atlas.g),coast=smoothstep(.58,.82,atlas.g);
        float detail=texture2D(noise,vUv*vec2(2.,1.)).r;
        vec3 ocean=mix(vec3(.003,.013,.035),vec3(.018,.085,.14),day);
        float spec=pow(max(dot(reflect(-sun,n),view),0.),42.);
        ocean+=vec3(.3,.65,.82)*spec*.28;
        vec3 ground=mix(vec3(.018,.045,.068),vec3(.16,.38,.38),day)*(.8+detail*.35);
        vec3 color=mix(ocean,ground,land);
        color+=coast*vec3(.18,.5,.56)*(.2+day*.24);
        vec2 cells=vUv*vec2(360.,180.);
        float random=texture2D(noise,(floor(cells)+.5)/128.).r;
        float aa=clamp(length(fwidth(cells)),.04,.4);
        vec2 jitter=vec2(random,fract(random*17.31))-.5;
        float dotLight=1.-smoothstep(.07,.07+aa,length(fract(cells)-.5-jitter*.65));
        float cluster=texture2D(noise,vUv*vec2(.3,.15)).r;
        float activity=land*step(.76,random)*smoothstep(.4,.7,cluster)*dotLight*(pow(1.-day,2.)+.012);
        color+=vec3(1.,.66,.27)*activity*.7;
        float rim=pow(1.-facing,3.);
        color+=vec3(.045,.3,.55)*rim*(.45+day*.55);
        color=1.-exp(-color*1.7);
        gl_FragColor=vec4(color,opacity);
      }`,
  })
  const surface = new THREE.Mesh(geometry, surfaceMaterial)
  const cloudMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      noise: { value: noise },
      opacity: { value: 0 },
      time: { value: 0 },
    },
    vertexShader,
    fragmentShader: `uniform sampler2D noise;uniform float opacity,time;
      varying vec2 vUv;varying vec3 vNormal,vWorld;
      float field(vec2 p){vec2 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(noise,(cell+f+.5)/128.).r;}
      void main(){
        vec2 p=vUv*vec2(26.,13.);p.x+=sin(p.y*.7+time*.025)*1.3;
        float cloud=field(p)*.7+field(p*3.7)*.3;
        float coverage=smoothstep(.52,.76,cloud);
        vec3 n=normalize(vNormal);float day=smoothstep(-.2,.7,dot(n,normalize(vec3(-.85,.45,.8))));
        float edge=max(dot(n,normalize(cameraPosition-vWorld)),0.);
        vec3 color=mix(vec3(.09,.17,.27),vec3(.76,.89,.96),day);
        gl_FragColor=vec4(color,coverage*opacity*.6*smoothstep(0.,.18,edge));
      }`,
  })
  const clouds = new THREE.Mesh(geometry, cloudMaterial)
  clouds.scale.setScalar(1.009)
  const atmosphereMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: { opacity: { value: 0 } },
    vertexShader,
    fragmentShader: `uniform float opacity;varying vec3 vNormal,vWorld;
      void main(){vec3 n=normalize(vNormal),v=normalize(cameraPosition-vWorld);
        float facing=abs(dot(n,v));
        float rim=pow(clamp(1.-facing,0.,1.),3.)*smoothstep(0.,.2,facing);
        float light=.55+.45*max(dot(n,normalize(vec3(-.85,.45,.8))),0.);
        vec3 color=mix(vec3(.14,.22,.8),vec3(.15,.72,1.),light);
        gl_FragColor=vec4(color,rim*opacity*.72);
      }`,
  })
  const atmosphere = new THREE.Mesh(geometry, atmosphereMaterial)
  atmosphere.scale.setScalar(1.045)
  return {
    surface,
    clouds,
    atmosphere,
    update(time: number, opacity: number) {
      surfaceMaterial.uniforms.opacity.value = opacity
      cloudMaterial.uniforms.opacity.value = opacity
      cloudMaterial.uniforms.time.value = time
      clouds.rotation.y = time * 0.012
      atmosphereMaterial.uniforms.opacity.value = opacity
    },
    dispose() {
      surfaceMaterial.dispose()
      cloudMaterial.dispose()
      atmosphereMaterial.dispose()
    },
  }
}
