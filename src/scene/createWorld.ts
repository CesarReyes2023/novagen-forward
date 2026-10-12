import * as THREE from 'three'
import earthUrl from '../assets/maps/earth.svg'
import { categoryOf, ventures } from '../data/portfolio'

/** A second camera journey, rendered by the existing WebGL renderer. */
export function createWorld(
  cloudTexture: THREE.Texture,
  onTextureReady: () => void,
) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100)
  const overlay = new THREE.Scene()
  const overlayCamera = new THREE.Camera()
  const veilMaterial = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#020713').convertSRGBToLinear(),
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const veilGeometry = new THREE.PlaneGeometry(2, 2)
  overlay.add(new THREE.Mesh(veilGeometry, veilMaterial))
  const passage = new THREE.Scene()
  const passageMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      clouds: { value: cloudTexture },
      progress: { value: 0 },
      aspect: { value: 1 },
    },
    vertexShader:
      'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D clouds;uniform float progress,aspect;varying vec2 vUv;
      void main(){
        float envelope=smoothstep(.02,.22,progress)*(1.-smoothstep(.39,.69,progress));
        vec2 p=(vUv-.5)*vec2(aspect,2.)*(1.4-progress*1.1)+.5;
        vec4 a=texture2D(clouds,clamp(p+vec2(progress*.32-.12,.13),0.,1.));
        vec4 b=texture2D(clouds,clamp(vec2(1.-p.x,p.y)+vec2(-progress*.26,.0),0.,1.));
        float density=clamp(a.a+b.a,0.,1.);
        vec3 color=mix(vec3(.24,.34,.49),vec3(.61,.72,.84),vUv.y);
        float light=mix(.7,1.15,clamp(a.r*a.a+b.r*b.a,0.,1.));
        color*=light;
        gl_FragColor=vec4(color,envelope*(.9+density*.1));
      }`,
  })
  passage.add(new THREE.Mesh(veilGeometry, passageMaterial))
  const globe = new THREE.Group()
  const tilt = new THREE.Group()
  tilt.rotation.x = Math.PI / 12
  tilt.add(globe)
  scene.add(tilt)
  const orbitGeometry = new THREE.BufferGeometry().setFromPoints(
    Array.from(
      { length: 160 },
      (_, i) =>
        new THREE.Vector3(
          Math.cos((i / 160) * Math.PI * 2) * 2.95,
          0,
          Math.sin((i / 160) * Math.PI * 2) * 2.95,
        ),
    ),
  )
  const orbitMaterial = new THREE.LineBasicMaterial({
    color: '#6cbfde',
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const orbit = new THREE.LineLoop(orbitGeometry, orbitMaterial)
  orbit.rotation.z = 0.38
  orbit.rotation.x = 0.15
  tilt.add(orbit)
  let finishTexture: () => void = () => {}
  const textureReady = new Promise<void>((resolve) => {
    finishTexture = resolve
  })
  const texture = new THREE.TextureLoader().load(
    earthUrl,
    () => {
      finishTexture()
      onTextureReady()
    },
    undefined,
    finishTexture,
  )
  texture.encoding = THREE.sRGBEncoding
  const sphere = new THREE.SphereGeometry(2.4, 64, 40)
  const material = new THREE.MeshPhongMaterial({
    map: texture,
    shininess: 18,
    specular: '#162a36',
    transparent: true,
  })
  globe.add(new THREE.Mesh(sphere, material))
  scene.add(new THREE.AmbientLight('#88c9f0', 0.85))
  const sun = new THREE.DirectionalLight('#d3f5ff', 1.3)
  sun.position.set(-4, 5, 7)
  scene.add(sun)
  const atmosphereMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: { opacity: { value: 0 } },
    vertexShader:
      'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:
      'varying vec3 n; varying vec3 v; uniform float opacity; void main(){float rim=pow(max(0.,1.+dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(.2,.65,1.,rim*.45*opacity);}',
  })
  const atmosphere = new THREE.Mesh(sphere, atmosphereMaterial)
  atmosphere.scale.setScalar(1.015)
  tilt.add(atmosphere)
  const starGeometry = new THREE.BufferGeometry()
  const starPositions = new Float32Array(360 * 3)
  let seed = 71
  const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < starPositions.length; i += 3) {
    starPositions[i] = (random() - 0.5) * 60
    starPositions[i + 1] = (random() - 0.5) * 45
    starPositions[i + 2] = -10 - random() * 25
  }
  starGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(starPositions, 3),
  )
  const starMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { opacity: { value: 0 }, ratio: { value: 1 } },
    vertexShader:
      'uniform float ratio; void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=1.8*ratio;}',
    fragmentShader:
      'uniform float opacity; void main(){float a=1.-smoothstep(.15,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(.65,.8,1.,a*opacity*.65);}',
  })
  scene.add(new THREE.Points(starGeometry, starMaterial))
  const pinGeometry = new THREE.SphereGeometry(0.018, 8, 6)
  const satelliteMaterial = new THREE.MeshBasicMaterial({
    color: 0xc8f1ff,
    transparent: true,
  })
  const satellite = new THREE.Mesh(pinGeometry, satelliteMaterial)
  satellite.scale.setScalar(1.7)
  orbit.add(satellite)
  const locations = [
    [-89.2, 13.7],
    [-99.1, 19.4],
    [-90.5, 14.6],
    [-87.2, 14.1],
    [-74.1, 4.7],
    [-0.2, 5.6],
  ]
  const projects = [[0, 1, 4], [1], [1], [1], [1], [5]]
  const pins = locations.map(([lon, lat]) => {
    const a = THREE.MathUtils.degToRad(lon),
      b = THREE.MathUtils.degToRad(lat)
    const pin = new THREE.Mesh(
      pinGeometry,
      new THREE.MeshBasicMaterial({ color: '#bcefff', transparent: true }),
    )
    pin.position
      .set(Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a))
      .multiplyScalar(2.425)
    globe.add(pin)
    return pin
  })
  const gridVertices: number[] = []
  const globePoint = (lon: number, lat: number) => {
    const a = THREE.MathUtils.degToRad(lon),
      b = THREE.MathUtils.degToRad(lat)
    return [
      Math.cos(b) * Math.cos(a) * 2.405,
      Math.sin(b) * 2.405,
      -Math.cos(b) * Math.sin(a) * 2.405,
    ]
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += 4)
      gridVertices.push(...globePoint(lon, lat), ...globePoint(lon + 4, lat))
  }
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -88; lat < 88; lat += 4)
      gridVertices.push(...globePoint(lon, lat), ...globePoint(lon, lat + 4))
  }
  const gridGeometry = new THREE.BufferGeometry()
  gridGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(gridVertices, 3),
  )
  const gridMaterial = new THREE.LineBasicMaterial({
    color: '#7dcce5',
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  })
  globe.add(new THREE.LineSegments(gridGeometry, gridMaterial))
  const haloGeometry = new THREE.RingGeometry(0.032, 0.046, 24)
  const halos = pins.map((pin) => {
    const halo = new THREE.Mesh(
      haloGeometry,
      new THREE.MeshBasicMaterial({
        color: '#9bd6f7',
        transparent: true,
        depthWrite: false,
      }),
    )
    halo.position.copy(pin.position)
    halo.lookAt(pin.position.clone().multiplyScalar(2))
    globe.add(halo)
    return halo
  })
  let elapsed = 0
  let longitude = (-10 * Math.PI) / 180
  return {
    async prepare(renderer: THREE.WebGLRenderer, cancelled: () => boolean) {
      const warm = new THREE.Scene()
      scene.traverse((object) => {
        if (object instanceof THREE.Light) warm.add(object.clone())
      })
      const seen = new Set<THREE.Material>()
      const objects: THREE.Object3D[] = []
      scene.traverse((object) => {
        if ('material' in object) objects.push(object)
      })
      for (const object of objects) {
        await new Promise((resolve) => setTimeout(resolve, 0))
        if (cancelled()) return
        const material = (object as THREE.Mesh).material
        const materials = Array.isArray(material) ? material : [material]
        if (materials.every((value) => seen.has(value))) continue
        materials.forEach((value) => seen.add(value))
        const copy = object.clone(false)
        warm.add(copy)
        renderer.compile(warm, camera)
        warm.remove(copy)
      }
      // Warm the full-screen transition too, before the visitor reaches it.
      for (const layer of [overlay, passage]) {
        await new Promise((resolve) => setTimeout(resolve, 0))
        if (cancelled()) return
        renderer.compile(layer, overlayCamera)
      }
      await textureReady
      if (cancelled()) return
      renderer.initTexture(texture)
      await new Promise((resolve) => setTimeout(resolve, 0))
      if (cancelled()) return
      // compile() does not upload geometry. A tiny real render avoids a first-use
      // stall when the visitor enters the flight, without touching the canvas.
      const target = new THREE.WebGLRenderTarget(16, 16)
      target.texture.encoding = renderer.outputEncoding
      const previous = renderer.getRenderTarget()
      const warmCamera = camera.clone()
      warmCamera.position.set(0, 0, 8.5)
      warmCamera.lookAt(0, 0, 0)
      try {
        renderer.setRenderTarget(target)
        renderer.clear()
        renderer.render(scene, warmCamera)
        renderer.render(overlay, overlayCamera)
        renderer.render(passage, overlayCamera)
      } finally {
        renderer.setRenderTarget(previous)
        target.dispose()
      }
    },
    render(
      renderer: THREE.WebGLRenderer,
      progress: number,
      content: number,
      active: number,
      dt: number,
      reduced: boolean,
      width: number,
      height: number,
      target: THREE.WebGLRenderTarget | null = null,
    ) {
      elapsed = reduced ? 0 : elapsed + dt
      const ease = THREE.MathUtils.smoothstep(progress, 0.34, 1)
      const alpha = reduced
        ? progress >= 0.34
          ? 1
          : 0
        : THREE.MathUtils.smoothstep(progress, 0.28, 0.34)
      const mobile = width < 860
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      camera.position.set(
        0,
        0,
        reduced
          ? mobile
            ? 10
            : 8.5
          : THREE.MathUtils.lerp(2.8, mobile ? 10 : 8.5, ease),
      )
      camera.lookAt(0, 0, 0)
      const targetLongitude = THREE.MathUtils.degToRad(
        active === 5 ? -89.8 : -10 + content * 7,
      )
      longitude +=
        (targetLongitude - longitude) * (reduced ? 1 : 1 - Math.exp(-dt * 5))
      globe.rotation.y = longitude + (reduced ? 0 : (1 - ease) * 0.48)
      globe.rotation.z = reduced ? 0 : (1 - ease) * -0.08
      const settle = THREE.MathUtils.smoothstep(progress, 0.82, 1)
      const halfWidth =
        camera.position.z *
        Math.tan(THREE.MathUtils.degToRad(22)) *
        camera.aspect
      tilt.position.set(
        mobile ? 0 : halfWidth * 0.46 * settle,
        (reduced ? 0 : -2.0 * (1 - ease)) + (mobile ? 0.85 * settle : 0),
        0,
      )
      const fit = mobile
        ? Math.min(
            1,
            (10 * Math.tan(THREE.MathUtils.degToRad(22)) * camera.aspect) / 2.7,
          )
        : 1
      tilt.scale.setScalar(fit)
      material.opacity = alpha
      const detailReveal = reduced
        ? alpha
        : THREE.MathUtils.smoothstep(progress, 0.72, 0.96)
      gridMaterial.opacity = detailReveal * 0.12
      atmosphereMaterial.uniforms.opacity.value = alpha
      orbitMaterial.opacity = detailReveal * 0.24
      satelliteMaterial.opacity = detailReveal
      satellite.position.set(
        Math.cos(elapsed * 0.23) * 2.95,
        0,
        Math.sin(elapsed * 0.23) * 2.95,
      )
      pins.forEach((pin, i) => {
        const on = active < 0 || projects[i].includes(active)
        pin.material.opacity = detailReveal * (on ? 1 : 0.2)
        pin.material.color.set(
          active < 0
            ? '#bcefff'
            : categoryOf(ventures[active].categoryId).color,
        )
        pin.scale.setScalar(on ? 1.6 : 1)
        halos[i].material.color.copy(pin.material.color)
        halos[i].material.opacity = detailReveal * (on ? 0.6 : 0.1)
        halos[i].scale.setScalar(1 + 0.12 * Math.sin(elapsed * 1.6 + i))
      })
      veilMaterial.opacity = reduced
        ? alpha
        : THREE.MathUtils.smoothstep(progress, 0.28, 0.34)
      starMaterial.uniforms.opacity.value = reduced
        ? alpha
        : THREE.MathUtils.smoothstep(progress, 0.42, 0.9)
      starMaterial.uniforms.ratio.value = Math.min(
        target ? target.width / width : renderer.getPixelRatio(),
        2,
      )
      renderer.setRenderTarget(target)
      renderer.clearDepth()
      renderer.render(overlay, overlayCamera)
      renderer.clearDepth()
      renderer.render(scene, camera)
      if (!reduced && progress > 0.03 && progress < 0.69) {
        passageMaterial.uniforms.progress.value = progress
        passageMaterial.uniforms.aspect.value = camera.aspect
        renderer.render(passage, overlayCamera)
      }
    },
    dispose() {
      texture.dispose()
      sphere.dispose()
      material.dispose()
      atmosphereMaterial.dispose()
      pinGeometry.dispose()
      pins.forEach((pin) => pin.material.dispose())
      veilGeometry.dispose()
      veilMaterial.dispose()
      passageMaterial.dispose()
      orbitGeometry.dispose()
      orbitMaterial.dispose()
      satelliteMaterial.dispose()
      starGeometry.dispose()
      starMaterial.dispose()
      gridGeometry.dispose()
      gridMaterial.dispose()
      haloGeometry.dispose()
      halos.forEach((halo) => halo.material.dispose())
    },
  }
}
