import { useEffect, useRef, useState } from 'react'
import { t, es, quality } from '../preferences'
import { places } from '../data/atlas'
import { company } from '../data/portfolio'

function Counter({ value }: { value: number }) {
  const el = useRef<HTMLElement>(null)
  useEffect(() => {
    const node = el.current
    if (!node || !('IntersectionObserver' in window)) return
    let frame = 0
    const fmt = new Intl.NumberFormat(es ? 'es-SV' : 'en-US')
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return
      observer.disconnect()
      if (
        quality === 'eco' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return
      const start = performance.now()
      function tick(now: number) {
        const f = Math.min(1, (now - start) / 1250)
        if (node)
          node.textContent = fmt.format(Math.round(value * (1 - (1 - f) ** 3)))
        if (f < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])
  return (
    <strong ref={el}>{value.toLocaleString(es ? 'es-SV' : 'en-US')}</strong>
  )
}
const methods = [
  [
    t('Technology', 'Tecnología'),
    t('Public data', 'Datos públicos'),
    t(
      'GobData brings public information into one searchable web application. Clarifii connects business registries with judicial records and risk signals.',
      'GobData permite consultar información pública en una sola aplicación. Clarifii conecta registros empresariales, expedientes judiciales y señales de riesgo.',
    ),
  ],
  [
    t('Applied AI', 'IA aplicada'),
    t('Everyday tools', 'Herramientas cotidianas'),
    t(
      'ScammyAI checks messages for signs of fraud. Forward AI helps neighbors turn a local concern into a petition.',
      'ScammyAI revisa mensajes en busca de indicios de fraude. Forward AI ayuda a los vecinos a convertir inquietudes en peticiones.',
    ),
  ],
  [
    t('Our team', 'Equipo'),
    t('Our New York studio', 'Estudio de Nueva York'),
    t(
      'Our in-house team brings software, data and applied AI together. We work with local experts to prototype services and test them in the communities they serve.',
      'Nuestro equipo combina software, datos e IA aplicada. Trabajamos con especialistas locales para crear prototipos y probarlos junto a las comunidades a las que sirven.',
    ),
  ],
  [
    t('Partners', 'Alianzas'),
    t('Working together', 'Trabajo conjunto'),
    t(
      'The Observatorio connects audit institutions, civil society and citizens. ScammyAI is exploring early partnerships with financial institutions.',
      'El Observatorio conecta a entidades fiscalizadoras, sociedad civil y ciudadanía. ScammyAI explora alianzas iniciales con instituciones financieras.',
    ),
  ],
]
export function Studio() {
  const gobCountries = places.filter((p) => p.ids.includes('gobdata'))
  return (
    <div className="wrap studio">
      <section className="glass reveal" id="impact">
        <p className="eye">{t('Our impact', 'Impacto')} / GobData</p>
        <h2 className="big">
          {t(
            'From El Salvador to four more countries.',
            'De El Salvador a cuatro países más.',
          )}
        </h2>
        <div className="impact-metrics">
          <div>
            <Counter value={500000} />
            <span>
              {t('visits in the first week', 'visitas en la primera semana')}
            </span>
          </div>
          <div>
            <Counter value={gobCountries.length} />
            <span>
              {t(
                'countries with implementations',
                'países con implementaciones',
              )}
            </span>
          </div>
        </div>
        <p className="lead">{gobCountries.map((p) => p.name).join(' · ')}</p>
      </section>
      <section className="glass reveal" id="studio">
        <p className="eye">NovaGen Forward / {t('Studio', 'Estudio')}</p>
        <h2 className="big">
          {t(
            'The people and technology behind the work.',
            'Las personas y la tecnología detrás de cada proyecto.',
          )}
        </h2>
        <div className="methods">
          {methods.map(([label, title, body], i) => (
            <article
              id={['technology', 'ai', 'team', 'partners'][i]}
              key={label}
            >
              <small>{label}</small>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export function Contact() {
  const pending = useRef(false)
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState('')
  return (
    <form
      id="contact-form"
      className="contact-form"
      aria-busy={sending}
      onInput={() => setFeedback('')}
      onSubmit={async (e) => {
        e.preventDefault()
        if (pending.current) return
        const form = e.currentTarget
        const data = new FormData(form)
        const name = String(data.get('name')).trim()
        const email = String(data.get('email')).trim()
        const message = String(data.get('message')).trim()
        if (!name || !message) {
          setFeedback(
            t(
              'Please enter your name and a message.',
              'Escribe tu nombre y un mensaje.',
            ),
          )
          return
        }
        pending.current = true
        setSending(true)
        setFeedback('')
        try {
          const response = await fetch(
            'https://formsubmit.co/ajax/' + company.email,
            {
              method: 'POST',
              headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                name,
                email,
                message,
                _subject: 'NovaGen Forward | Contact',
              }),
              signal: AbortSignal.timeout(20000),
            },
          )
          const result = await response.json()
          if (/activat|confirm your email/i.test(result.message ?? '')) {
            setFeedback(
              t(
                'The recipient must activate this form. Your message is still here.',
                'NovaGen debe activar el formulario. Tu mensaje sigue aquí.',
              ),
            )
            return
          }
          if (
            !response.ok ||
            (result.success !== true && result.success !== 'true')
          ) {
            throw new Error('Submission rejected')
          }
          form.reset()
          setFeedback(
            t(
              'Message submitted. Thank you!',
              '¡Gracias! Tu mensaje se envió.',
            ),
          )
        } catch {
          setFeedback(
            t(
              'We could not confirm submission. Your message is still here. You can also write to ',
              'No pudimos confirmar el envío. Conservamos tu mensaje en el formulario. También puedes escribir a ',
            ) + company.email,
          )
        } finally {
          pending.current = false
          setSending(false)
        }
      }}
    >
      <label>
        {t('Name', 'Nombre')}
        <input
          readOnly={sending}
          name="name"
          required
          maxLength={70}
          autoComplete="name"
        />
      </label>
      <label>
        {t('Email', 'Correo')}
        <input
          readOnly={sending}
          type="email"
          name="email"
          required
          maxLength={120}
          autoComplete="email"
        />
      </label>
      <label>
        {t('What would you like to build?', '¿Qué te gustaría crear?')}
        <textarea
          readOnly={sending}
          name="message"
          required
          maxLength={800}
          rows={4}
        />
      </label>
      <div className="choice">
        <button type="submit" disabled={sending}>
          {sending ? t('Sending…', 'Enviando…') : t('Send', 'Enviar')}
        </button>
      </div>
      <span role="status">{feedback}</span>
    </form>
  )
}
