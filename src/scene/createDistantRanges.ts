import * as THREE from 'three'
import type { TerrainData } from './terrain'

/** Two distant silhouettes share a coarse mesh and a soft atmospheric edge. */
export function createDistantRanges(terrain: TerrainData): THREE.Group {
  const { N, SZ, pos } = terrain
  const step = 4
  const segments = Math.ceil(N / step)
  const side = segments + 1
  const positions = new Float32Array(side * side * 3)
  for (let z = 0; z <= segments; z++) {
    for (let x = 0; x <= segments; x++) {
      const source =
        (Math.min(z * step, N) * (N + 1) + Math.min(x * step, N)) * 3
      const destination = (z * side + x) * 3
      positions[destination] = pos[source]
      positions[destination + 1] = pos[source + 1]
      positions[destination + 2] = pos[source + 2]
    }
  }
  const indices = new Uint16Array(segments * segments * 6)
  let cursor = 0
  for (let z = 0; z < segments; z++) {
    for (let x = 0; x < segments; x++) {
      const a = z * side + x
      indices.set([a, a + side, a + 1, a + 1, a + side, a + side + 1], cursor)
      cursor += 6
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setIndex(new THREE.BufferAttribute(indices, 1))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { halfExtent: { value: SZ * 0.5 } },
    vertexShader: `
      varying vec3 vWorld;
      varying vec2 vLocal;
      varying float vLight;
      void main(){
        vec3 normalView=normalize(normalMatrix*normal);
        vec3 moonView=normalize(mat3(viewMatrix)*vec3(-.4,.7,.6));
        vLight=.55+.45*max(dot(normalView,moonView),0.);
        vLocal=position.xz;
        vec4 world=modelMatrix*vec4(position,1.);
        vWorld=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      uniform float halfExtent;
      varying vec3 vWorld;
      varying vec2 vLocal;
      varying float vLight;
      void main(){
        float edge=max(abs(vLocal.x),abs(vLocal.y))/halfExtent;
        float alpha=1.-smoothstep(.62,1.,edge);
        if(alpha<.003)discard;
        float fog=1.-exp(-length(vWorld-cameraPosition)*.009);
        vec3 color=mix(vec3(.16,.22,.32)*vLight,vec3(.07,.11,.19),fog);
        gl_FragColor=vec4(color,alpha);
      }`,
  })
  const group = new THREE.Group()
  for (const [x, z, scale] of [
    [-48, -68, 1.7],
    [55, -58, 1.5],
  ]) {
    const range = new THREE.Mesh(geometry, material)
    range.position.set(x, -2, z)
    range.scale.set(scale, 0.65, scale)
    range.rotation.y = x < 0 ? 0.6 : -0.7
    group.add(range)
  }
  return group
}
