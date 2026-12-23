import { t } from '../preferences'
import { useEffect, useRef, useState } from 'react'
import type { Venture } from '../data/portfolio'
import FeaturedProject from './FeaturedProject'

export default function FeaturedProjects({
  ventures,
}: {
  ventures: Venture[]
}) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [hovered, setHovered] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pageVisible, setPageVisible] = useState(!document.hidden)
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.15 },
    )
    if (root.current) observer.observe(root.current)
    const onVisibility = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
  const rotating = !paused && !hovered && !demoOpen && visible && pageVisible
  useEffect(() => {
    if (!rotating || ventures.length < 2) return
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % ventures.length),
      15000,
    )
    return () => window.clearInterval(timer)
  }, [rotating, index, ventures.length])
  if (!ventures.length) return null
  const change = (direction: number) => {
    setDemoOpen(false)
    setIndex(
      (current) => (current + direction + ventures.length) % ventures.length,
    )
  }
  return (
    <section
      ref={root}
      className="featured-carousel"
      aria-label={t('Featured projects', 'Proyectos destacados')}
      aria-roledescription={t('carousel', 'carrusel')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setPaused(true)}
    >
      <div className="featured-carousel-controls">
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={
            paused
              ? t(
                  'Start automatic project rotation',
                  'Iniciar la rotación automática de proyectos',
                )
              : t(
                  'Pause automatic project rotation',
                  'Pausar la rotación automática de proyectos',
                )
          }
        >
          {paused
            ? t('Resume slideshow', 'Reanudar')
            : t('Pause slideshow', 'Pausar')}
        </button>
        <span
          className="featured-project-position"
          aria-live={rotating ? 'off' : 'polite'}
        >
          {index + 1} / {ventures.length} · {ventures[index].name}
        </span>
        <div className="featured-carousel-arrows">
          <button
            type="button"
            aria-label={t('Previous featured project', 'Proyecto anterior')}
            onClick={() => change(-1)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label={t('Next featured project', 'Proyecto siguiente')}
            onClick={() => change(1)}
          >
            →
          </button>
        </div>
      </div>
      <div
        role="group"
        aria-roledescription={t('slide', 'diapositiva')}
        aria-label={`${index + 1} ${t('of', 'de')} ${ventures.length}: ${ventures[index].name}`}
      >
        <FeaturedProject
          key={ventures[index].id}
          venture={ventures[index]}
          onDemoChange={setDemoOpen}
        />
      </div>
    </section>
  )
}
