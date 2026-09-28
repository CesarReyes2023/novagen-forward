import { useEffect } from 'react'

export type CosmicMotionDetail = {
  progress: number
  distance: number
  approach: number
  constellation: number
  ventureProgress: number
}

const clamp = (value: number) => Math.max(0, Math.min(1, value))

/** Publishes camera distance only when scrolling or the scene size changes. */
export function useCosmicMotion() {
  useEffect(() => {
    const area = document.querySelector<HTMLElement>('.neural-experience')
    const model = document.querySelector<HTMLElement>('.story__thesis-layout')
    const portfolio = document.getElementById('portfolio')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let start = 0
    let max = 0
    let viewport = 1
    let previousOffset = -1
    let needsMeasure = true
    let arrivalStart = 1
    let arrivalEnd = 2
    let revealEnd = 3
    const publish = () => {
      frame = 0
      if (document.hidden) return
      if (needsMeasure) {
        start = area ? area.getBoundingClientRect().top + window.scrollY : 0
        viewport = Math.max(1, window.innerHeight)
        max = Math.max(
          0,
          (area?.offsetHeight ?? document.documentElement.scrollHeight) -
            viewport,
        )
        const modelEnd = model
          ? model.getBoundingClientRect().bottom + window.scrollY - start
          : viewport * 2
        const portfolioTop = portfolio
          ? portfolio.getBoundingClientRect().top + window.scrollY - start
          : modelEnd + viewport * 0.4
        arrivalStart = Math.max(1, modelEnd - viewport * 0.85)
        arrivalEnd = Math.max(
          arrivalStart + viewport * 0.25,
          modelEnd - viewport * 0.4,
        )
        revealEnd = Math.max(
          arrivalEnd + viewport * 0.3,
          portfolioTop - viewport * 0.18,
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
            progress: clamp(offset / arrivalEnd),
            distance: offset / viewport,
            approach: clamp(
              (offset - arrivalStart) / (arrivalEnd - arrivalStart),
            ),
            constellation: clamp(
              (offset - arrivalEnd) / (revealEnd - arrivalEnd),
            ),
            ventureProgress: clamp(
              (offset - revealEnd) / Math.max(1, max - revealEnd),
            ),
          },
        }),
      )
    }
    const schedule = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(publish)
    }
    const measure = () => {
      needsMeasure = true
      schedule()
    }
    const observer = new ResizeObserver(measure)
    if (area) observer.observe(area)
    if (model) observer.observe(model)
    if (portfolio) observer.observe(portfolio)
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
