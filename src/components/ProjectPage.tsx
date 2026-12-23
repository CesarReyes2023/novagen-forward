import { useEffect } from 'react'
import {
  ventures,
  company,
  categoryOf,
  stageLabel,
  type Venture,
} from '../data/portfolio'
import { places } from '../data/atlas'
import { es, t } from '../preferences'
import BrandMark from './BrandMark'
import ProductLogo from './ProductLogo'
import ProductGallery from './ProductGallery'
import Player from './Player'
import './project.css'

export default function ProjectPage({ venture: v }: { venture: Venture }) {
  const i = ventures.indexOf(v)
  const next = ventures[(i + 1) % ventures.length],
    prev = ventures[(i + ventures.length - 1) % ventures.length]
  const countries = places.filter((p) => p.ids.includes(v.id))
  useEffect(() => {
    const original = document.title
    document.title = v.name + ' | NovaGen Forward'
    window.scrollTo({ top: 0, behavior: 'instant' })
    document
      .querySelector<HTMLElement>('.project-page h1')
      ?.focus({ preventScroll: true })
    return () => {
      document.title = original
    }
  }, [v])
  return (
    <main className="project-page">
      <div className="wrap">
        <div className="project-top site-panel">
          <a className="brand" href="#top">
            <BrandMark />
          </a>
          <a href="#directory">← {t('Portfolio', 'Portafolio')}</a>
          <a href={'?lang=' + (es ? 'en' : 'es') + '#project/' + v.id}>
            {es ? 'EN' : 'ES'}
          </a>
        </div>
        <article>
          <div className="project-cover">
            <div>
              <p className="eye">
                0{i + 1} / {categoryOf(v.categoryId).title}
              </p>
              <h1 tabIndex={-1}>{v.name}</h1>
              <p className="project-line">{v.tagline}</p>
              <div className="project-tags">
                <span>{stageLabel(v.status)}</span>
                {countries.map((p) => (
                  <span key={p.name}>{p.name}</span>
                ))}
              </div>
            </div>
            {v.screenshots ? (
              <ProductGallery venture={v} />
            ) : v.id === 'forward-ai' ? (
              <img
                className="project-cover-photo"
                src={import.meta.env.BASE_URL + 'community-forward.jpeg'}
                alt={t('Community advocate', 'Representante comunitaria')}
              />
            ) : (
              <div className="project-art">
                <ProductLogo id={v.id} src={v.logo} />
              </div>
            )}
          </div>
          <div className="case-grid">
            {[
              [t('Challenge', 'Reto'), v.challenge],
              [t('Solution', 'Solución'), v.description],
              [t('Audience', 'Público'), v.audience],
            ].map(([label, copy]) => (
              <div key={label}>
                <h2>{label}</h2>
                <p>{copy}</p>
              </div>
            ))}
          </div>
          {v.demoVideo && (
            <div className="project-demo site-panel">
              <h2>{t('Product demo', 'Demostración')}</h2>
              <Player venture={v} />
              <a href={v.demoVideo} download>
                {t('Download video', 'Descargar video')} ↓
              </a>
            </div>
          )}
          <a
            className="action-link action-primary"
            href={
              'mailto:' +
              company.email +
              '?subject=' +
              encodeURIComponent(v.name)
            }
          >
            {t('Discuss this project', 'Hablemos de este proyecto')} ↗
          </a>
        </article>
        <nav
          className="page-turn"
          aria-label={t('More projects', 'Más proyectos')}
        >
          <a href={'#project/' + prev.id}>
            <small>← {t('Previous', 'Anterior')}</small>
            {prev.name}
          </a>
          <a href={'#project/' + next.id}>
            <small>{t('Next', 'Siguiente')} →</small>
            {next.name}
          </a>
        </nav>
      </div>
    </main>
  )
}
