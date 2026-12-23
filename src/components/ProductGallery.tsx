import { t } from '../preferences'
import { useState, useRef } from 'react'
import type { Venture } from '../data/portfolio'

const mobileSearch = {
  src: import.meta.env.BASE_URL + 'clarifii-mobile.webp',
  alt: t(
    'Clarifii mobile search showing results for Louis',
    'Búsqueda móvil de Louis en Clarifii',
  ),
  caption: t(
    'Search companies and counterparties with Clarifii',
    'Busca empresas y contrapartes con Clarifii',
  ),
  label: t('Mobile search', 'Búsqueda móvil'),
  width: 414,
  height: 822,
  sourceLabel: t('Captured from Clarifii', 'Captura de Clarifii'),
}

export default function ProductGallery({
  venture,
  phone = false,
}: {
  venture: Venture
  phone?: boolean
}) {
  const shots =
    venture.id === 'clarifii'
      ? [...(venture.screenshots ?? []), mobileSearch]
      : (venture.screenshots ?? [])
  const [selected, setSelected] = useState(
    phone && venture.id === 'clarifii' ? shots.length - 1 : 0,
  )
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const zoom = useRef<HTMLDialogElement>(null)
  const [enlarged, setEnlarged] = useState(false)
  const shot = shots[selected]
  if (!shot) return null
  const portrait = shot.height > shot.width
  const change = (i: number) => {
    setSelected((i + shots.length) % shots.length)
    setEnlarged(false)
    zoom.current?.querySelector('.zoom-area')?.scrollTo(0, 0)
  }
  const controls = shots.length > 1 && (
    <div
      className="gallery-controls"
      role="group"
      aria-label={venture.name + ' ' + t('screenshots', 'capturas')}
    >
      {shots.map((item, i) => (
        <button
          key={item.src}
          type="button"
          aria-pressed={selected === i}
          onClick={() => change(i)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
  const expand = t('View full size', 'Ver a tamaño completo')
  return (
    <figure className="product-gallery">
      <button
        type="button"
        className={
          'device gallery-frame ' +
          (portrait ? 'gallery-frame-phone' : 'device-desktop')
        }
        onTouchStart={({ touches }) => {
          swipe.current =
            touches.length === 1
              ? { x: touches[0].clientX, y: touches[0].clientY }
              : null
        }}
        onTouchEnd={(e) => {
          const start = swipe.current
          swipe.current = null
          if (!start || shots.length < 2) return
          const dx = e.changedTouches[0].clientX - start.x
          if (
            Math.abs(dx) > 45 &&
            Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.y) * 1.5
          ) {
            change(selected + (dx < 0 ? 1 : -1))
          }
        }}
        aria-label={expand + ' · ' + shot.label}
        onClick={() => zoom.current?.showModal()}
      >
        <img
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          loading="lazy"
          decoding="async"
        />
      </button>
      <figcaption>
        <span>{shot.caption}</span>
        <span className="gallery-source">
          {shot.sourceLabel} ·{' '}
          <button type="button" onClick={() => zoom.current?.showModal()}>
            {expand} ↗
          </button>
        </span>
      </figcaption>
      {controls}
      <dialog
        ref={zoom}
        className="zoom-gallery"
        aria-label={venture.name}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') change(selected - 1)
          if (e.key === 'ArrowRight') change(selected + 1)
        }}
        onClose={() => setEnlarged(false)}
      >
        <div className="zoom-bar">
          <span>
            {venture.name} / {selected + 1} · {shots.length}
          </span>
          <button
            onClick={() => setEnlarged(!enlarged)}
            aria-pressed={enlarged}
          >
            {enlarged ? t('Fit', 'Ajustar') : '100%'}
          </button>
          <button
            onClick={() => zoom.current?.close()}
            aria-label={t('Close', 'Cerrar')}
          >
            ×
          </button>
        </div>
        <div className="zoom-area" tabIndex={0}>
          {/* The modal reuses the same cached asset. */}
          <img
            className={enlarged ? 'original' : ''}
            src={shot.src}
            alt={shot.alt}
            loading="lazy"
          />
        </div>
        {controls}
      </dialog>
    </figure>
  )
}
