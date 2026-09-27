import { useEffect } from 'react'

/** Publishes camera distance only when scrolling or the scene size changes. */
export function useCosmicMotion() {
  useEffect(() => {
    const area = document.querySelector<HTMLElement>('.neural-experience')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let start = 0
    let max = 0
    let viewport = 1
    let previousOffset = -1
    let needsMeasure = true
    const publish = () => {
      frame = 0
      if (document.hidden || motion.matches) return
      if (needsMeasure) {
        start = area ? area.getBoundingClientRect().top + window.scrollY : 0
        viewport = Math.max(1, window.innerHeight)
        max = Math.max(
          0,
          (area?.offsetHeight ?? document.documentElement.scrollHeight) -
            viewport,
        )
        needsMeasure = false
        previousOffset = -1
      }
      const offset = Math.max(0, Math.min(max, window.scrollY - start))
      if (offset === previousOffset) return
      previousOffset = offset
      window.dispatchEvent(
        new CustomEvent('singularity-motion', {
          detail: {
            progress: max > 0 ? offset / max : 0,
            distance: offset / viewport,
          },
        }),
      )
    }
    const schedule = () => {
      if (!frame && !document.hidden && !motion.matches)
        frame = requestAnimationFrame(publish)
    }
    const measure = () => {
      needsMeasure = true
      schedule()
    }
    const observer = new ResizeObserver(measure)
    if (area) observer.observe(area)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    document.addEventListener('visibilitychange', measure)
    motion.addEventListener('change', measure)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      document.removeEventListener('visibilitychange', measure)
      motion.removeEventListener('change', measure)
    }
  }, [])
}
