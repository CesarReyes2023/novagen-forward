import { t } from '../preferences'
import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { loadTerrain } from '../scene/loadTerrain'

export default function MountainScene({
  active,
  motionSlot,
}: {
  active: number
  motionSlot: HTMLDivElement | null
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef(active)
  const initializationRef = useRef<Promise<void>>(Promise.resolve())
  const [status, setStatus] = useState<
    'loading' | 'waiting' | 'ready' | 'reduced' | 'failed'
  >('loading')
  const [retry, setRetry] = useState(0)
  const [playRequested, setPlayRequested] = useState(false)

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
    let loadingTimer = 0
    const initialize = () => {
      controller?.abort()
      dispose?.()
      dispose = undefined
      controller = new AbortController()
      const signal = controller.signal
      delete document.documentElement.dataset.sceneReady
      delete canvas.dataset.ready
      clearTimeout(loadingTimer)
      loadingTimer = window.setTimeout(() => {
        if (!signal.aborted) setStatus('waiting')
      }, 12000)
      // Allow the page and its lightweight animated preview to paint first.
      cancelAnimationFrame(pendingFrame)
      pendingFrame = requestAnimationFrame(() => {
        setStatus('loading')
        pendingFrame = requestAnimationFrame(() => {
          initializationRef.current = initializationRef.current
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
                  motion.matches && !playRequested,
                )
                if (signal.aborted) {
                  cleanup()
                  return
                }
                dispose = cleanup
                if (canvas.dataset.ready) {
                  document.documentElement.dataset.sceneReady = 'true'
                  setStatus(
                    motion.matches && !playRequested ? 'reduced' : 'ready',
                  )
                }
              } catch (error) {
                if (!signal.aborted) {
                  setStatus('failed')
                  console.warn('The scene preview remains available.', error)
                }
              } finally {
                if (!signal.aborted) clearTimeout(loadingTimer)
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
      clearTimeout(loadingTimer)
      delete canvas.dataset.ready
      delete document.documentElement.dataset.sceneReady
      setStatus('failed')
    }
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', initialize)
    return () => {
      controller?.abort()
      cancelAnimationFrame(pendingFrame)
      clearTimeout(loadingTimer)
      motion.removeEventListener('change', initialize)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', initialize)
      dispose?.()
    }
  }, [retry, playRequested])

  const retryLabel =
    status === 'waiting'
      ? t('Animation delayed. Retry', 'La animación está tardando. Reintentar')
      : t('Animation unavailable. Retry', 'Animación no disponible. Reintentar')
  const motionLabel = playRequested
    ? t('Use reduced motion', 'Reducir movimiento')
    : t('Play animation', 'Activar animación')
  return (
    <>
      <canvas id="gl" ref={canvasRef} aria-hidden="true" />
      <div id="tag" ref={tagRef} aria-hidden="true" />
      {motionSlot &&
        (status === 'reduced' || (status === 'ready' && playRequested)) &&
        createPortal(
          <button
            type="button"
            title={motionLabel}
            aria-label={motionLabel}
            onClick={() => setPlayRequested(!playRequested)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d={
                  playRequested
                    ? 'M3 2h3v12H3zM10 2h3v12h-3z'
                    : 'M4 2l10 6-10 6z'
                }
              />
            </svg>
          </button>,
          motionSlot,
        )}
      {motionSlot &&
        (status === 'waiting' || status === 'failed') &&
        createPortal(
          <button
            type="button"
            aria-label={retryLabel}
            title={retryLabel}
            onClick={() => setRetry((value) => value + 1)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M20 10a8 8 0 1 0 0 5M20 4v6h-6" />
            </svg>
          </button>,
          motionSlot,
        )}
    </>
  )
}
