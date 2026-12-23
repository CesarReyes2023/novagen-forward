import { t } from '../preferences'
import { useEffect } from 'react'

export const navigation = [
  { id: 'model', target: 'model', label: t('Approach', 'Método') },
  { id: 'focus', target: 'focus', label: t('Focus', 'Áreas') },
  { id: 'products', target: 'portfolio', label: t('Solutions', 'Soluciones') },
  { id: 'presence', target: 'presence', label: t('Reach', 'Alcance') },
  { id: 'summit', target: 'summit', label: t('Contact', 'Contacto') },
]

export function useSectionNavigation() {
  useEffect(() => {
    const jump = (id = 'portfolio') => {
      const target = document.getElementById(id)
      if (!target) return
      const heading =
        id === 'portfolio'
          ? (document.getElementById('portfolio-title') ?? target)
          : target
      window.scrollTo({
        top: heading.getBoundingClientRect().top + window.scrollY - 32,
        behavior: 'instant',
      })
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1
      target.focus({ preventScroll: true })
      window.dispatchEvent(new Event('mountain-jump'))
    }
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const link =
        event.target instanceof Element ? event.target.closest('a') : null
      const hash = link?.getAttribute('href') ?? ''
      if (!hash.startsWith('#') || link?.hasAttribute('download')) return
      const id = hash === '#products' ? 'portfolio' : hash.slice(1)
      if (!document.getElementById(id)) return
      event.preventDefault()
      if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`)
      jump(id)
    }
    const onHash = () => {
      const id =
        location.hash === '#products' ? 'portfolio' : location.hash.slice(1)
      if (id) jump(id)
    }
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHash)
    const initialFrame = requestAnimationFrame(onHash)
    return () => {
      cancelAnimationFrame(initialFrame)
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHash)
    }
  }, [])
}
