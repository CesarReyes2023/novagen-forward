import { useEffect, useRef, useState } from 'react'
import { t, es, quality } from '../preferences'
import { places } from '../data/atlas'
import { company, ventures, stageLabel } from '../data/portfolio'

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
const cases = ventures.filter((v) =>
  ['gobdata', 'taxconnect-ghana', 'clarifii'].includes(v.id),
)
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
export function Studio({
  openProject,
}: {
  openProject: (index: number) => void
}) {
  const [current, choose] = useState(0)
  const v = cases[current]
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
      <section className="glass reveal" id="cases">
        <p className="eye">{t('Case studies', 'Casos de estudio')}</p>
        <div className="choice">
          {cases.map((project, i) => (
            <button
              key={project.id}
              aria-pressed={current === i}
              onClick={() => choose(i)}
            >
              {project.name}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="case-grid">
          <div>
            <h3>{t('Challenge', 'Reto')}</h3>
            <p>{v.challenge}</p>
          </div>
          <div>
            <h3>{t('Solution', 'Solución')}</h3>
            <p>{v.description}</p>
          </div>
          <div>
            <h3>{t('Evidence', 'Resultados y avances')}</h3>
            <p>
              {v.id === 'gobdata'
                ? t(
                    '500,000 visits in the first week and deployment in five countries.',
                    '500 000 visitas la primera semana y presencia en cinco países.',
                  )
                : v.id === 'taxconnect-ghana'
                  ? t(
                      'World Bank tech-challenge finalist. The demo shows business classification and registration.',
                      'Finalista del desafío tecnológico del Banco Mundial. La demo muestra la clasificación y el registro de negocios.',
                    )
                  : t(
                      'The demo shows registry records and their sources together in a company profile.',
                      'La demo presenta datos registrales y sus fuentes en un perfil empresarial.',
                    )}
            </p>
            <small>{stageLabel(v.status)}</small>
          </div>
        </div>
        <button
          className="action-link"
          onClick={() => openProject(ventures.indexOf(v))}
        >
          {t('View project', 'Ver proyecto')} ↗
        </button>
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
  const [feedback, setFeedback] = useState('')
  return (
    <form
      className="contact-form"
      onInput={() => setFeedback('')}
      onSubmit={async (e) => {
        e.preventDefault()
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
        const body = name + ' <' + email + '>\n\n' + message
        if (
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') ===
          'copy'
        ) {
          try {
            await navigator.clipboard.writeText(body)
            setFeedback(t('Message copied.', 'Mensaje copiado.'))
          } catch {
            form.querySelector('textarea')?.select()
            setFeedback(
              t(
                'Copy the selected message manually.',
                'Copia el mensaje seleccionado manualmente.',
              ),
            )
          }
          return
        }
        setFeedback(
          t(
            'Send the draft in your email app. If it did not open, copy the message below.',
            'Envía el borrador en tu aplicación de correo. Si no se abrió, copia el mensaje.',
          ),
        )
        location.href =
          'mailto:' +
          company.email +
          '?subject=' +
          encodeURIComponent('NovaGen Forward — ' + name) +
          '&body=' +
          encodeURIComponent(body)
      }}
    >
      <label>
        {t('Name', 'Nombre')}
        <input name="name" required maxLength={70} autoComplete="name" />
      </label>
      <label>
        {t('Email', 'Correo')}
        <input
          type="email"
          name="email"
          required
          maxLength={120}
          autoComplete="email"
        />
      </label>
      <label>
        {t('What would you like to build?', '¿Qué te gustaría crear?')}
        <textarea name="message" required maxLength={800} rows={4} />
      </label>
      <small>
        {t(
          'Opens a draft in your email app. You review and send it.',
          'Se abrirá un borrador en tu aplicación de correo para que lo revises y envíes.',
        )}
      </small>
      <div className="choice">
        <button type="submit" value="draft">
          {t('Open email draft', 'Abrir borrador')} ↗
        </button>
        <button type="submit" value="copy">
          {t('Copy message', 'Copiar mensaje')}
        </button>
      </div>
      <span role="status">{feedback}</span>
    </form>
  )
}
