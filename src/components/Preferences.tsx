import { useEffect, useRef, useState } from 'react'
import { es, t, quality, setQuality, qualities, remember } from '../preferences'

function ambience() {
  const ctx = new AudioContext()
  const gain = ctx.createGain()
  gain.gain.value = 0
  gain.connect(ctx.destination)
  const data = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
  const samples = data.getChannelData(0)
  let wind = 0
  for (let i = 0; i < samples.length; i++) {
    wind = 0.985 * wind + 0.015 * (Math.random() * 2 - 1)
    samples[i] = wind * Math.min(1, i / 2000, (samples.length - i) / 2000)
  }
  const source = ctx.createBufferSource()
  source.buffer = data
  source.loop = true
  source.connect(gain)
  source.start()
  for (const hz of [110, 164.81, 220.24]) {
    const osc = ctx.createOscillator(),
      volume = ctx.createGain()
    volume.gain.value = 0.038
    osc.frequency.value = hz
    osc.connect(volume).connect(gain)
    osc.start()
  }
  gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 1.4)
  return ctx
}

export default function Preferences() {
  const dialog = useRef<HTMLDialogElement>(null)
  const audio = useRef<AudioContext | null>(null)
  const [sound, setSound] = useState(false)
  const [error, setError] = useState(false)
  const [mode, setMode] = useState(quality)
  useEffect(() => {
    const visibility = () => {
      if (document.hidden) void audio.current?.suspend()
      else void audio.current?.resume()
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      void audio.current?.close()
    }
  }, [])
  async function toggle() {
    if (audio.current) {
      void audio.current.close()
      audio.current = null
      setSound(false)
      return
    }
    try {
      const context = ambience()
      audio.current = context
      await context.resume()
      if (audio.current !== context) return
      setSound(true)
      setError(false)
    } catch {
      void audio.current?.close()
      audio.current = null
      setError(true)
    }
  }
  const title = t('Preferences', 'Preferencias')
  return (
    <>
      <button
        type="button"
        className="settings-launch"
        title={title}
        aria-label={title}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M3 7h4m5 0h9M3 17h10m5 0h3" />
          <circle cx="9.5" cy="7" r="2.5" />
          <circle cx="15.5" cy="17" r="2.5" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        className="prefs"
        aria-labelledby="pref-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div className="site-panel">
          <div className="toolbar">
            <h2 id="pref-title">{title}</h2>
            <button
              aria-label={t('Close', 'Cerrar')}
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <p>{t('Language', 'Idioma')}</p>
          <div className="choice">
            {['EN', 'ES'].map((lang) => (
              <button
                key={lang}
                aria-pressed={lang === (es ? 'ES' : 'EN')}
                onClick={() => {
                  const code = lang.toLowerCase()
                  remember('language', code)
                  const url = new URL(location.href)
                  url.searchParams.set('lang', code)
                  if (code !== document.documentElement.lang)
                    location.replace(url)
                }}
              >
                {lang}
              </button>
            ))}
          </div>
          <p>{t('Graphics quality', 'Calidad gráfica')}</p>
          <div className="choice">
            {qualities.map((q, i) => (
              <button
                key={q}
                aria-pressed={mode === q}
                onClick={() => {
                  setMode(q)
                  setQuality(q)
                }}
              >
                {
                  [
                    'Auto',
                    t('High', 'Alta'),
                    '4K',
                    t('Battery saver', 'Ahorro'),
                  ][i]
                }
              </button>
            ))}
          </div>
          <small>
            {t(
              '4K renders up to 3840 × 2160. Battery saver limits motion and detail.',
              '4K renderiza hasta 3840 × 2160. Ahorro limita el movimiento y el detalle.',
            )}
          </small>
          <div className="toolbar">
            <span>{t('Ambient sound', 'Sonido ambiental')}</span>
            <button aria-pressed={sound} onClick={toggle}>
              {sound ? t('On', 'Activo') : t('Off', 'Apagado')}
            </button>
          </div>
          {error && (
            <p role="status">{t('Audio unavailable', 'Audio no disponible')}</p>
          )}
        </div>
      </dialog>
    </>
  )
}
