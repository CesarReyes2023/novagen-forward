import { useEffect, useRef } from 'react'
import { createImmersiveScene } from './luminousWorld'

export default function ImmersiveScene() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let scene = createImmersiveScene(canvas)
    if (!scene) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      previous = 0,
      time = 0,
      phase = 0,
      target = 0,
      selected = -1,
      x = 0,
      y = 0,
      px = 0,
      py = 0,
      visible = true,
      lost = false
    let slowFrames = 0,
      fastFrames = 0,
      qualityCooldown = 0
    const paused = () =>
      document.hidden ||
      !visible ||
      lost ||
      document.documentElement.hasAttribute('data-menu-open')
    const draw = (now: number) => {
      frame = 0
      if (paused()) {
        previous = 0
        return
      }
      if (previous && now - previous < 32 && !reduced.matches) {
        frame = requestAnimationFrame(draw)
        return
      }
      const dt = previous ? Math.min((now - previous) / 1000, 0.08) : 0.016
      // Measure the delivered cadence, including GPU stalls, after the 30fps cap.
      if (previous && !reduced.matches && now > qualityCooldown) {
        const elapsed = now - previous
        slowFrames = elapsed > 48 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
        fastFrames = elapsed < 36 ? fastFrames + 1 : 0
        if (slowFrames >= 12 || fastFrames >= 240) {
          scene?.adjustQuality(slowFrames >= 12 ? 0.72 : 1.2)
          slowFrames = 0
          fastFrames = 0
          qualityCooldown = now + 4000
        }
      }
      previous = now
      if (!reduced.matches) time += dt
      const smoothing = reduced.matches ? 1 : 1 - Math.exp(-dt * 4)
      phase =
        Math.abs(target - phase) < 0.0001
          ? target
          : phase + (target - phase) * smoothing
      x = Math.abs(px - x) < 0.001 ? px : x + (px - x) * smoothing
      y = Math.abs(py - y) < 0.001 ? py : y + (py - y) * smoothing
      scene?.draw(
        time,
        phase,
        reduced.matches ? 0 : x,
        reduced.matches ? 0 : y,
        selected,
      )
      if (!reduced.matches) frame = requestAnimationFrame(draw)
    }
    const wake = () => {
      if (!frame && !paused()) frame = requestAnimationFrame(draw)
    }
    const scroll = () => {
      const anchors = ['story', 'model', 'portfolio'].map((id, index) => {
        const el = document.getElementById(id)
        return el
          ? el.getBoundingClientRect().top + scrollY
          : innerHeight * (index + 1)
      })
      const positions = [0, ...anchors]
      const position = Math.max(0, scrollY)
      let segment = 0
      while (segment < 2 && position >= positions[segment + 1]) segment++
      target =
        segment +
        Math.min(
          1,
          (position - positions[segment]) /
            Math.max(1, positions[segment + 1] - positions[segment]),
        )
      wake()
    }
    const selectProduct = (event: Event) => {
      const value = (event as CustomEvent<number>).detail
      selected = Number.isInteger(value) && value >= 0 && value < 6 ? value : -1
      canvas.dataset.selected = String(selected)
      wake()
    }
    const resize = () => {
      scene?.resize()
      scroll()
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && !reduced.matches) {
        px = (e.clientX / innerWidth) * 2 - 1
        py = 1 - (e.clientY / innerHeight) * 2
        wake()
      }
    }
    const leave = () => {
      px = 0
      py = 0
      wake()
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      frame = 0
      previous = 0
      slowFrames = 0
      fastFrames = 0
      qualityCooldown = performance.now() + 2000
      wake()
    }
    const loss = (e: Event) => {
      e.preventDefault()
      lost = true
      canvas.dataset.renderer = 'fallback'
      sync()
    }
    const restore = () => {
      scene?.dispose()
      scene = createImmersiveScene(canvas)
      lost = !scene
      resize()
      sync()
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting
      sync()
    })
    observer.observe(canvas)
    const layout = new ResizeObserver(resize)
    layout.observe(canvas)
    const content = document.querySelector('.neural-experience')
    if (content) layout.observe(content)
    const menu = new MutationObserver(sync)
    menu.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-menu-open'],
    })
    addEventListener('novagen-product', selectProduct)
    canvas.addEventListener('scene-ready', wake)
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('resize', resize)
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    canvas.addEventListener('webglcontextlost', loss)
    canvas.addEventListener('webglcontextrestored', restore)
    resize()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      layout.disconnect()
      menu.disconnect()
      scene?.dispose()
      removeEventListener('novagen-product', selectProduct)
      removeEventListener('scroll', scroll)
      removeEventListener('resize', resize)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
      canvas.removeEventListener('webglcontextlost', loss)
      canvas.removeEventListener('webglcontextrestored', restore)
      canvas.removeEventListener('scene-ready', wake)
    }
  }, [])
  return (
    <canvas
      ref={ref}
      className="neural-canvas immersive-canvas"
      aria-hidden="true"
    />
  )
}
