import { useEffect, useState } from 'react'
import { t } from '../preferences'
import { company, ventures, stageLabel, categoryOf } from '../data/portfolio'
import { places } from '../data/atlas'
import ProductLogo from './ProductLogo'
import BrandMark from './BrandMark'

export default function Deck() {
  const [step, setStep] = useState(0)
  const end = ventures.length + 2
  const project = ventures[step - 1]
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        setStep((s) => Math.min(end, s + 1))
      }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setStep((s) => Math.max(0, s - 1))
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [end])
  return (
    <div className="deck">
      <div key={step} className="slide" aria-live="polite">
        {project ? (
          <>
            <div>
              <p className="eye">
                {categoryOf(project.categoryId).title} /{' '}
                {stageLabel(project.status)}
              </p>
              <h2>{project.name}</h2>
              <p>{project.description}</p>
            </div>
            <div className="slide-art">
              {project.screenshots ? (
                <img
                  src={project.screenshots[0].src}
                  alt={project.screenshots[0].alt}
                />
              ) : (
                <ProductLogo id={project.id} src={project.logo} />
              )}
            </div>
          </>
        ) : step === 0 ? (
          <div>
            <div className="brand">
              <BrandMark />
            </div>
            <h2>
              {t(
                'Built for the Global Majority.',
                'Creamos para la mayoría global.',
              )}
            </h2>
            <p>
              {t(
                'Technology, data and applied AI.',
                'Tecnología, datos e IA aplicada.',
              )}
            </p>
          </div>
        ) : step === end ? (
          <div>
            <p className="eye">NovaGen Forward / {t('Contact', 'Contacto')}</p>
            <h2>{t('Let’s build together.', 'Creemos juntos.')}</h2>
            <a href={'mailto:' + company.email}>{company.email}</a>
          </div>
        ) : (
          <div>
            <p className="eye">GobData / {t('Impact', 'Impacto')}</p>
            <h2>
              {t(
                '500,000 visits in week one.',
                '500 000 visitas en una semana.',
              )}
            </h2>
            <p>
              {places
                .filter((p) => p.ids.includes('gobdata'))
                .map((p) => p.name)
                .join(' · ')}
            </p>
          </div>
        )}
      </div>
      <div className="slide-nav">
        <button
          disabled={!step}
          onClick={() => setStep(step - 1)}
          aria-label={t('Previous', 'Anterior')}
        >
          ←
        </button>
        <span>
          {step + 1} / {end + 1}
        </span>
        <progress
          value={step + 1}
          max={end + 1}
          aria-label={t('Progress', 'Progreso')}
        />
        <button
          disabled={step === end}
          onClick={() => setStep(step + 1)}
          aria-label={t('Next', 'Siguiente')}
        >
          →
        </button>
      </div>
    </div>
  )
}
