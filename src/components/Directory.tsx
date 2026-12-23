import ProductLogo from './ProductLogo'
import { useState, type CSSProperties } from 'react'
import { places } from '../data/atlas'
import { ventures, stageLabel, categories, categoryOf } from '../data/portfolio'
import { t } from '../preferences'

export default function Directory({
  highlight,
}: {
  highlight: (index: number) => void
}) {
  const [category, setCategory] = useState(''),
    [region, setRegion] = useState(''),
    [stage, setStage] = useState('')
  const results = ventures.filter(
    (v) =>
      (!category || v.categoryId === category) &&
      (!stage || stage === v.status) &&
      (!region ||
        places.some((p) => p.name === region && p.ids.includes(v.id))),
  )
  return (
    <section
      className="catalog"
      id="directory"
      aria-labelledby="evidence-title"
    >
      <p className="eye">{t('Project directory', 'Directorio de proyectos')}</p>
      <h3 id="evidence-title">
        {t('Explore the portfolio.', 'Explora el portafolio.')}
      </h3>
      <div className="directory-filters">
        <label>
          {t('Focus area', 'Área')}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">{t('All areas', 'Todas las áreas')}</option>
            {categories
              .filter((c) => ventures.some((v) => v.categoryId === c.id))
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
          </select>
        </label>
        <label>
          {t('Country', 'País')}
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">{t('All countries', 'Todos los países')}</option>
            {places.map((p) => (
              <option key={p.name}>{p.name}</option>
            ))}
          </select>
        </label>
        <label>
          {t('Stage', 'Etapa')}
          <select value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="">{t('All stages', 'Todas las etapas')}</option>
            {[...new Set(ventures.map((v) => v.status))].map((s) => (
              <option key={s} value={s}>
                {stageLabel(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="directory-count">
        <span role="status">
          {results.length} / {ventures.length}
        </span>
        <button
          type="button"
          onClick={() => {
            setCategory('')
            setRegion('')
            setStage('')
          }}
        >
          {t('Clear filters', 'Quitar filtros')}
        </button>
      </div>
      <ul className="tiles">
        {results.map((v) => {
          const index = ventures.indexOf(v)
          const focus = categoryOf(v.categoryId)
          const photo =
            v.id === 'forward-ai'
              ? import.meta.env.BASE_URL + 'community-forward.jpeg'
              : v.screenshots?.[0].src
          return (
            <li key={v.id} style={{ '--accent': focus.color } as CSSProperties}>
              <a
                href={'#project/' + v.id}
                className="tile"
                data-id={v.id}
                onMouseEnter={() => highlight(index)}
                onMouseLeave={() => highlight(-1)}
                onFocus={() => highlight(index)}
                onBlur={() => highlight(-1)}
              >
                <span className="tile-art" aria-hidden="true">
                  {photo ? (
                    <img src={photo} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <ProductLogo id={v.id} src={v.logo} />
                  )}
                </span>
                <span className="tile-heading">
                  0{index + 1} / {focus.title}
                </span>
                <span className="tile-body">
                  <span className="tile-stage">{stageLabel(v.status)}</span>
                  <strong>{v.name}</strong>
                  <span className="tile-caption">{v.tagline}</span>
                </span>
                <span className="tile-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      {!results.length && (
        <p>
          {t(
            'No matches. Try removing a filter.',
            'Sin coincidencias. Prueba quitando un filtro.',
          )}
        </p>
      )}
      <p className="evidence-note">
        {t(
          'The country filter uses documented project locations.',
          'El filtro por país usa las ubicaciones documentadas de cada proyecto.',
        )}
      </p>
    </section>
  )
}
