import { useRef, useState, useEffect } from 'react'
import { atlas, headquarters, locations, refreshAtlas } from '../data/atlas'
import { ventures } from '../data/portfolio'
import { t } from '../preferences'

export default function Atlas({
  openProject,
  shown,
  onDismiss,
}: {
  openProject: (index: number) => void
  shown: boolean
  onDismiss: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  const start = useRef<{
    x: number
    y: number
    lon: number
    lat: number
  } | null>(null)
  const [index, setIndex] = useState(-1)
  const place = locations[index]
  const select = (i: number) => {
    setIndex(i)
    atlas.selected = i
    const p = locations[i]
    atlas.longitude = p ? (-(90 + p.lon) * Math.PI) / 180 : -0.42
    atlas.latitude = p ? (p.lat * Math.PI) / 180 : 0.24
    atlas.zoom = p ? 1.72 : 1
    refreshAtlas()
  }
  const zoom = (step: number) => {
    atlas.zoom = Math.max(0.75, Math.min(3, atlas.zoom + step))
    refreshAtlas()
  }
  useEffect(() => {
    if (!shown) return
    const modal = dialog.current!
    modal.showModal()
    atlas.open = true
    const measure = () => {
      if (!stage.current) return
      atlas.bounds = stage.current.getBoundingClientRect()
      refreshAtlas()
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (stage.current) observer.observe(stage.current)
    return () => {
      observer.disconnect()
      atlas.open = false
      atlas.selected = -1
      window.dispatchEvent(new Event('mountain-jump'))
    }
  }, [shown])
  return (
    <dialog
      ref={dialog}
      className="atlas"
      onClose={() => {
        select(-1)
        onDismiss()
      }}
      aria-labelledby="atlas-title"
    >
      <div className="toolbar">
        <h2 id="atlas-title">{t('Project atlas', 'Mapa de proyectos')}</h2>
        <button
          onClick={() => dialog.current?.close()}
          aria-label={t('Close', 'Cerrar')}
        >
          ×
        </button>
      </div>
      <div className="atlas-body">
        <div
          className="planet-stage"
          ref={stage}
          role="group"
          aria-label={t(
            'Drag to rotate. Select a marker or a country.',
            'Arrastra para girar. Elige un punto o un país.',
          )}
          onPointerDown={(e) => {
            if (!e.isPrimary) return
            e.currentTarget.setPointerCapture(e.pointerId)
            start.current = {
              x: e.clientX,
              y: e.clientY,
              lon: atlas.longitude,
              lat: atlas.latitude,
            }
          }}
          onPointerMove={(e) => {
            const from = start.current
            if (!from || !e.isPrimary) return
            const speed =
              4 / Math.min(atlas.bounds.width, atlas.bounds.height) / atlas.zoom
            atlas.longitude = from.lon + (e.clientX - from.x) * speed
            atlas.latitude = Math.max(
              -1.4,
              Math.min(1.4, from.lat + (e.clientY - from.y) * speed),
            )
            refreshAtlas()
          }}
          onPointerCancel={() => {
            start.current = null
          }}
          onPointerUp={(e) => {
            const from = start.current
            if (!from || !e.isPrimary) return
            start.current = null
            if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 7) return
            let nearest = -1,
              distance = 26
            atlas.markers.forEach((m, i) => {
              const d = Math.hypot(m.x - e.clientX, m.y - e.clientY)
              if (m.visible && d < distance) {
                distance = d
                nearest = i
              }
            })
            if (nearest >= 0) select(nearest)
          }}
        >
          {place && (
            <div className="atlas-label">
              {place.name} ·{' '}
              {place === headquarters
                ? t('Headquarters', 'Sede')
                : place.ids.length +
                  ' ' +
                  (place.ids.length === 1
                    ? t('project', 'proyecto')
                    : t('projects', 'proyectos'))}
            </div>
          )}
          <p className="atlas-hint">
            {t(
              'Drag to rotate · Tap a light',
              'Arrastra para girar · Toca una luz',
            )}
          </p>
          <p className="atlas-fallback">
            {t(
              'Choose a country below while the globe loads.',
              'Elige un país mientras se carga el planeta.',
            )}
          </p>
        </div>
        <div className="atlas-info site-panel">
          <div className="choice">
            <button
              aria-label={t('Zoom out', 'Alejar')}
              onClick={() => zoom(-0.25)}
            >
              −
            </button>
            <button onClick={() => select(-1)}>
              {t('Reset', 'Restablecer')}
            </button>
            <button
              aria-label={t('Zoom in', 'Acercar')}
              onClick={() => zoom(0.25)}
            >
              +
            </button>
          </div>
          <select
            className="country-select"
            value={index}
            onChange={(e) => select(Number(e.currentTarget.value))}
            aria-label={t('Select a country', 'Selecciona un país')}
          >
            <option value={-1}>
              {t('Select a country', 'Selecciona un país')}
            </option>
            {locations.map((p, i) => (
              <option key={p.name} value={i}>
                {p.name}
              </option>
            ))}
          </select>
          <div className="countries">
            {locations.map((p, i) => (
              <button
                key={p.name}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                {p.name}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="country-note">
            {place ? (
              <>
                <h3>{place.name}</h3>
                <p>
                  {place.note ??
                    t(
                      'GobData was implemented here to make public records easier to find and use.',
                      'GobData se implementó aquí para facilitar la consulta de información pública.',
                    )}
                </p>
                {place.ids.map((id) => {
                  const i = ventures.findIndex((v) => v.id === id)
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        dialog.current?.close()
                        openProject(i)
                      }}
                    >
                      {ventures[i].name} ↗
                    </button>
                  )
                })}
              </>
            ) : (
              <p>
                {t(
                  'Choose a country to explore projects and results.',
                  'Elige un país para ver sus proyectos y resultados.',
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
