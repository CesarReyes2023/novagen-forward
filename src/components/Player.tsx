import { useRef, useState } from 'react'
import { t } from '../preferences'
import type { Venture } from '../data/portfolio'

const clock = (seconds: number) =>
  Math.floor(seconds / 60) +
  ':' +
  String(Math.floor(seconds % 60)).padStart(2, '0')

export default function Player({ venture }: { venture: Venture }) {
  const video = useRef<HTMLVideoElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState(false)
  const toggle = async () => {
    setError(false)
    const v = video.current
    if (!v) return
    if (!v.paused) {
      v.pause()
      return
    }
    try {
      await v.play()
    } catch {
      setError(true)
    }
  }
  const expand = async () => {
    const v = video.current as HTMLVideoElement & {
      webkitEnterFullscreen?: () => void
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    try {
      if (box.current?.requestFullscreen) await box.current.requestFullscreen()
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen()
      else v.controls = true
    } catch {
      v.controls = true
    }
  }
  return (
    <div className="movie" ref={box}>
      <video
        ref={video}
        playsInline
        preload="metadata"
        src={venture.demoVideo}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
        onDurationChange={(e) =>
          setDuration(
            Number.isFinite(e.currentTarget.duration)
              ? e.currentTarget.duration
              : 0,
          )
        }
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onError={() => setError(true)}
        aria-label={venture.name + ' ' + t('demonstration', 'demostración')}
      />
      <div className="movie-controls">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t('Pause', 'Pausar') : t('Play', 'Reproducir')}
        >
          {playing ? 'Ⅱ' : '▶'}
        </button>
        <input
          type="range"
          aria-label={t('Position', 'Posición')}
          min={0}
          max={duration}
          value={position}
          step=".1"
          onChange={(e) => {
            if (video.current)
              video.current.currentTime = e.currentTarget.valueAsNumber
          }}
        />
        <output aria-live="off">
          {clock(position)} / {clock(duration)}
        </output>
        <button
          type="button"
          onClick={() => {
            if (video.current) video.current.muted = !muted
          }}
          aria-pressed={muted}
        >
          {muted ? t('Unmute', 'Activar') : t('Mute', 'Silenciar')}
        </button>
        <select
          aria-label={t('Speed', 'Velocidad')}
          onChange={(e) => {
            if (video.current)
              video.current.playbackRate = Number(e.currentTarget.value)
          }}
          defaultValue="1"
        >
          {[0.75, 1, 1.25, 1.5, 2].map((speed) => (
            <option key={speed} value={speed}>
              {speed}×
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={expand}
          aria-label={t('Toggle fullscreen', 'Alternar pantalla completa')}
        >
          ⛶
        </button>
      </div>
      {error && (
        <p role="status">
          {t(
            'Cannot play here. Use the download link.',
            'No se pudo reproducir. Usa el enlace de descarga.',
          )}
        </p>
      )}
    </div>
  )
}
