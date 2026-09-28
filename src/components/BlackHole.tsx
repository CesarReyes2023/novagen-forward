import { useEffect, useRef } from 'react'
import type { CosmicMotionDetail } from '../hooks/useCosmicMotion'
import { createSolarSystemScene } from './solarSystemScene'

const TAU = Math.PI * 2
const smooth = (value: number) => value * value * (3 - 2 * value)

export default function BlackHole() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: false })
    if (!canvas || !context) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 1
    let height = 1
    let frame = 0
    let previous = 0
    let travel = 0
    let time = 0
    let speed = 0.055
    let progress = 0
    let targetProgress = 0
    let approach = 0
    let targetApproach = 0
    let constellation = 0
    let targetConstellation = 0
    let ventureProgress = 0
    let targetVentureProgress = 0
    let scrollDepth = 0
    let targetDepth = 0
    let drift = 0
    let pointerX = 0
    let pointerY = 0
    let cameraX = 0
    let cameraY = 0
    let visible = false
    let quality = 1
    let renderCost = 0
    let slowFrames = 0
    let activeUntil = 0
    const head = { x: 0, y: 0 }
    const tail = { x: 0, y: 0 }
    const dust = Array.from({ length: 160 }, () => ({
      x: Math.random(),
      y: Math.random(),
      depth: 0.2 + Math.random() * 0.8,
    }))
    const currents = Array.from({ length: 12 }, (_, index) => {
      const path = new Path2D()
      for (let step = 0; step <= 72; step++) {
        const radius = 0.1 + (step / 72) * 1.4
        const angle = (index / 12) * TAU - Math.log(1 + radius * 12) * 2.8
        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius
        if (step === 0) path.moveTo(x, y)
        else path.lineTo(x, y)
      }
      return path
    })
    // Rasterize all spiral strokes once instead of tessellating wide paths
    // across the entire viewport on every frame.
    const vortex = document.createElement('canvas')
    vortex.width = vortex.height = 1280
    const vortexBrush = vortex.getContext('2d')
    if (vortexBrush) {
      const scale = vortex.width / 3.2
      vortexBrush.translate(vortex.width / 2, vortex.height / 2)
      vortexBrush.scale(scale, scale)
      vortexBrush.globalCompositeOperation = 'lighter'
      for (let index = 0; index < currents.length; index++) {
        const strength = index % 3 === 0 ? 1 : 0.65
        for (const [lineWidth, color] of [
          [0.032, `rgba(103, 106, 158, ${strength * 0.12})`],
          [0.008, `rgba(135, 169, 204, ${strength * 0.28})`],
          [0.0025, `rgba(211, 226, 240, ${strength * 0.48})`],
        ] as const) {
          vortexBrush.lineWidth = lineWidth
          vortexBrush.strokeStyle = color
          vortexBrush.stroke(currents[index])
        }
      }
    }
    // Small reusable cloud texture: no full-screen blur or per-frame noise.
    const nebula = document.createElement('canvas')
    nebula.width = nebula.height = 256
    const cloud = nebula.getContext('2d')
    if (cloud) {
      for (let index = 0; index < 24; index++) {
        const x = 40 + Math.random() * 176
        const y = 65 + Math.random() * 126
        const radius = 25 + Math.random() * 45
        const fog = cloud.createRadialGradient(x, y, 0, x, y, radius)
        fog.addColorStop(
          0,
          index % 3 === 0
            ? 'rgba(69, 68, 145, 0.12)'
            : 'rgba(28, 100, 156, 0.14)',
        )
        fog.addColorStop(1, 'rgba(12, 35, 70, 0)')
        cloud.fillStyle = fog
        cloud.fillRect(x - radius, y - radius, radius * 2, radius * 2)
      }
    }
    // Geometry and glow textures are built once, then transformed by the camera.
    const filaments = Array.from({ length: 20 }, (_, ring) => {
      const path = new Path2D()
      for (let segment = 0; segment <= 96; segment++) {
        const angle = (segment / 96) * TAU
        const radius =
          1 +
          Math.sin(angle * 3 + ring * 0.8) * 0.045 +
          Math.cos(angle * 7 - ring * 0.4) * 0.018
        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius
        if (segment === 0) path.moveTo(x, y)
        else path.lineTo(x, y)
      }
      path.closePath()
      return path
    })
    const glow = document.createElement('canvas')
    glow.width = glow.height = 64
    const brush = glow.getContext('2d')
    if (brush) {
      const gradient = brush.createRadialGradient(32, 32, 0, 32, 32, 32)
      gradient.addColorStop(0, 'rgba(211, 240, 255, 0.9)')
      gradient.addColorStop(0.12, 'rgba(113, 195, 249, 0.55)')
      gradient.addColorStop(0.4, 'rgba(54, 127, 210, 0.12)')
      gradient.addColorStop(1, 'rgba(20, 60, 130, 0)')
      brush.fillStyle = gradient
      brush.fillRect(0, 0, 64, 64)
    }
    const particles = Array.from({ length: 420 }, () => ({
      angle: Math.random() * TAU,
      depth: Math.random(),
      radius: 0.65 + Math.random() * 1.9,
      size: 0.3 + Math.random() * 1.2,
      warm: Math.random() > 0.93,
    }))
    let solarSystem: ReturnType<typeof createSolarSystemScene> | null = null
    // This halo only changes scale and position; rasterize its gradient once.
    const horizon = document.createElement('canvas')
    horizon.width = horizon.height = 512
    const horizonBrush = horizon.getContext('2d')
    if (horizonBrush) {
      const halo = horizonBrush.createRadialGradient(
        256,
        256,
        256 * 0.28,
        256,
        256,
        256,
      )
      halo.addColorStop(0, 'rgba(0, 0, 0, 1)')
      halo.addColorStop(0.2, 'rgba(1, 3, 8, 1)')
      halo.addColorStop(0.31, 'rgba(123, 151, 175, 0.55)')
      halo.addColorStop(0.36, 'rgba(56, 75, 97, 0.28)')
      halo.addColorStop(0.65, 'rgba(20, 27, 38, 0.1)')
      halo.addColorStop(1, 'rgba(4, 10, 20, 0)')
      horizonBrush.fillStyle = halo
      horizonBrush.fillRect(0, 0, 512, 512)
    }

    const drawBlackHole = () => {
      const unit = Math.min(width, height)
      const field = Math.hypot(width, height) * 0.64
      const cx = width * (0.56 - progress * 0.04) + cameraX * unit * 0.14
      const cy = height * 0.47 + cameraY * unit * 0.14
      const immersion = smooth(progress)
      const entry = motion.matches ? 0 : smooth(approach)
      const core =
        unit * (0.075 + immersion * 0.055) + field * entry * entry * 0.85
      const zoom = 1 + immersion * 0.85 + entry * 2
      const bend = unit * 0.045
      const rotation = time * 0.095 + scrollDepth * 0.48
      const tailDepth =
        Math.sign(speed) * (0.006 + Math.min(Math.abs(speed), 2) * 0.035)
      const project = (
        angle: number,
        depth: number,
        radius: number,
        output: { x: number; y: number },
      ) => {
        const perspective = 1 / (0.12 + depth * 3.8)
        const r = core + field * 0.3 * radius * perspective * zoom
        const twist = angle + depth * (5.2 + immersion * 1.6) + rotation
        output.x =
          cx +
          Math.cos(twist) * r +
          Math.sin(depth * 3 + time * 0.1) * bend * depth
        output.y = cy + Math.sin(twist) * r * 0.86
      }

      const haze = context.createRadialGradient(
        cx,
        cy,
        Math.min(core, field * 0.9),
        cx,
        cy,
        field * 1.15,
      )
      haze.addColorStop(0, '#06090d')
      haze.addColorStop(0.18, '#0a1017')
      haze.addColorStop(0.48, '#05080c')
      haze.addColorStop(1, '#020203')
      context.fillStyle = haze
      context.fillRect(0, 0, width, height)
      context.globalCompositeOperation = 'lighter'

      for (let layer = 0; layer < 1; layer++) {
        context.save()
        context.translate(cx, cy)
        context.rotate(
          time * (layer === 0 ? 0.012 : -0.009) +
            layer * 2.1 +
            scrollDepth * 0.025,
        )
        context.globalAlpha = 0.25
        const size = field * (2.3 + layer * 0.4)
        context.drawImage(nebula, -size * 0.5, -size * 0.5, size, size)
        context.restore()
      }

      // Screen-wide foreground dust keeps the corners alive on wide displays.
      context.fillStyle = 'rgba(144, 194, 228, 0.32)'
      context.beginPath()
      const dustCount = Math.round((width < 700 ? 100 : dust.length) * quality)
      for (let index = 0; index < dustCount; index++) {
        const item = dust[index]
        const x =
          (((item.x * width +
            Math.sin(time * 0.025 + item.depth * 6) * 22 -
            cameraX * 48 * item.depth) %
            width) +
            width) %
          width
        const y =
          (((item.y * height +
            travel * 18 * item.depth -
            cameraY * 48 * item.depth) %
            height) +
            height) %
          height
        const radius = 0.35 + item.depth * 0.65
        context.moveTo(x + radius, y)
        context.arc(x, y, radius, 0, TAU)
      }
      context.fill()

      context.save()
      context.translate(cx, cy)
      context.rotate(rotation)
      context.scale(1, 0.92)
      const vortexSize = field * (3.2 + immersion * 0.35)
      context.drawImage(
        vortex,
        -vortexSize / 2,
        -vortexSize / 2,
        vortexSize,
        vortexSize,
      )
      context.restore()

      // Broken, irregular filaments expand past the camera in continuous depth.
      const ringCount = Math.round((width < 700 ? 12 : 20) * quality)
      for (let ring = ringCount - 1; ring >= 0; ring--) {
        const depth = (((ring / ringCount - travel * 0.32) % 1) + 1) % 1
        const fade = Math.min(1, depth * 9) * Math.min(1, (1 - depth) * 7)
        const radius = core + ((field * 0.23) / (0.12 + depth * 3.8)) * zoom
        context.save()
        context.translate(
          cx + Math.sin(depth * 3 + time * 0.1) * bend * depth,
          cy,
        )
        context.scale(radius, radius * 0.86)
        context.rotate(depth * (5.2 + immersion * 1.6) + rotation)
        context.strokeStyle = `rgba(97, 112, 160, ${fade * 0.075})`
        context.lineWidth = 5 / radius
        context.stroke(filaments[ring])
        context.strokeStyle = `rgba(151, 178, 205, ${fade * 0.22})`
        context.lineWidth = 0.8 / radius
        context.stroke(filaments[ring])
        context.restore()
      }

      const count = Math.round((width < 700 ? 200 : particles.length) * quality)
      for (let index = 0; index < count; index++) {
        const particle = particles[index]
        const depth = (((particle.depth - travel) % 1) + 1) % 1
        const fade = Math.min(1, depth * 14) * Math.min(1, (1 - depth) * 8)
        project(particle.angle, depth, particle.radius, head)
        if (
          head.x < -60 ||
          head.x > width + 60 ||
          head.y < -60 ||
          head.y > height + 60
        )
          continue
        project(
          particle.angle,
          Math.max(0, Math.min(1, depth + tailDepth)),
          particle.radius,
          tail,
        )
        context.strokeStyle = particle.warm
          ? `rgba(231, 190, 130, ${fade * 0.65})`
          : `rgba(151, 209, 244, ${fade * 0.6})`
        context.lineWidth = Math.min(2, particle.size / (0.6 + depth * 2))
        context.beginPath()
        context.moveTo(tail.x, tail.y)
        context.lineTo(head.x, head.y)
        context.stroke()
        if (index % 13 === 0) {
          const size = Math.min(25, 5 / (0.2 + depth))
          context.globalAlpha = fade * 0.5
          context.drawImage(
            glow,
            head.x - size / 2,
            head.y - size / 2,
            size,
            size,
          )
          context.globalAlpha = 1
        }
      }

      // Face-on rotating accretion funnel: we look along its axis into the throat.
      const disk = (front: boolean) => {
        context.save()
        context.translate(cx, cy)
        context.rotate(rotation)
        context.scale(1, 0.86)
        // One half-plane clip serves every orbit in this half of the disk.
        context.beginPath()
        context.rect(-core * 5, front ? 0 : -core * 5, core * 10, core * 5)
        context.clip()
        const layers = Math.round((width < 700 ? 9 : 14) * quality)
        for (let layer = 0; layer < layers; layer++) {
          const radius = core * (1.15 + (layer / layers) * 3.6)
          const orbit =
            time * (0.18 + (1 - layer / layers) * 0.3) +
            layer * 2.4 +
            scrollDepth * 0.18
          const start = front ? 0 : Math.PI
          context.beginPath()
          context.ellipse(0, 0, radius, radius, 0, start, start + Math.PI)
          context.strokeStyle = `rgba(106, 136, 178, ${(1 - layer / layers) * 0.16})`
          context.lineWidth = core * 0.065
          context.stroke()
          context.beginPath()
          context.arc(0, 0, radius, orbit, orbit + 1.15)
          context.strokeStyle =
            layer % 5 === 0
              ? 'rgba(228, 189, 134, 0.3)'
              : 'rgba(158, 215, 247, 0.32)'
          context.lineWidth = core * 0.018
          context.stroke()
        }
        context.restore()
      }
      disk(false)

      // A soft photon halo surrounds the dark vanishing point.
      context.globalCompositeOperation = 'source-over'
      context.drawImage(
        horizon,
        cx - core * 2.5,
        cy - core * 2.5,
        core * 5,
        core * 5,
      )
      context.globalCompositeOperation = 'lighter'
      disk(true)
      // Thin lensed arcs retain a crisp horizon inside the softer bloom.
      context.strokeStyle = 'rgba(180, 220, 250, 0.24)'
      context.lineWidth = Math.max(0.6, unit * 0.001)
      context.beginPath()
      context.ellipse(
        cx,
        cy,
        core * 1.26,
        core * 1.22,
        -0.22,
        Math.PI * 1.04,
        Math.PI * 1.94,
      )
      context.stroke()
      context.globalCompositeOperation = 'source-over'

      const shade = context.createRadialGradient(
        cx,
        cy,
        unit * 0.2,
        cx,
        cy,
        Math.max(width, height) * 0.8,
      )
      shade.addColorStop(0, 'rgba(0, 0, 0, 0)')
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.52)')
      context.fillStyle = shade
      context.fillRect(0, 0, width, height)
    }

    const draw = () => {
      const blend = motion.matches
        ? constellation >= 0.5
          ? 1
          : 0
        : smooth(constellation)
      if (blend < 0.999) {
        drawBlackHole()
        // Darkness at the horizon bridges the two scenes without a bright flash.
        const darkness = motion.matches
          ? 0
          : smooth(Math.max(0, (approach - 0.65) / 0.35))
        if (darkness > 0.001) {
          context.fillStyle = `rgba(0, 0, 0, ${darkness * 0.94})`
          context.fillRect(0, 0, width, height)
        }
      }
      if (blend > 0) {
        solarSystem ??= createSolarSystemScene(glow)
        if (canvas.dataset.renderer !== solarSystem.mode)
          canvas.dataset.renderer = solarSystem.mode
        solarSystem.render(context, {
          width,
          height,
          time: motion.matches ? 0 : time,
          pointerX: motion.matches ? 0 : cameraX,
          pointerY: motion.matches ? 0 : cameraY,
          progress: motion.matches ? 0 : ventureProgress,
          opacity: blend >= 0.999 ? 1 : blend,
          quality,
        })
      }
    }

    const tick = (now: number) => {
      if (motion.matches) {
        draw()
        return
      }
      const frameInterval = previous ? now - previous : 0
      const delta = previous ? Math.min((now - previous) / 1000, 0.05) : 0
      // Ambient drift needs fewer frames; interaction keeps full responsiveness.
      const fps = now < activeUntil ? 60 : 30
      if (previous && now - previous < 1000 / fps - 0.5) {
        frame = requestAnimationFrame(tick)
        return
      }
      previous = now
      const easing = 1 - Math.exp(-delta * 4)
      // Scroll controls actual camera distance, so every gesture advances the
      // journey and scrolling upward retraces it. Exponential easing adds inertia.
      const depthStep = (targetDepth - scrollDepth) * (1 - Math.exp(-delta * 6))
      scrollDepth += depthStep
      progress += (targetProgress - progress) * easing
      approach += (targetApproach - approach) * easing
      constellation += (targetConstellation - constellation) * easing
      ventureProgress += (targetVentureProgress - ventureProgress) * easing
      speed = 0.025 + (delta > 0 ? depthStep / delta : 0)
      cameraX += (pointerX - cameraX) * easing
      cameraY += (pointerY - cameraY) * easing
      time += delta
      drift = (drift + delta * 0.025) % 25
      travel = drift + scrollDepth
      const started = performance.now()
      draw()
      renderCost += (performance.now() - started - renderCost) * 0.05
      // Include delayed frames: CPU submission time alone misses GPU pressure.
      slowFrames =
        renderCost > 10 || frameInterval > (1000 / fps) * 1.8
          ? slowFrames + 1
          : Math.max(0, slowFrames - 2)
      if (slowFrames > 45 && quality > 0.6) {
        quality = Math.max(0.6, quality - 0.2)
        slowFrames = 0
        renderCost = 0
        resize()
      }
      frame = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      previous = 0
      if (
        !visible ||
        document.hidden ||
        document.documentElement.hasAttribute('data-menu-open')
      )
        return
      if (motion.matches) draw()
      else frame = requestAnimationFrame(tick)
    }
    const resize = () => {
      width = Math.max(1, canvas.clientWidth)
      height = Math.max(1, canvas.clientHeight)
      const ratio =
        quality *
        Math.min(
          window.devicePixelRatio || 1,
          width < 700 ? 1 : 1.25,
          Math.sqrt(1_000_000 / (width * height)),
        )
      const pixelWidth = Math.round(width * ratio)
      const pixelHeight = Math.round(height * ratio)
      if (canvas.width === pixelWidth && canvas.height === pixelHeight) return
      canvas.width = pixelWidth
      canvas.height = pixelHeight
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (visible && !document.hidden && motion.matches) draw()
    }
    const onMotion = (event: Event) => {
      const detail = (event as CustomEvent<CosmicMotionDetail>).detail
      targetProgress = Math.max(0, Math.min(1, detail.progress))
      targetDepth = Math.max(0, detail.distance) * 1.4
      targetApproach = detail.approach
      targetConstellation = detail.constellation
      targetVentureProgress = detail.ventureProgress
      if (motion.matches) {
        const changed = constellation >= 0.5 !== targetConstellation >= 0.5
        constellation = targetConstellation
        if (
          changed &&
          visible &&
          !document.hidden &&
          !document.documentElement.hasAttribute('data-menu-open')
        )
          draw()
        return
      }
      activeUntil = performance.now() + 1400
    }
    const move = (event: PointerEvent) => {
      if (motion.matches || event.pointerType === 'touch') return
      pointerX = Math.max(-0.5, Math.min(0.5, event.clientX / width - 0.5))
      pointerY = Math.max(-0.5, Math.min(0.5, event.clientY / height - 0.5))
      activeUntil = performance.now() + 1400
    }
    const leave = () => {
      pointerX = 0
      pointerY = 0
      activeUntil = performance.now() + 1400
    }
    const menuObserver = new MutationObserver(sync)
    menuObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-menu-open'],
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    const resizeObserver = new ResizeObserver(resize)
    resize()
    observer.observe(canvas)
    resizeObserver.observe(canvas)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('singularity-motion', onMotion)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      solarSystem?.dispose()
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
      menuObserver.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('singularity-motion', onMotion)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return <canvas ref={canvasRef} className="neural-canvas" aria-hidden="true" />
}
