import { useRef, useState, type CSSProperties } from 'react'
import {
  audiences,
  categories,
  categoryOf,
  company,
  ventures,
} from './data/portfolio'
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
          {['Approach', 'Focus', 'Solutions', 'Reach', 'Contact'].map(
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
            {['Approach', 'Focus', 'Solutions', 'Reach', 'Contact'].map(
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
          <p className="eye hero-eyebrow">
            Technology &middot; Data &middot; Applied AI
          </p>
          <h1>
            Built for the <span>Global Majority.</span>
          </h1>
          <p>
            We are an innovation tech lab. We turn fragmented public and
            institutional data into practical tools for governments, businesses
            and communities.
          </p>
          <div className="hero-actions">
            <a className="action-link action-primary" href="#products">
              Explore our solutions <span aria-hidden="true">&#8599;</span>
            </a>
            <a className="action-link" href="#summit">
              Build with us <span aria-hidden="true">&#8594;</span>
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
          <div className="cue">
            <i aria-hidden="true" />
            Discover how we build
          </div>
        </div>
        <section id="model">
          <div className="wrap">
            <div className="glass half reveal">
              <p className="eye">How we work</p>
              <h2 className="big">
                From complex challenges to <em>tools people can use.</em>
              </h2>
              <p className="lead">
                We bring together technology, creativity and local insight to
                co-design solutions with the people closest to the problem. Our
                in-house studio builds products for businesses, institutions and
                the communities they serve.
              </p>
              <ol className="model">
                <li>
                  <div>
                    <strong>Understand the challenge</strong>
                    <p>Start with the people, processes and data behind it.</p>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>Co-build a proof of concept</strong>
                    <p>
                      Bring domain experts and partners together around a
                      practical solution.
                    </p>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>Develop the product</strong>
                    <p>
                      Combine data, software and applied AI in our in-house
                      studio.
                    </p>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>Learn through local pilots</strong>
                    <p>
                      Use experience in one community to inform what can work in
                      another.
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
              <p className="eye">Focus areas</p>
              <h2 className="big">
                Better access. More trust. Greater opportunity.
              </h2>
              <p className="lead">
                Five areas where clearer information can help people make
                decisions, access services and participate in the economy.
              </p>
              <div className="focus">
                {categories.map((category) => (
                  <div key={category.id} style={colorStyle(category.color)}>
                    <span className="dot" aria-hidden="true" />
                    <h3>{category.title}</h3>
                    <p>{category.description}</p>
                  </div>
                ))}
              </div>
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
                <p className="eye">Our solutions</p>
                <h2 className="big">Technology built around real needs.</h2>
                <p className="lead product-intro">
                  Six projects across five focus areas. Choose a logo to
                  discover the challenge it addresses and explore the
                  communities it serves.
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
                            <dl>
                              <div>
                                <dt>The challenge</dt>
                                <dd>{venture.challenge}</dd>
                              </div>
                              <div>
                                <dt>The solution</dt>
                                <dd>{venture.description}</dd>
                              </div>
                              <div>
                                <dt>Who it serves</dt>
                                <dd>{venture.audience}</dd>
                              </div>
                            </dl>
                            <span className="tag">{venture.status}</span>
                            {open && venture.demoVideo && (
                              <div className="product-demo">
                                <h4>Watch the demo</h4>
                                <video
                                  controls
                                  playsInline
                                  preload="metadata"
                                  src={venture.demoVideo}
                                  aria-label={`${venture.name} demo`}
                                />
                                <a href={venture.demoVideo} download>
                                  Download demo video
                                </a>
                              </div>
                            )}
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
              <p className="eye audience-title">Who we build for</p>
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
              <p className="eye">Build with NovaGen</p>
              <h2 className="big">Bring us a challenge worth solving.</h2>
              <p className="lead contact-intro">
                Working with fragmented data, public services or barriers to
                access? Tell us who you serve and what needs to change. Let us
                explore what we can build together.
              </p>
              <a href={`mailto:${company.email}`}>{company.email}</a>
              <p className="lead contact-location">New York City</p>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-identity">
              <a className="brand" href="#top" aria-label="NovaGen Forward home">
                NovaGen <b>Forward</b>
              </a>
              <p>Built for the Global Majority.</p>
              <span>Technology, data and applied AI for real-world challenges.</span>
            </div>
            <nav className="footer-navigation" aria-label="Footer navigation">
              <h2>Explore</h2>
              <a href="#model">Our approach</a>
              <a href="#focus">Focus areas</a>
              <a href="#products">Our solutions</a>
              <a href="#presence">Our reach</a>
            </nav>
            <div className="footer-contact">
              <h2>Let’s build together</h2>
              <a href={`mailto:${company.email}`}>{company.email}</a>
              <p>New York City</p>
              <span>Connecting Latin America and Ghana.</span>
            </div>
          </div>
          <div className="footer-bottom">
            <small>© {new Date().getFullYear()} NovaGen Forward. All rights reserved.</small>
            <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
          </div>
        </div>
      </footer>
    </>
  )
}
