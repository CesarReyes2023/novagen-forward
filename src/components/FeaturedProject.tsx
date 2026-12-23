import Player from './Player'
import { t } from '../preferences'
import { stageLabel } from '../data/portfolio'
import { useEffect, useRef, useState } from 'react'
import type { Venture } from '../data/portfolio'
import ProductGallery from './ProductGallery'
import ProductLogo from './ProductLogo'

export default function FeaturedProject({
  venture,
  onDemoChange,
}: {
  venture: Venture
  onDemoChange?: (open: boolean) => void
}) {
  const [showDemo, setShowDemo] = useState(false)
  const demoRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (showDemo)
      demoRef.current?.scrollIntoView({ block: 'center', behavior: 'auto' })
  }, [showDemo])
  return (
    <article
      className="featured-project glass"
      aria-labelledby="featured-title"
    >
      <div className="featured-copy">
        <p className="eye">
          {t('Featured project', 'Proyecto destacado')}{' '}
          <span className="featured-stage">{stageLabel(venture.status)}</span>
        </p>
        <ProductLogo id={venture.id} src={venture.logo} />
        <h3 id="featured-title">
          {venture.id === 'taxconnect-ghana'
            ? t(
                'A simpler path to tax compliance.',
                'Una vía más sencilla para cumplir las obligaciones fiscales.',
              )
            : t(
                'A clearer view of companies and counterparties.',
                'Conoce mejor a las empresas y sus contrapartes.',
              )}
        </h3>
        <p>
          {venture.id === 'taxconnect-ghana'
            ? t(
                'TaxConnect Ghana brings registration and compliance closer to informal and small businesses through familiar communication tools.',
                'TaxConnect Ghana facilita el registro y el cumplimiento fiscal de pequeños negocios y empresas informales mediante canales de comunicación conocidos.',
              )
            : venture.description}
        </p>
        <dl className="featured-facts">
          <div>
            <dt>{t('Designed for', 'Diseñado para')}</dt>
            <dd>{venture.audience}</dd>
          </div>
          <div>
            <dt>{t('The approach', 'El enfoque')}</dt>
            <dd>
              {venture.id === 'taxconnect-ghana'
                ? t(
                    'Chat, WhatsApp and community-driven engagement.',
                    'Chat, WhatsApp y participación comunitaria.',
                  )
                : t(
                    'Connected registries, judicial records and risk signals.',
                    'Registros conectados, expedientes judiciales y señales de riesgo.',
                  )}
            </dd>
          </div>
        </dl>
        <a className="project-link" href={'#project/' + venture.id}>
          {t('Project page', 'Página del proyecto')} ↗
        </a>
        {venture.demoVideo && (
          <button
            type="button"
            className="action-link action-primary demo-toggle"
            aria-expanded={showDemo}
            aria-controls="featured-demo"
            onClick={() => {
              setShowDemo(!showDemo)
              onDemoChange?.(!showDemo)
            }}
          >
            {showDemo
              ? t('Close the demo', 'Cerrar la demo')
              : t('Watch the product demo', 'Ver la demo del producto')}{' '}
            <span aria-hidden="true">{showDemo ? '−' : '↗'}</span>
          </button>
        )}
      </div>
      <div className="featured-media">
        <ProductGallery venture={venture} phone />
      </div>
      <div
        ref={demoRef}
        id="featured-demo"
        className="featured-demo"
        hidden={!showDemo}
      >
        {showDemo && (
          <>
            <Player venture={venture} />
            <a href={venture.demoVideo} download>
              {t('Download the demo video', 'Descargar el video')}{' '}
              <span aria-hidden="true">↓</span>
            </a>
          </>
        )}
      </div>
    </article>
  )
}
