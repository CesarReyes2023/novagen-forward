import * as THREE from 'three'

/** Geographic arcs and travelling light pulses, animated entirely by uniforms. */
export function createConnections(destinations: THREE.Vector3[]) {
  const group = new THREE.Group()
  const lon = THREE.MathUtils.degToRad(-74.006),
    lat = THREE.MathUtils.degToRad(40.713)
  const origin = new THREE.Vector3(
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    -Math.cos(lat) * Math.sin(lon),
  )
  const positions: number[] = [],
    progress: number[] = [],
    routes: number[] = []
  destinations.forEach((destination, route) => {
    const end = destination.clone().normalize()
    const angle = Math.acos(THREE.MathUtils.clamp(origin.dot(end), -1, 1))
    const point = (t: number) =>
      origin
        .clone()
        .multiplyScalar(Math.sin((1 - t) * angle))
        .addScaledVector(end, Math.sin(t * angle))
        .normalize()
        .multiplyScalar(2.43 + Math.sin(t * Math.PI) * (0.16 + angle * 0.42))
    for (let i = 0; i < 64; i++) {
      for (const t of [i / 64, (i + 1) / 64]) {
        positions.push(...point(t).toArray())
        progress.push(t)
        routes.push(route)
      }
    }
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  )
  geometry.setAttribute(
    'progress',
    new THREE.Float32BufferAttribute(progress, 1),
  )
  geometry.setAttribute('route', new THREE.Float32BufferAttribute(routes, 1))
  const uniforms = {
    time: { value: 0 },
    opacity: { value: 0 },
    ratio: { value: 1 },
    color: { value: new THREE.Color('#78d9ff') },
  }
  const vertexShader = `attribute float progress,route;uniform float time,ratio;varying float pulse;
    void main(){float head=fract(time*.17+route*.137);float d=abs(progress-head);
      pulse=1.-smoothstep(.0,.16,d);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=(1.5+pulse*3.)*ratio;}`
  const lineMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader,
    fragmentShader:
      'uniform float opacity;uniform vec3 color;varying float pulse;void main(){gl_FragColor=vec4(color,opacity*(.16+pulse*.8));}',
  })
  const pointMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader,
    fragmentShader:
      'uniform float opacity;uniform vec3 color;varying float pulse;void main(){float a=1.-smoothstep(.05,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(color,a*pulse*pulse*opacity*.7);}',
  })
  group.add(
    new THREE.LineSegments(geometry, lineMaterial),
    new THREE.Points(geometry, pointMaterial),
  )
  return {
    group,
    update(time: number, opacity: number, ratio: number, color: THREE.Color) {
      uniforms.time.value = time
      uniforms.opacity.value = opacity
      uniforms.ratio.value = Math.min(ratio, 2)
      uniforms.color.value.copy(color)
    },
    dispose() {
      geometry.dispose()
      lineMaterial.dispose()
      pointMaterial.dispose()
    },
  }
}
