import { useEffect } from 'react'

/** Pause decorative CSS animation while covered, hidden, or off screen. */
export function useAmbientMotion() {
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.hero__badge, .story__thesis-logo, .hero__scroll',
      ),
    )
    const visibility = new Map(elements.map((element) => [element, false]))
    const sync = () => {
      const hidden =
        document.hidden ||
        document.documentElement.hasAttribute('data-menu-open')
      for (const [element, visible] of visibility) {
        element.style.setProperty(
          '--ambient-play-state',
          !hidden && visible ? 'running' : 'paused',
        )
      }
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        visibility.set(entry.target as HTMLElement, entry.isIntersecting)
      sync()
    })
    elements.forEach((element) => observer.observe(element))
    const menuObserver = new MutationObserver(sync)
    menuObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-menu-open'],
    })
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      observer.disconnect()
      menuObserver.disconnect()
      document.removeEventListener('visibilitychange', sync)
      elements.forEach((element) =>
        element.style.removeProperty('--ambient-play-state'),
      )
    }
  }, [])
}
