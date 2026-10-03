import { useEffect, useRef } from 'react'
import videoUrl from '../assets/video/estatua.mp4'
import mobileVideoUrl from '../assets/video/estatua-mobile.mp4'
import posterUrl from '../assets/video/estatua-poster.webp'
import '../styles/scroll-video.css'

export default function ScrollVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    const stage = video?.closest<HTMLElement>('.neural-experience')
    if (!video || !stage) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      start = 0,
      distance = 1,
      visible = true,
      disposed = false
    const blocked = () =>
      document.hidden ||
      !visible ||
      document.documentElement.hasAttribute('data-menu-open')
    const seek = () => {
      frame = 0
      if (
        disposed ||
        blocked() ||
        video.readyState < 1 ||
        video.seeking ||
        !Number.isFinite(video.duration)
      )
        return
      const progress = reduced.matches
        ? 0
        : Math.max(0, Math.min(1, (window.scrollY - start) / distance))
      // One pending seek at most; seeked picks up the latest scroll position.
      const target = progress * Math.max(0, video.duration - 1 / 24)
      if (Math.abs(video.currentTime - target) > 1 / 48)
        video.currentTime = target
    }
    const schedule = () => {
      if (!disposed && !frame && !blocked()) frame = requestAnimationFrame(seek)
    }
    const measure = () => {
      start = stage.getBoundingClientRect().top + window.scrollY
      distance = Math.max(1, stage.offsetHeight - video.clientHeight)
      schedule()
    }
    const ready = () => {
      video.dataset.ready = 'true'
      schedule()
    }
    const pause = () => video.pause()
    const sync = () => {
      cancelAnimationFrame(frame)
      frame = 0
      schedule()
    }
    const layout = new ResizeObserver(measure)
    layout.observe(stage)
    layout.observe(video)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    visibility.observe(video)
    const menu = new MutationObserver(sync)
    menu.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-menu-open'],
    })
    video.addEventListener('loadedmetadata', measure)
    video.addEventListener('loadeddata', ready)
    video.addEventListener('seeked', schedule)
    video.addEventListener('play', pause)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure, { passive: true })
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    const source = matchMedia('(max-width: 900px), (pointer: coarse)').matches
      ? mobileVideoUrl
      : videoUrl
    if (video.getAttribute('src') !== source) video.src = source
    if (video.readyState >= 2) ready()
    measure()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      layout.disconnect()
      visibility.disconnect()
      menu.disconnect()
      video.pause()
      video.removeEventListener('loadedmetadata', measure)
      video.removeEventListener('loadeddata', ready)
      video.removeEventListener('seeked', schedule)
      video.removeEventListener('play', pause)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
    }
  }, [])
  return (
    <video
      ref={ref}
      className="scroll-video"
      poster={posterUrl}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden="true"
      tabIndex={-1}
    />
  )
}
