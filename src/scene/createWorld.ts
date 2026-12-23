import { quality } from '../preferences'
import { atlas, locations } from '../data/atlas'
import * as THREE from 'three'
import earthUrl from '../assets/maps/black-marble-2016.jpg'
import mobileEarthUrl from '../assets/maps/black-marble-mobile.jpg'
import { categoryOf, ventures } from '../data/portfolio'
import { createPlanetSurface } from './createPlanetSurface'
import { createConnections } from './createConnections'

/** A second camera journey, rendered by the existing WebGL renderer. */
export function createWorld(
  cloudTexture: THREE.Texture,
  noiseTexture: THREE.Texture,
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
        float envelope=smoothstep(.075,.28,progress)*(1.-smoothstep(.42,.72,progress));
        vec2 p=(vUv-.5)*vec2(aspect,2.)*(1.4-progress*1.1)+.5;
        vec4 a=texture2D(clouds,clamp(p+vec2(progress*.32-.12,.13),0.,1.));
        vec4 b=texture2D(clouds,clamp(vec2(1.-p.x,p.y)+vec2(-progress*.26,.0),0.,1.));
        float density=clamp(a.a+b.a,0.,1.);
        vec3 color=mix(vec3(.07,.13,.23),vec3(.45,.61,.81),vUv.y);
        float curl=texture2D(clouds,fract(p*1.7+vec2(progress*.31,-progress*.48))).r;
        color*=.76+.34*curl+.18*density;
        float light=mix(.7,1.15,clamp(a.r*a.a+b.r*b.a,0.,1.));
        float launch=smoothstep(.07,.2,progress)*(1.-smoothstep(.28,.55,progress));
        float halo=1.-smoothstep(.02,.8,length((vUv-.5)*vec2(aspect,1.)));
        color=color*light+vec3(.25,.43,.55)*halo*launch;
        gl_FragColor=vec4(color,envelope*(.78+.22*max(density,launch)));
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
  const secondOrbit = new THREE.LineLoop(orbitGeometry, orbitMaterial)
  secondOrbit.rotation.set(1.15, 0.2, -0.55)
  secondOrbit.scale.setScalar(1.08)
  tilt.add(secondOrbit)
  let finishTexture: () => void = () => {}
  const textureReady = new Promise<void>((resolve) => {
    finishTexture = resolve
  })
  // Upload the small atlas first. Defer the larger one until the ascent.
  let disposed = false
  let requested = false
  let baseReady = false
  const loader = new THREE.ImageLoader()
  const texture = new THREE.Texture()
  function display(image: HTMLImageElement) {
    if (disposed) return
    texture.image = image
    texture.needsUpdate = true
    finishTexture()
    onTextureReady()
  }
  loader.load(
    mobileEarthUrl,
    (image) => {
      baseReady = true
      display(image)
    },
    undefined,
    () => {
      baseReady = true
      finishTexture()
    },
  )
  function sharpen() {
    if (
      requested ||
      !baseReady ||
      disposed ||
      quality === 'eco' ||
      (innerWidth < 860 && quality !== '4k')
    )
      return
    requested = true
    loader.load(earthUrl, display)
  }
  // NASA Earth Observatory, Black Marble 2016. The shader grades display RGB.
  // https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
  texture.encoding = THREE.LinearEncoding
  const sphere = new THREE.SphereGeometry(2.4, 160, 96)
  const planet = createPlanetSurface(sphere, texture, noiseTexture)
  globe.add(planet.surface, planet.clouds)
  tilt.add(planet.atmosphere)
  const glowCanvas = document.createElement('canvas')
  glowCanvas.width = glowCanvas.height = 128
  const context = glowCanvas.getContext('2d')!
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.25, 'rgba(255,255,255,.32)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 128)
  const glowTexture = new THREE.CanvasTexture(glowCanvas)
  const glowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0x258ac6,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const halo = new THREE.Sprite(glowMaterial)
  halo.position.set(-0.5, 0.5, -2.8)
  halo.scale.setScalar(10)
  tilt.add(halo)
  const sunriseMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffdfb5,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const sunrise = new THREE.Sprite(sunriseMaterial)
  sunrise.position.set(-2.0, 1.35, -1.4)
  sunrise.scale.setScalar(3.4)
  tilt.add(sunrise)
  const coreMaterial = sunriseMaterial.clone()
  coreMaterial.color.set(0xfff3d8)
  const core = new THREE.Sprite(coreMaterial)
  tilt.add(core)
  const starGeometry = new THREE.BufferGeometry()
  const starPositions = new Float32Array(540 * 3)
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
    uniforms: {
      opacity: { value: 0 },
      ratio: { value: 1 },
      time: { value: 0 },
    },
    vertexShader:
      'uniform float ratio,time;varying float pulse; void main(){float phase=position.x*3.1+position.y*1.7;pulse=.7+.3*sin(time*.6+phase);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.+fract(phase)*1.2)*ratio;}',
    fragmentShader:
      'uniform float opacity;varying float pulse; void main(){float a=1.-smoothstep(.08,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(.65,.8,1.,a*opacity*pulse*.8);}',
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
  const pins = locations.map(({ lon, lat }) => {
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
  const connections = createConnections(
    pins[0].position,
    pins.slice(1).map((pin) => pin.position),
  )
  globe.add(connections.group)
  const connectionColor = new THREE.Color('#78d9ff')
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
  let zoom = 1
  const projected = new THREE.Vector3()
  const center = new THREE.Vector3()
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
      if (texture.image) renderer.initTexture(texture)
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
      layout: number,
      target: THREE.WebGLRenderTarget | null = null,
    ) {
      sharpen()
      elapsed = reduced ? 0 : elapsed + dt
      const ease = THREE.MathUtils.smoothstep(progress, 0.34, 1)
      const alpha = reduced
        ? progress >= 0.34
          ? 1
          : 0
        : THREE.MathUtils.smoothstep(progress, 0.28, 0.34)
      const mobile = width < 860
      camera.aspect = width / height
      camera.fov = 44
      camera.updateProjectionMatrix()
      camera.position.set(
        reduced ? 0 : Math.sin(ease * Math.PI) * 0.55,
        reduced ? 0 : Math.sin(ease * Math.PI) * 0.3,
        reduced
          ? mobile
            ? 10
            : 8.5
          : THREE.MathUtils.lerp(2.8, mobile ? 10 : 8.5, ease),
      )
      camera.lookAt(0, 0, 0)
      if (!reduced) camera.rotateZ((1 - ease) * -0.045)
      const targetLongitude = atlas.open
        ? atlas.longitude
        : THREE.MathUtils.degToRad(active === 5 ? -89.8 : -10 + content * 7)
      const follow = reduced ? 1 : 1 - Math.exp(-dt * (atlas.open ? 10 : 5))
      const delta = targetLongitude - longitude
      longitude += Math.atan2(Math.sin(delta), Math.cos(delta)) * follow
      tilt.rotation.x = THREE.MathUtils.lerp(
        tilt.rotation.x,
        atlas.open ? atlas.latitude : Math.PI / 12,
        follow,
      )
      globe.rotation.y = longitude + (reduced ? 0 : (1 - ease) * 0.7)
      globe.rotation.z = reduced ? 0 : (1 - ease) * -0.08
      // Finish the flight centered; make room only when the products arrive.
      const settle = layout
      const halfWidth =
        camera.position.z *
        Math.tan(THREE.MathUtils.degToRad(22)) *
        camera.aspect
      tilt.position.set(
        mobile ? 0 : halfWidth * 0.46 * settle,
        (reduced ? 0 : -2.0 * (1 - ease)) + (mobile ? 2.05 * settle : 0),
        0,
      )
      const fit = mobile
        ? Math.min(
            1,
            (10 * Math.tan(THREE.MathUtils.degToRad(22)) * camera.aspect) / 3.4,
          )
        : 1
      const compactFit = Math.min(fit, 0.48)
      tilt.scale.setScalar(
        mobile ? THREE.MathUtils.lerp(fit, compactFit, settle) : fit,
      )
      if (atlas.open) {
        const box = atlas.bounds
        zoom = THREE.MathUtils.lerp(zoom, atlas.zoom, follow)
        tilt.position.set(0, 0, 0)
        tilt.scale.setScalar(1)
        // Fit the sphere to the available interaction area, leaving the card clear.
        const distance = 10
        const diameter = Math.max(
          1,
          Math.min(box.width, box.height) * 0.77 * zoom,
        )
        camera.position.set(0, 0, distance)
        camera.fov = THREE.MathUtils.radToDeg(
          2 *
            Math.atan(
              (2.4 * height) /
                (diameter * Math.sqrt(distance * distance - 2.4 * 2.4)),
            ),
        )
        camera.updateProjectionMatrix()
        camera.projectionMatrix.elements[8] =
          1 - (2 * box.left + box.width) / width
        camera.projectionMatrix.elements[9] =
          (2 * box.top + box.height) / height - 1
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
        camera.updateMatrixWorld()
        tilt.updateMatrixWorld(true)
        center.setFromMatrixPosition(tilt.matrixWorld)
      } else zoom = 1
      planet.update(elapsed, alpha)
      glowMaterial.opacity = alpha * 0.32
      // A warm solar limb emerges as the camera clears the cloud layer.
      const rising = reduced
        ? 1
        : THREE.MathUtils.smoothstep(progress, 0.55, 0.99)
      const radius = 2.19 + 0.48 * rising
      sunrise.position.set(-radius * 0.83, radius * 0.558, -1.05)
      core.position.copy(sunrise.position)
      core.scale.setScalar(0.38)
      const flare = atlas.open ? 0.22 : 1
      coreMaterial.opacity = alpha * rising * flare * 0.97
      sunriseMaterial.opacity = alpha * (0.2 + 0.54 * rising) * flare
      sunrise.scale.setScalar(2.1 + rising * 1.35)
      const detailReveal = reduced
        ? alpha
        : THREE.MathUtils.smoothstep(progress, 0.72, 0.96)
      gridMaterial.opacity = detailReveal * 0.018
      orbitMaterial.opacity = detailReveal * 0.16
      connectionColor.set(
        active < 0 ? '#78d9ff' : categoryOf(ventures[active].categoryId).color,
      )
      connections.update(
        elapsed,
        detailReveal,
        target ? target.width / width : renderer.getPixelRatio(),
        connectionColor,
      )
      satelliteMaterial.opacity = detailReveal
      satellite.position.set(
        Math.cos(elapsed * 0.23) * 2.95,
        0,
        Math.sin(elapsed * 0.23) * 2.95,
      )
      pins.forEach((pin, i) => {
        if (atlas.open) {
          projected.setFromMatrixPosition(pin.matrixWorld)
          const mark = atlas.markers[i]
          mark.visible =
            projected.z - center.z > (2.4 * 2.4) / camera.position.z
          projected.project(camera)
          mark.x = ((1 + projected.x) * width) / 2
          mark.y = ((1 - projected.y) * height) / 2
        }
        const on = atlas.open
          ? atlas.selected < 0 || atlas.selected === i
          : active < 0 || locations[i].ids.includes(ventures[active].id)
        pin.material.opacity = detailReveal * (on ? 1 : 0.2)
        const selected = atlas.open && atlas.selected === i
        pin.material.color.set(
          selected
            ? '#c5ff38'
            : active < 0
              ? '#bcefff'
              : categoryOf(ventures[active].categoryId).color,
        )
        pin.scale.setScalar(
          selected ? 3.2 : atlas.open && on ? 2.4 : on ? 1.6 : 1,
        )
        halos[i].material.color.copy(pin.material.color)
        halos[i].material.opacity =
          detailReveal * (selected ? 1 : on ? 0.6 : 0.1)
        halos[i].scale.setScalar(1 + 0.12 * Math.sin(elapsed * 1.6 + i))
      })
      veilMaterial.opacity = reduced
        ? alpha
        : THREE.MathUtils.smoothstep(progress, 0.28, 0.34)
      starMaterial.uniforms.opacity.value = reduced
        ? alpha
        : THREE.MathUtils.smoothstep(progress, 0.42, 0.9)
      starMaterial.uniforms.time.value = elapsed
      starMaterial.uniforms.ratio.value = Math.min(
        target ? target.width / width : renderer.getPixelRatio(),
        2,
      )
      renderer.setRenderTarget(target)
      renderer.clearDepth()
      // During the logo approach only the cloud passage is visible. Avoid
      // shading an entire transparent planet behind the mountain at that point.
      if (alpha > 0) {
        renderer.render(overlay, overlayCamera)
        renderer.clearDepth()
        renderer.render(scene, camera)
      }
      if (!reduced && progress > 0.03 && progress < 0.72) {
        passageMaterial.uniforms.progress.value = progress
        passageMaterial.uniforms.aspect.value = camera.aspect
        renderer.render(passage, overlayCamera)
      }
    },
    dispose() {
      disposed = true
      texture.dispose()
      sphere.dispose()
      planet.dispose()
      connections.dispose()
      glowTexture.dispose()
      glowMaterial.dispose()
      sunriseMaterial.dispose()
      coreMaterial.dispose()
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
