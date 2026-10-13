import { useRef, useState, type CSSProperties } from 'react'
import { categories, categoryOf, company, ventures } from './data/portfolio'
import { useReveal } from './hooks/useReveal'
import ProductLogo from './components/ProductLogo'

import MountainScene from './components/MountainScene'
const colorStyle = (color: string) => ({ '--c': color }) as CSSProperties

export default function App() {
  const mainRef = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState(-1)
  const [hovered, setHovered] = useState(-1)
  useReveal(mainRef)

  return (
    <>
      <MountainScene active={selected >= 0 ? selected : hovered} />
      <div className="shade" aria-hidden="true" />
      <header>
        <a className="brand" href="#top">
          NovaGen <b>Forward</b>
        </a>
        <nav aria-label="Main navigation">
          {['Thesis', 'Model', 'Portfolio', 'Reach', 'Contact'].map(
            (label, i) => (
              <a
                key={label}
                href={`#${['model', 'focus', 'products', 'presence', 'summit'][i]}`}
              >
                {label}
              </a>
            ),
          )}
        </nav>
        <details
          className="mobile-navigation"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.currentTarget.open = false
              event.currentTarget.querySelector('summary')?.focus()
            }
          }}
        >
          <summary aria-label="Explore the site">
            Explore <span aria-hidden="true">+</span>
          </summary>
          <nav aria-label="Mobile navigation">
            {['Thesis', 'Model', 'Portfolio', 'Reach', 'Contact'].map(
              (label, i) => (
                <a
                  key={label}
                  href={`#${['model', 'focus', 'products', 'presence', 'summit'][i]}`}
                  onClick={(event) => {
                    const menu = event.currentTarget.closest('details')
                    if (menu) menu.open = false
                  }}
                >
                  {label}
                  <span aria-hidden="true">&#8599;</span>
                </a>
              ),
            )}
          </nav>
        </details>
      </header>
      <main id="top" ref={mainRef}>
        <div className="wrap hero">
          <p className="eye hero-eyebrow">A New Kind of VC.</p>
          <h1>
            Built for the <span>Global Majority.</span>
          </h1>
          <p>
            Backing bold ideas.
            <br />
            Founder-centric. Impact-Driven.
          </p>
          <div className="hero-actions">
            <a className="action-link action-primary" href="#products">
              Explore our portfolio <span aria-hidden="true">&#8599;</span>
            </a>
            <a className="action-link" href="#summit">
              Co-invest with us <span aria-hidden="true">&#8594;</span>
            </a>
          </div>
          <div className="areas">
            {categories.map((category) => (
              <span key={category.id} style={colorStyle(category.color)}>
                <i className="dot" aria-hidden="true" />
                {category.title.split(' &')[0]}
              </span>
            ))}
          </div>
          <a className="cue" href="#model">
            <i aria-hidden="true" />
            Scroll down to discover
          </a>
        </div>
        <section id="model">
          <div className="wrap">
            <div className="glass half reveal">
              <p className="eye">Our thesis.</p>
              <h2 className="big">
                Redefining venture capital access for the majority world,
                <em> fueling innovation where others overlook.</em>
              </h2>
              <p className="lead">
                We believe the future of innovation is global, local, and
                shared.
              </p>
              <p className="lead">
                NovaGen Forward invests in early-stage, mission-aligned startups
                that address complex societal issues using technology,
                creativity, and culturally rooted insight.
              </p>
            </div>
          </div>
        </section>
        <section id="focus">
          <div className="wrap">
            <div className="glass reveal">
              <p className="eye">Our model.</p>
              <h2 className="big">Founder-centric. Impact-Driven.</h2>
              <ol className="model">
                {[
                  'Proof-of-Concept Co-building',
                  'Expert-led Task Forces',
                  'Democratized VC Platform',
                  'In-house studio for start-ups',
                ].map((pillar) => (
                  <li key={pillar}>
                    <div>
                      <strong>{pillar}</strong>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
        <section id="products">
          <div className="summit-arrival" aria-hidden="true">
            <span>
              Our products <b>From the summit to the world</b>
            </span>
          </div>
          <div className="solutions-world">
            <div className="wrap solutions-layout">
              <div className="glass half products-panel reveal">
                <p className="eye">Our portfolio</p>
                <h2 className="big">Backing bold ideas.</h2>
                <p className="lead product-intro">
                  Explore our projects across five focus areas.
                </p>
                {ventures.map((venture, index) => {
                  const category = categoryOf(venture.categoryId)
                  const open = selected === index
                  return (
                    <div
                      key={venture.id}
                      className={`row${open ? ' open' : ''}`}
                      style={colorStyle(category.color)}
                      onMouseEnter={() => setHovered(index)}
                      onMouseLeave={() => setHovered(-1)}
                    >
                      <button
                        type="button"
                        id={`product-${venture.id}`}
                        aria-label={venture.name}
                        aria-expanded={open}
                        aria-controls={`detail-${venture.id}`}
                        onClick={() => {
                          setSelected(open ? -1 : index)
                          setHovered(-1)
                        }}
                        onFocus={() => setHovered(index)}
                        onBlur={() => setHovered(-1)}
                      >
                        <span className="n">0{index + 1}</span>
                        <span className="product-identity">
                          <ProductLogo id={venture.id} src={venture.logo} />
                        </span>
                        <span className="t">
                          <i className="dot" aria-hidden="true" />
                          {category.title.split(' &')[0]}
                        </span>
                        <span className="pl" aria-hidden="true" />
                      </button>
                      <div
                        className="d"
                        id={`detail-${venture.id}`}
                        role="region"
                        aria-labelledby={`product-${venture.id}`}
                        aria-hidden={!open}
                      >
                        <div>
                          <div className="product-details">
                            <h3>{venture.tagline}</h3>
                            <p className="eye">{category.title}</p>
                            <p>{venture.description}</p>
                            <span className="tag">{venture.status}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
        <section id="presence">
          <div className="wrap">
            <div className="glass half reveal">
              <p className="eye">Our reach</p>
              <h2 className="big">
                Based in New York. Built for the Global Majority.
              </h2>
              <p className="lead">
                Based in New York City, our portfolio connects local challenges
                with opportunities across Latin America and Ghana.
              </p>
              <div className="places">
                {[
                  'New York City',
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
            </div>
          </div>
        </section>
        <section className="summit" id="summit">
          <div className="wrap">
            <div className="glass half reveal">
              <p className="eye">Co-invest with NovaGen</p>
              <h2 className="big">Want to co-invest in the future?</h2>
              <p className="lead contact-intro">
                Ready to join a bold new movement?
              </p>
              <a href={`mailto:${company.email}`}>Get in touch</a>
              <p>{company.email}</p>
              <p className="lead contact-location">New York City</p>
              <div className="fine">
                © NovaGen Forward. All rights reserved.
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
