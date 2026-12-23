import { useEffect, useRef } from 'react'
import { quality } from '../preferences'

export function Effects() {
  const rail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let frame = 0,
      glowFrame = 0
    const progress = () => {
      frame = 0
      document
        .querySelector('.site-header')
        ?.classList.toggle('compact', scrollY > 48)
      const max = document.documentElement.scrollHeight - innerHeight
      if (rail.current)
        rail.current.style.transform =
          'scaleY(' + Math.max(0, Math.min(1, scrollY / Math.max(1, max))) + ')'
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(progress)
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const light = (e: PointerEvent) => {
      if (motion.matches || quality === 'eco' || e.pointerType !== 'mouse')
        return
      cancelAnimationFrame(glowFrame)
      glowFrame = requestAnimationFrame(() => {
        const panel =
          e.target instanceof Element
            ? e.target.closest<HTMLElement>(
                '.tile,.action-link,.glass,.hero-manifesto,.footer-panel',
              )
            : null
        if (!panel) return
        const b = panel.getBoundingClientRect()
        if (panel.matches('.action-link')) {
          panel.style.setProperty(
            '--pull-x',
            ((e.clientX - b.left) / b.width - 0.5) * 8 + 'px',
          )
          panel.style.setProperty(
            '--pull-y',
            ((e.clientY - b.top) / b.height - 0.5) * 6 + 'px',
          )
          return
        }
        panel.style.setProperty('--spot-x', e.clientX - b.left + 'px')
        panel.style.setProperty('--spot-y', e.clientY - b.top + 'px')
      })
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('pointermove', light)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(glowFrame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('pointermove', light)
    }
  }, [])
  return (
    <div className="journey-rail" aria-hidden="true">
      <div ref={rail} />
    </div>
  )
}
const icons = [
  'M3 20v-9l9-8 9 8v9h-6v-6H9v6z',
  'M2 9l10-6 10 6H2zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
  'M18 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6M8 10l2 2 4-4',
  'M3 7h18v13H3zM8 7V4h8v3M3 12l9 2 9-2m-9 1v3',
  'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-5',
  'M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 4h4',
]
export function AreaIcon({ index }: { index: number }) {
  return (
    <svg
      className="area-icon"
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[index]} />
    </svg>
  )
}
