import { useState, useRef, useEffect } from 'react'
import { t } from '../preferences'
import { headquarters, places } from '../data/atlas'
import { ventures, company, stageLabel } from '../data/portfolio'
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const suggestions = [
  t('What does NovaGen do?', '¿Qué hace NovaGen?'),
  t('Projects in El Salvador', 'Proyectos en El Salvador'),
  t('How does Clarifii work?', '¿Cómo funciona Clarifii?'),
  t('Solutions for governments', 'Soluciones para gobiernos'),
  t('How can we collaborate?', '¿Cómo podemos colaborar?'),
]
function answer(query: string) {
  const q = normalize(query)
  const country = /\b(usa|nyc|new york|nueva york|estados unidos|united states)\b/.test(q) ? headquarters : places.find(
    (p) =>
      q.includes(normalize(p.name)) ||
      (q.includes('salvador') && p.name === 'El Salvador'),
  )
  const project = ventures.find(
    (v) =>
      q.replace(/ /g, '').includes(normalize(v.name).replace(/ /g, '')) ||
      q.includes(v.id.split('-')[0]),
  )
  const aliases = [
    'civic|civic[oa]|vecin|peticion|neighborhood',
    'audit|fiscaliz|observatori|accountability',
    'datos publicos|public data|500|visita',
    'diligence|contrapart|business registr',
    'phishing|estafa|fraud|scam',
    'impuesto|tax|fiscal|tribut',
  ]
  const match =
    project ?? ventures.find((_, i) => new RegExp(aliases[i]).test(q))
  const ids = project ? [project.id] : country?.ids.slice() ?? (match ? [match.id] : [])
  let text:string
  let href = '',
    label = ''
  if (country && !project) {
    text =
      country.name +
      ' · ' +
      (country.note ??
        t(
          'GobData makes public information easier to find in this country.',
          'GobData facilita el acceso a información pública en este país.',
        ))
  } else if (match) {
    text = match.description + ' · ' + stageLabel(match.status)
  } else if (
    /contact|email|correo|colabor|partner|alian|reunion|collabor|meeting|work with|contrata/.test(
      q,
    )
  ) {
    text =
      t(
        'Tell our studio who you serve and what you want to change. You can reach us at ',
        'Cuéntanos a quién sirves y qué te gustaría cambiar. Escríbenos a ',
      ) + company.email
    href = '#contact-form'
    label = t('Contact', 'Contacto')
  } else if (/gobiern|govern|instituc|public|municip/.test(q)) {
    ids.push('observatorio-ciudadano', 'gobdata', 'taxconnect-ghana')
    text = t(
      'We work on public oversight, access to data and easier tax registration.',
      'Trabajamos en fiscalización, acceso a datos y simplificación del registro fiscal.',
    )
  } else if (/paises|countries|where|donde|ubicacion|sede|reach/.test(q)) {
    text =
      t(
        'Based in New York City. Project locations include ',
        'Desde Nueva York, con proyectos en ',
      ) +
      places.map((p) => p.name).join(', ') +
      '.'
    href = '#presence'
    label = t('Our reach', 'Nuestro alcance')
  } else if (
    /proyect|project|portfolio|portafolio|solutions|soluciones|productos/.test(
      q,
    )
  ) {
    ids.push(...ventures.map((v) => v.id))
    text = t(
      'Select a project to see its challenge, solution and audience.',
      'Elige un proyecto para conocer el reto, la solución y su público.',
    )
  } else if (
    /novagen|studio|equipo|tecnolog|team|technology|hola|hello/.test(q)
  ) {
    text = t(
      'NovaGen Forward is a New York innovation lab. We design software, public data tools and applied AI with communities, businesses and governments.',
      'NovaGen Forward es un laboratorio de innovación de Nueva York. Diseñamos software, herramientas de datos públicos e IA aplicada junto a comunidades, empresas y gobiernos.',
    )
    href = '#studio'
    label = t('Meet the studio', 'Conoce el estudio')
  } else
    text = t(
      'I could not match that to the portfolio. Try a project, country or contact question.',
      'No encontré una respuesta en el portafolio. Prueba con un proyecto, un país o una pregunta de contacto.',
    )
  return {
    text,
    href,
    label,
    projects: ventures.filter((v) => ids.includes(v.id)),
  }
}
export default function Assistant({ close }: { close: () => void }) {
  const [messages, setMessages] = useState<
    { query: string; result: ReturnType<typeof answer> }[]
  >([])
  const log = useRef<HTMLDivElement>(null)
  const ask = (query: string) => {
    if (query.trim())
      setMessages((m) => [
        ...m.slice(-9),
        { query: query.trim(), result: answer(query) },
      ])
  }
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages])
  return (
    <div className="guide">
      <p>
        {t(
          'Local portfolio guide. Questions stay in this browser.',
          'Guía local del portafolio. Tus preguntas se quedan en este navegador.',
        )}
      </p>
      <div ref={log} className="guide-log" role="log">
        {messages.map(({ query, result }, i) => (
          <div key={i}>
            <p className="question">{query}</p>
            <p>{result.text}</p>
            {result.projects.map((v) => (
              <a key={v.id} href={'#project/' + v.id} onClick={close}>
                {v.name} ↗
              </a>
            ))}
            {result.href && (
              <a href={result.href} onClick={close}>
                {result.label} →
              </a>
            )}
          </div>
        ))}
      </div>
      <div className="prompts">
        {suggestions.map((s) => (
          <button key={s} onClick={() => ask(s)}>
            {s}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          ask(String(new FormData(e.currentTarget).get('query')))
          e.currentTarget.reset()
        }}
      >
        <input
          required
          name="query"
          maxLength={240}
          autoComplete="off"
          placeholder={t('Ask about NovaGen…', 'Pregunta sobre NovaGen…')}
          aria-label={t('Question', 'Pregunta')}
        />
        <button type="submit" aria-label={t('Ask', 'Preguntar')}>
          ↑
        </button>
      </form>
    </div>
  )
}
