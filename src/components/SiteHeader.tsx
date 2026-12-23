import Preferences from './Preferences'
import { t } from '../preferences'
import { useEffect, useRef } from 'react'
import BrandMark from './BrandMark'
import { navigation } from '../hooks/useSectionNavigation'

export default function SiteHeader({
  activeSection,
  motionRef,
}: {
  activeSection: string
  motionRef: (element: HTMLDivElement | null) => void
}) {
  const menuRef = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const menu = menuRef.current
      if (
        menu?.open &&
        event.target instanceof Node &&
        !menu.contains(event.target)
      )
        menu.open = false
    }
    const escape = (event: KeyboardEvent) => {
      const menu = menuRef.current
      if (event.key === 'Escape' && menu?.open) {
        menu.open = false
        menu.querySelector('summary')?.focus()
      }
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', closeOutside)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', closeOutside)
    }
  }, [])
  return (
    <header className="site-header site-panel">
      <a className="brand" href="#top">
        <BrandMark />
      </a>
      <nav aria-label={t('Main navigation', 'Navegación principal')}>
        {navigation.map((item) => (
          <a
            key={item.id}
            href={`#${item.target}`}
            aria-current={activeSection === item.id ? 'location' : undefined}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <Preferences />
      <div ref={motionRef} className="motion-slot" />
      <details
        className="mobile-navigation"
        ref={menuRef}
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            event.currentTarget.open = false
          }
        }}
      >
        <summary aria-label={t('Menu', 'Menú')}>
          <span className="menu-label">{t('Menu', 'Menú')}</span>
          <span className="menu-icon" aria-hidden="true" />
        </summary>
        <nav
          className="site-panel"
          aria-label={t('Mobile navigation', 'Navegación móvil')}
        >
          {navigation.map((item) => (
            <a
              key={item.id}
              href={`#${item.target}`}
              aria-current={activeSection === item.id ? 'location' : undefined}
              onClick={(event) => {
                const menu = event.currentTarget.closest('details')
                if (menu) menu.open = false
              }}
            >
              {item.label}
              <span aria-hidden="true">&#8594;</span>
            </a>
          ))}
        </nav>
      </details>
    </header>
  )
}
