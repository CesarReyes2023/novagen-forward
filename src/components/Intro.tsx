import { useEffect, useState } from 'react'
import { quality, t } from '../preferences'
import logo from '../assets/logos/novagen.svg'
function showIntro() {
  if (
    location.hash ||
    quality === 'eco' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return false
  try {
    return !sessionStorage.getItem('nova-intro')
  } catch {
    return false
  }
}
export default function Intro() {
  const [show, setShow] = useState(showIntro)
  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem('nova-intro', '1')
    } catch {
      /* optional */
    }
    const stop = () => setShow(false)
    const timer = setTimeout(stop, 1850)
    window.addEventListener('keydown', stop)
    window.addEventListener('scroll', stop)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', stop)
      window.removeEventListener('scroll', stop)
    }
  }, [show])
  if (!show) return null
  return (
    <button
      className="opening"
      onClick={() => setShow(false)}
      aria-label={t('Skip introduction', 'Omitir introducción')}
    >
      <span className="spark-ring">
        {Array.from({ length: 32 }, (_, i) => (
          <i
            key={i}
            style={{
              transform:
                'rotate(' +
                i * 137.5 +
                'deg) translateX(' +
                (62 + ((i * 41) % 120)) +
                'px)',
            }}
          />
        ))}
      </span>
      <img src={logo} alt="" width="102" height="102" />
      <span>
        NovaGen <b>Forward</b>
      </span>
    </button>
  )
}
