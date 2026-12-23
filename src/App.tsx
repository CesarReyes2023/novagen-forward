import Directory from './components/Directory'
import Intro from './components/Intro'
import Tools from './components/Tools'
import { Effects, AreaIcon } from './components/Effects'
import { Studio, Contact } from './components/Studio'
import Atlas from './components/Atlas'
import { t } from './preferences'
import ForwardAIProject from './components/ForwardAIProject'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'
import { useRef, useState, type CSSProperties } from 'react'
import { audiences, categories, company, ventures } from './data/portfolio'
import { useReveal } from './hooks/useReveal'
import FeaturedProjects from './components/FeaturedProjects'
import { useSectionNavigation } from './hooks/useSectionNavigation'

import MountainScene from './components/MountainScene'
const colorStyle = (color: string) => ({ '--c': color }) as CSSProperties

const featured = ['taxconnect-ghana', 'clarifii'].flatMap((id) =>
  ventures.filter((venture) => venture.id === id),
)

export default function App() {
  const [motionSlot, setMotionSlot] = useState<HTMLDivElement | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  const [showAtlas, setShowAtlas] = useState(false)
  const [hovered, setHovered] = useState(-1)
  useReveal(mainRef)
  const activeSection = useSectionNavigation()
  const openProject = (index: number) => {
    location.hash = 'project/' + ventures[index].id
  }

  return (
    <>
      <a className="skip-link" href="#top">
        {t('Skip to content', 'Saltar al contenido')}
      </a>
      <Intro />
      <Effects />
      <Atlas
        shown={showAtlas}
        onDismiss={() => setShowAtlas(false)}
        openProject={openProject}
      />
      <MountainScene motionSlot={motionSlot} active={hovered} />
      <div className="shade" aria-hidden="true" />
      <SiteHeader motionRef={setMotionSlot} activeSection={activeSection} />
      <main id="top" ref={mainRef} tabIndex={-1}>
        <div className="wrap hero">
          <p className="eye hero-eyebrow">
            {t(
              'Technology · Data · Applied AI',
              'Tecnología · Datos · IA aplicada',
            )}
          </p>
          <h1>
            {t('Built for the', 'Creamos para la')}{' '}
            <span>{t('Global Majority.', 'mayoría global.')}</span>
          </h1>
          <div className="hero-manifesto">
            <h2>
              {t(
                'Tech for the many, not the few.',
                'Tecnología para todos, no solo para unos pocos.',
              )}
            </h2>
            <p>
              {t(
                'We’re an innovation lab building tech that works for everyone. We believe AI should bring more people into the conversation, not leave them behind.',
                'Somos un laboratorio de innovación que desarrolla tecnología para todos. Creemos que la IA debe abrir la conversación a más personas, sin dejar a nadie atrás.',
              )}
            </p>
            <p>
              {t(
                'That’s why we co-design with the people closest to the challenges: communities, neighborhoods, and governments. We turn local knowledge into real solutions, putting people at the center of the tech that shapes their lives.',
                'Por eso diseñamos junto a quienes conocen los retos de primera mano. Comunidades, barrios y gobiernos convierten su experiencia local en soluciones que ponen a las personas en el centro.',
              )}
            </p>
            <p>
              <strong>
                {t(
                  'Less tech from the top down. More innovation built together.',
                  'Menos decisiones desde arriba. Más innovación en conjunto.',
                )}
              </strong>
            </p>
          </div>
          <div className="hero-actions">
            <a className="action-link action-primary" href="#portfolio">
              {t('Explore our solutions', 'Explora nuestras soluciones')}{' '}
              <span aria-hidden="true">&#8599;</span>
            </a>
            <a className="action-link" href="#summit">
              {t('Build with us', 'Crea con nosotros')}{' '}
              <span aria-hidden="true">&#8594;</span>
            </a>
          </div>
          <Tools />
          <div className="areas">
            {categories.map((category) => (
              <span key={category.id} style={colorStyle(category.color)}>
                <i className="dot" aria-hidden="true" />
                {category.title.split(' &')[0]}
              </span>
            ))}
          </div>
          <div className="cue">
            <i aria-hidden="true" />
            {t('Discover how we build', 'Descubre cómo trabajamos')}
          </div>
        </div>
        <section id="model">
          <div className="wrap">
            <div className="glass half reveal">
              <p className="eye">
                <span className="section-number">01 /</span>{' '}
                {t('How we work', 'Cómo trabajamos')}
              </p>
              <h2 className="big">
                {t('From complex challenges to', 'De retos complejos a')}{' '}
                <em>
                  {t(
                    'tools people can use.',
                    'herramientas útiles para la gente.',
                  )}
                </em>
              </h2>
              <p className="lead">
                {t(
                  'We bring together technology, creativity and local insight to co-design solutions with the people closest to the problem. Our in-house studio builds products for businesses, institutions and the communities they serve.',
                  'Combinamos tecnología, creatividad y conocimiento local para diseñar soluciones junto a quienes viven el problema. Nuestro estudio desarrolla productos para empresas, instituciones y las comunidades a las que sirven.',
                )}
              </p>
              <ol className="model">
                <li>
                  <div>
                    <strong>
                      {t('Understand the challenge', 'Entender el desafío')}
                    </strong>
                    <p>
                      {t(
                        'Start with the people, processes and data behind it.',
                        'Empezamos por las personas, los procesos y los datos.',
                      )}
                    </p>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>
                      {t(
                        'Co-build a proof of concept',
                        'Crear juntos una prueba de concepto',
                      )}
                    </strong>
                    <p>
                      {t(
                        'Bring domain experts and partners together around a practical solution.',
                        'Reunimos a especialistas y aliados para plantear una solución práctica.',
                      )}
                    </p>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>
                      {t('Develop the product', 'Desarrollar el producto')}
                    </strong>
                    <p>
                      {t(
                        'Combine data, software and applied AI in our in-house studio.',
                        'Integramos datos, software e IA aplicada en nuestro estudio.',
                      )}
                    </p>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>
                      {t(
                        'Learn through local pilots',
                        'Aprender de los pilotos locales',
                      )}
                    </strong>
                    <p>
                      {t(
                        'Use experience in one community to inform what can work in another.',
                        'Usamos lo aprendido en una comunidad para explorar qué puede funcionar en otra.',
                      )}
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>
        <section id="focus">
          <div className="wrap">
            <div className="glass reveal">
              <p className="eye">
                <span className="section-number">02 /</span>{' '}
                {t('Focus areas', 'Áreas de trabajo')}
              </p>
              <h2 className="big">
                {t(
                  'Better access. More trust. Greater opportunity.',
                  'Más acceso. Más confianza. Más oportunidades.',
                )}
              </h2>
              <p className="lead">
                {t(
                  'Six areas where clearer information can help people make decisions, access services and participate in the economy.',
                  'Seis áreas donde una información más clara ayuda a tomar decisiones, acceder a servicios y participar en la economía.',
                )}
              </p>
              <div className="focus">
                {categories.map((category, index) => (
                  <div key={category.id} style={colorStyle(category.color)}>
                    <AreaIcon index={index} />
                    <h3>{category.title}</h3>
                    <p>{category.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section id="products">
          <div className="summit-arrival">
            <span>
              {t('Our products', 'Nuestros productos')}{' '}
              <b>{t('From the summit to the world', 'De la cima al mundo')}</b>
              <button
                className="journey-skip"
                onClick={() => setShowAtlas(true)}
                aria-haspopup="dialog"
              >
                {t('Explore the globe', 'Explora el planeta')} ↗
              </button>
              <a className="journey-skip" href="#portfolio">
                {t('Skip to the portfolio', 'Ir al portafolio')}{' '}
                <span aria-hidden="true">&#8595;</span>
              </a>
            </span>
          </div>
          <div
            className="solutions-world"
            id="portfolio"
            tabIndex={-1}
            aria-labelledby="portfolio-title"
          >
            <div className="wrap portfolio-opening">
              <p className="eye">
                <span className="section-number">03 /</span>{' '}
                {t('Our solutions', 'Nuestras soluciones')}
              </p>
              <h2 className="big" id="portfolio-title">
                {t('Practical technology.', 'Tecnología práctica.')}
                <br />
                <em>{t('Real-world challenges.', 'Retos reales.')}</em>
              </h2>
              <p className="lead">
                {t(
                  'Explore what we are building, who it serves and where each project stands.',
                  'Descubre qué estamos creando, a quién beneficia y en qué etapa está cada proyecto.',
                )}
              </p>
              <div
                className="portfolio-proof"
                aria-label={t('Portfolio overview', 'Resumen del portafolio')}
              >
                <div>
                  <strong>{String(ventures.length).padStart(2, '0')}</strong>
                  <span>
                    {t(
                      'Projects in the portfolio',
                      'Proyectos en el portafolio',
                    )}
                  </span>
                </div>
                <div>
                  <strong>{String(categories.length).padStart(2, '0')}</strong>
                  <span>{t('Focus areas', 'Áreas de trabajo')}</span>
                </div>
                <div>
                  <strong>
                    {String(
                      ventures.filter((v) => v.status === 'Implemented').length,
                    ).padStart(2, '0')}
                  </strong>
                  <span>{t('Listed as implemented', 'Implementados')}</span>
                </div>
              </div>
              <nav
                className="studio-links"
                aria-label={t('More to explore', 'Más secciones')}
              >
                {[
                  ['directory', t('Projects', 'Proyectos')],
                  ['impact', t('Impact', 'Impacto')],
                  ['cases', t('Cases', 'Casos')],
                  ['technology', t('Technology', 'Tecnología')],
                  ['team', t('Team', 'Equipo')],
                  ['partners', t('Partners', 'Alianzas')],
                  ['presence', t('Globe', 'Planeta')],
                ].map(([id, name]) => (
                  <a key={id} href={'#' + id}>
                    {name} ↓
                  </a>
                ))}
              </nav>
              <ForwardAIProject />
              <FeaturedProjects ventures={featured} />
            </div>
            <div className="wrap">
              <Directory highlight={setHovered} />
            </div>
          </div>
        </section>
        <Studio openProject={openProject} />
        <section id="presence">
          <div className="wrap">
            <div className="glass half reveal">
              <p className="eye">
                <span className="section-number">04 /</span>{' '}
                {t('Our reach', 'Nuestro alcance')}
              </p>
              <h2 className="big">
                {t(
                  'Based in New York. Built for the Global Majority.',
                  'Desde Nueva York para la mayoría global.',
                )}
              </h2>
              <p className="lead">
                {t(
                  'Based in New York City, our portfolio connects local challenges with opportunities across Latin America and Ghana.',
                  'Desde Nueva York conectamos los retos locales con oportunidades en América Latina y Ghana.',
                )}
              </p>
              <button
                className="action-link action-primary atlas-launch"
                onClick={() => setShowAtlas(true)}
                aria-haspopup="dialog"
              >
                {t('Explore the globe', 'Explora el planeta')}{' '}
                <span aria-hidden="true">↗</span>
              </button>
              <div className="places">
                {[
                  t('New York City', 'Nueva York'),
                  'El Salvador',
                  'Colombia',
                  'México',
                  'Guatemala',
                  'Honduras',
                  'Ghana',
                ].map((place, i) => (
                  <span key={place} className={i === 0 ? 'hq' : undefined}>
                    {place}
                  </span>
                ))}
              </div>
              <p className="eye audience-title">
                {t('Who we build for', 'Para quién trabajamos')}
              </p>
              <div className="aud">
                {audiences.map((audience) => (
                  <span key={audience}>{audience}</span>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="summit" id="summit">
          <div className="wrap">
            <div className="glass half reveal">
              <p className="eye contact-eyebrow">
                <span className="section-number">05 /</span>{' '}
                {t('BUILD WITH NovaGen', 'Crea con NovaGen')}
              </p>
              <h2 className="big">
                {t(
                  'Big challenges. Better tech. Built together.',
                  'Grandes retos. Mejor tecnología. Juntos.',
                )}
              </h2>
              <p className="lead contact-intro">
                {t(
                  'Got a problem worth solving? From fragmented data to public services that leave people behind, we help turn real-world challenges into practical tech solutions.',
                  '¿Tienes un problema que vale la pena resolver? Ayudamos a convertir retos reales, desde datos dispersos hasta servicios públicos excluyentes, en soluciones tecnológicas prácticas.',
                )}
              </p>
              <p className="lead contact-intro">
                {t(
                  'Tell us who you serve, what’s broken, and what could be different. We’ll bring the curiosity, creativity, and tech to explore what we can build together.',
                  'Cuéntanos a quién sirves, qué falla y qué podría cambiar. Aportamos curiosidad, creatividad y tecnología para explorar lo que podemos construir juntos.',
                )}
              </p>
              <p className="lead contact-intro">
                <strong>
                  {t(
                    'Your challenge. Our lab. Let’s make something that matters.',
                    'Tu reto. Nuestro laboratorio. Hagamos algo que importe.',
                  )}
                </strong>
              </p>
              <Contact />
              <a className="contact-button" href={`mailto:${company.email}`}>
                {company.email}
                <span aria-hidden="true">&#8599;</span>
              </a>
              <p className="lead contact-location">
                {t('New York City', 'Nueva York')}
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
