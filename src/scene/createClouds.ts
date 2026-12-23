import * as THREE from 'three'
import cloudUrl from '../assets/clouds/cumulus.webp'

/** A layered cloud sea in one draw call, with all wind animation on the GPU. */
export function createClouds(
  peak: THREE.Vector3,
  mobile: boolean,
  onTextureReady: () => void,
) {
  const texture = new THREE.TextureLoader().load(cloudUrl, onTextureReady)
  texture.minFilter = THREE.LinearMipmapLinearFilter
  const plane = new THREE.PlaneGeometry(1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = plane.index
  geometry.attributes.position = plane.attributes.position
  geometry.attributes.uv = plane.attributes.uv
  const count = mobile ? 16 : 42
  const centers = [],
    sizes = [],
    phases = []
  for (let i = 0; i < count; i++) {
    // Far cloud banks first, then the valley and the near-camera wisps.
    const angle = i * 2.39996
    const near = i >= count - (mobile ? 4 : 6)
    const radius = near ? 19 : 27 + (i % 5) * 7
    const x = near
      ? (i % 2 ? -1 : 1) * (13 + (i % 3) * 5)
      : Math.cos(angle) * radius
    const z = near ? 20 + (i % 3) * 9 : Math.sin(angle) * radius
    const y = near ? 7 + (i % 3) * 4 : 9 + (i % 4) * 3.6
    centers.push(peak.x + x, y, peak.z + z)
    sizes.push(near ? 26 : 32 + (i % 4) * 6, near ? 10 : 12 + (i % 3) * 3)
    phases.push(i * 0.83)
  }
  geometry.setAttribute(
    'center',
    new THREE.InstancedBufferAttribute(new Float32Array(centers), 3),
  )
  geometry.setAttribute(
    'cloudSize',
    new THREE.InstancedBufferAttribute(new Float32Array(sizes), 2),
  )
  geometry.setAttribute(
    'phase',
    new THREE.InstancedBufferAttribute(new Float32Array(phases), 1),
  )
  geometry.instanceCount = count
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      map: { value: texture },
      time: { value: 0 },
      strength: { value: mobile ? 0.36 : 0.42 },
    },
    vertexShader: `attribute vec3 center;attribute vec2 cloudSize;attribute float phase;
      uniform float time;varying vec2 vUv;varying float vFade;
      void main(){vUv=uv;
        vec3 anchor=center+vec3(sin(time*.085+phase)*5.,sin(time*.06+phase)*.55,cos(time*.055+phase)*2.);
        vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
        vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
        vec3 world=anchor+right*position.x*cloudSize.x+up*position.y*cloudSize.y;
        float distanceToCamera=length(anchor-cameraPosition);
        vFade=smoothstep(3.,12.,distanceToCamera)*(1.-smoothstep(85.,150.,distanceToCamera));
        if(vFade<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: `uniform sampler2D map;uniform float strength,time;varying vec2 vUv;varying float vFade;
      void main(){vec2 uv=vUv;uv.x+=sin(uv.y*5.+time*.07)*.018;vec4 cloud=texture2D(map,clamp(uv,0.,1.));float alpha=cloud.a*strength*vFade;
        if(alpha<.008)discard;
        vec3 color=cloud.rgb*mix(vec3(.21,.31,.47),vec3(.49,.62,.78),smoothstep(.1,.9,vUv.y));
        gl_FragColor=vec4(color,alpha);
      }`,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  return {
    mesh,
    texture,
    update(time: number) {
      material.uniforms.time.value = time
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      texture.dispose()
      plane.dispose()
    },
  }
}
