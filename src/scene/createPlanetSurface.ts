import * as THREE from 'three'

/** Shared sphere, three lightweight layers; one local night atlas. */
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
    uniforms: {
      map: { value: map },
      opacity: { value: 0 },
    },
    vertexShader,
    fragmentShader: `uniform sampler2D map;uniform float opacity;
      varying vec2 vUv;varying vec3 vNormal,vWorld;
      void main(){
        vec3 n=normalize(vNormal),view=normalize(cameraPosition-vWorld);
        vec3 sun=normalize(vec3(-.84,.54,-.46));
        float facing=clamp(dot(n,view),0.,1.);
        float light=dot(n,sun);
        float dawn=smoothstep(-.15,.58,light);
        vec3 atlas=texture2D(map,vUv,-.28).rgb;
        // The coarser mip locates coastal transitions and clusters of lights.
        vec3 nearby=texture2D(map,vUv,1.65).rgb;
        // Black Marble has cool terrain and warm, much brighter urban lights.
        float lights=max(atlas.r-.095,0.);
        float glow=max(nearby.r-.105,0.);
        float region=clamp(nearby.b-.64*glow-.045,0.,.32);
        float terrain=clamp(atlas.b-.64*lights-.045,0.,.32);
        float land=smoothstep(.004,.045,terrain);
        float shelf=(1.-land)*smoothstep(.009,.075,region);
        float relief=clamp(terrain-region,-.045,.055);
        vec3 sea=mix(vec3(.005,.019,.049),vec3(.032,.124,.206),dawn);
        float reflection=pow(max(dot(reflect(-sun,n),view),0.),64.);
        sea+=vec3(.38,.53,.68)*reflection;
        sea+=vec3(.018,.078,.092)*shelf*(.55+.45*dawn);
        vec3 ground=vec3(.22,.44,.69)*terrain+vec3(.021,.047,.068);
        ground+=vec3(.27,.32,.32)*dawn*(.45+terrain*2.);
        ground+=vec3(.27,.43,.56)*(terrain*.34+relief*.85);
        vec3 color=mix(sea,ground,land);
        vec3 city=mix(vec3(1.,.62,.28),vec3(1.,.91,.72),smoothstep(.1,.65,lights));
        color+=(city*(1.-exp(-lights*3.8))+vec3(.34,.16,.055)*glow)*(1.-.88*dawn);
        float rim=pow(1.-facing,4.);
        color+=vec3(.12,.42,.78)*rim*(.23+.77*dawn);
        color+=vec3(.45,.66,.85)*pow(1.-facing,14.)*dawn;
        float glint=pow(max(dot(normalize(n.xy+vec2(.0001)),normalize(vec2(-.83,.558))),0.),36.);
        color+=vec3(.95,.51,.21)*glint*pow(1.-facing,6.);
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
        vec3 n=normalize(vNormal);
        // Project on the unit sphere so cloud bands cross the date line.
        vec2 p=vec2(n.x+.46*n.z,n.y-.23*n.z)*vec2(7.,14.);
        vec2 wind=vec2(field(p*.51),field(p*.67+8.))-.5;
        p+=wind*2.6+vec2(time*.009,0.);
        float fieldValue=.44*field(p)+.27*field(p*2.3+wind)
                        +.17*field(p*5.7)+.08*field(p*13.)+.04*field(p*29.);
        // Thin wind streaks break up the edges of the larger cloud banks.
        vec2 wisps=p*vec2(19.,43.)+wind*6.;
        float fringe=field(wisps+fieldValue*4.)-.5;
        float coverage=smoothstep(.48,.79,fieldValue+.067*fringe);
        float day=smoothstep(-.27,.55,dot(n,normalize(vec3(-.84,.54,-.46))));
        float edge=max(dot(n,normalize(cameraPosition-vWorld)),0.);
        vec3 color=mix(vec3(.16,.23,.33),vec3(.81,.89,.97),day);
        color*=.92+.18*coverage+.16*fringe;
        gl_FragColor=vec4(color,coverage*opacity*(.36+.46*day)*smoothstep(0.,.15,edge));
      }`,
  })
  const clouds = new THREE.Mesh(geometry, cloudMaterial)
  clouds.scale.setScalar(1.005)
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
        gl_FragColor=vec4(color,rim*opacity*.46);
      }`,
  })
  const atmosphere = new THREE.Mesh(geometry, atmosphereMaterial)
  atmosphere.scale.setScalar(1.024)
  return {
    surface,
    clouds,
    atmosphere,
    update(time: number, opacity: number) {
      surfaceMaterial.uniforms.opacity.value = opacity
      cloudMaterial.uniforms.opacity.value = opacity
      cloudMaterial.uniforms.time.value = time
      atmosphereMaterial.uniforms.opacity.value = opacity
    },
    dispose() {
      surfaceMaterial.dispose()
      cloudMaterial.dispose()
      atmosphereMaterial.dispose()
    },
  }
}
