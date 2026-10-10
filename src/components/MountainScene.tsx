import { useEffect, useRef } from 'react'
import { createMountain } from '../scene/createMountain'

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
    const initialize = () => {
      dispose?.()
      dispose = createMountain(canvas, tag, () => activeRef.current)
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    initialize()
    motion.addEventListener('change', initialize)
    return () => {
      motion.removeEventListener('change', initialize)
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
