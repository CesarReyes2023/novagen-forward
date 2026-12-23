import { useEffect, type RefObject } from 'react'

/**
 * Watches every element with the `.reveal` class inside `root` and adds
 * `.visible` the first time it scrolls into view. Pure IntersectionObserver
 * plus a CSS transition (see `.reveal` in global.css) — no animation
 * library needed for this effect.
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = root.current
    if (!container) return

    const elements = container.querySelectorAll<HTMLElement>(
      '.reveal:not(.visible)',
    )
    if (elements.length === 0) return

    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    const revealAll = () =>
      elements.forEach((element) => element.classList.add('visible'))

    // Keep content visible when animation is disabled or observation is unavailable.
    if (motionPreference.matches || !('IntersectionObserver' in window)) {
      revealAll()
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0, rootMargin: '0px 0px -24px 0px' },
    )

    const onMotionChange = () => {
      if (!motionPreference.matches) return
      observer.disconnect()
      revealAll()
    }

    elements.forEach((element) => observer.observe(element))
    motionPreference.addEventListener('change', onMotionChange)

    return () => {
      observer.disconnect()
      motionPreference.removeEventListener('change', onMotionChange)
    }
  }, [root])
}
