import { lazy, useEffect, Suspense, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../preferences'
const Deck = lazy(() => import('./Deck'))
const Assistant = lazy(() => import('./Assistant'))
export default function Tools() {
  const modal = useRef<HTMLDialogElement>(null)
  const [mode, setMode] = useState<'assistant' | 'deck' | null>(null)
  const ownsFullscreen = useRef(false)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const sync = () => {
      setFull(!!document.fullscreenElement)
      if (!document.fullscreenElement) ownsFullscreen.current = false
    }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  const toggle = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
        return
      }
      await document.documentElement.requestFullscreen()
      if (modal.current?.open) ownsFullscreen.current = true
      else if (document.fullscreenElement) await document.exitFullscreen()
    } catch {
      // The presentation still fills the viewport.
    }
  }
  const open = (tool: 'assistant' | 'deck') => {
    const el = modal.current
    if (!el) return
    setMode(tool)
    el.className = 'tools-modal ' + tool
    setFull(!!document.fullscreenElement)
    if (tool === 'deck' && !document.fullscreenElement && document.fullscreenEnabled) void toggle()
    el.showModal()
  }
  const close = () => modal.current?.close()
  return (
    <>
      <div className="tool-links">
        <button onClick={() => open('assistant')} aria-haspopup="dialog">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6zM7 9h11M7 13h6" />
          </svg>
          {t('Ask NovaGen', 'Pregunta a NovaGen')}
        </button>
        <button onClick={() => open('deck')} aria-haspopup="dialog">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M2 4h20M4 4v13h16V4M12 17v5M7 22l5-5 5 5" />
            <path d="M10 8v5l4-2.5z" />
          </svg>
          {t('Presentation', 'Presentación')}
        </button>
      </div>
      {createPortal(
        <dialog
          className={'tools-modal ' + (mode ?? '')}
          ref={modal}
          aria-labelledby="tools-title"
          onClose={() => {
            if (ownsFullscreen.current && document.fullscreenElement)
              void document.exitFullscreen()
            ownsFullscreen.current = false
            setMode(null)
          }}
          onClick={(e) => {
            if (e.target === modal.current) close()
          }}
        >
          <div className="tools-body">
            <div className="tools-title">
              <h2 id="tools-title">
                {mode === 'deck'
                  ? 'NovaGen Forward'
                  : t('NovaGen Assistant', 'Asistente NovaGen')}
              </h2>
              {mode === 'deck' && document.fullscreenEnabled && (
                <button onClick={toggle} aria-pressed={full} aria-label={t('Fullscreen', 'Pantalla completa')}>⛶</button>
              )}
              <button onClick={close} aria-label={t('Close', 'Cerrar')}>
                ×
              </button>
            </div>
            <Suspense
              fallback={<p role="status">{t('Loading…', 'Cargando…')}</p>}
            >
              {mode === 'deck' ? (
                <Deck />
              ) : mode === 'assistant' ? (
                <Assistant close={close} />
              ) : null}
            </Suspense>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  )
}
