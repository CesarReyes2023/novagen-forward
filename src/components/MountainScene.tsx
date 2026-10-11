import { useEffect, useRef } from 'react'
import { loadTerrain } from '../scene/loadTerrain'

export default function MountainScene({ active }: { active: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef(active)

  useEffect(() => {
    activeRef.current = active
    window.dispatchEvent(new Event('mountain-active'))
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    const tag = tagRef.current
    if (!canvas || !tag) return
    let dispose: (() => void) | undefined
    let controller: AbortController | undefined
    let pendingFrame = 0
    let initialization: Promise<void> = Promise.resolve()
    const initialize = () => {
      controller?.abort()
      dispose?.()
      dispose = undefined
      controller = new AbortController()
      const signal = controller.signal
      delete document.documentElement.dataset.sceneReady
      // Allow the page and its lightweight animated preview to paint first.
      cancelAnimationFrame(pendingFrame)
      pendingFrame = requestAnimationFrame(() => {
        pendingFrame = requestAnimationFrame(() => {
          initialization = initialization
            .catch(() => {})
            .then(async () => {
              try {
                if (signal.aborted) return
                const mobile =
                  innerWidth < 860 || matchMedia('(pointer: coarse)').matches
                const [terrain, { createMountain }] = await Promise.all([
                  loadTerrain(mobile, signal),
                  import('../scene/createMountain'),
                ])
                if (signal.aborted) return
                const cleanup = await createMountain(
                  canvas,
                  tag,
                  () => activeRef.current,
                  terrain,
                )
                if (signal.aborted) {
                  cleanup()
                  return
                }
                dispose = cleanup
                if (canvas.dataset.ready)
                  document.documentElement.dataset.sceneReady = 'true'
              } catch (error) {
                if (!signal.aborted)
                  console.warn('The scene preview remains available.', error)
              }
            })
        })
      })
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    initialize()
    motion.addEventListener('change', initialize)
    const onLost = (event: Event) => {
      event.preventDefault()
      controller?.abort()
      dispose?.()
      dispose = undefined
      delete document.documentElement.dataset.sceneReady
    }
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', initialize)
    return () => {
      controller?.abort()
      cancelAnimationFrame(pendingFrame)
      motion.removeEventListener('change', initialize)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', initialize)
      dispose?.()
    }
  }, [])

  return (
    <>
      <canvas id="gl" ref={canvasRef} aria-hidden="true" />
      <div id="tag" ref={tagRef} aria-hidden="true" />
    </>
  )
}
