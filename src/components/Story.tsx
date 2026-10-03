import { useRef, useState, useEffect, type CSSProperties } from 'react'
import { ventures, categoryOf, company } from '../data/portfolio'
import { useReveal } from '../hooks/useReveal'
import '../styles/story.css'
import ProductLogo from './ProductLogo'

export default function Story() {
  const sectionRef = useRef<HTMLElement>(null)
  useReveal(sectionRef)
  const [activeProduct, setActiveProduct] = useState<number | null>(null)
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('novagen-product', { detail: activeProduct ?? -1 }),
    )
  }, [activeProduct])

  return (
    <section className="story" id="story" ref={sectionRef}>
      <div className="story__inner">
        <div className="story__thesis-layout">
          <div className="story__thesis reveal">
            <h2 className="story__eyebrow">Our thesis</h2>
            <p className="story__statement">
              Redefining <em>Tech and AI</em> access for the majority of the
              world, fueling innovation where others overlook.
            </p>
            <p className="story__description">
              NovaGen Forward co-designs mission-aligned solutions that address
              complex societal issues using technology, creativity, and
              culturally rooted insight.
            </p>
          </div>
          <div className="story__model reveal" id="model">
            <h2 className="story__eyebrow">OUR MODEL.</h2>
            <ol className="story__model-list">
              <li>Proof-of-Concept Co-building</li>
              <li>Expert-led Task Forces</li>
              <li>Democratized Tech solutions</li>
              <li>In-house studio for development from B2B to B2G</li>
            </ol>
          </div>
        </div>

        <section
          className="products"
          id="portfolio"
          aria-labelledby="products-title"
        >
          <div className="products__heading reveal">
            <h2 id="products-title">
              OUR <span>PRODUCTS.</span>
            </h2>
            <p>Select a product. Watch the skyline light up.</p>
          </div>
          <div className="product-grid">
            {ventures.map((v, index) => {
              const category = categoryOf(v.categoryId)
              return (
                <details
                  className="product reveal"
                  key={v.id}
                  open={activeProduct === index}
                  style={
                    {
                      '--accent': category.color,
                      '--reveal-delay': `${(index % 3) * 85}ms`,
                    } as CSSProperties
                  }
                >
                  <summary
                    className="product__trigger"
                    onClick={(event) => {
                      event.preventDefault()
                      setActiveProduct((current) =>
                        current === index ? null : index,
                      )
                    }}
                  >
                    <span className="product__index" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="product__logo">
                      <ProductLogo id={v.id} src={v.logo} />
                    </span>
                    <span className="product__name">{v.name}</span>
                    <span className="product__toggle" aria-hidden="true" />
                  </summary>
                  <div className="product__information">
                    <p className="product__meta">
                      {category.title} / {v.status}
                    </p>
                    <h3>{v.tagline}</h3>
                    <p>{v.description}</p>
                    {v.note && <p className="product__note">{v.note}</p>}
                  </div>
                </details>
              )
            })}
          </div>
        </section>

        <div className="story__contact reveal">
          <p>
            Ready to build <span>what comes next?</span>
          </p>
          <a href={`mailto:${company.email}`}>
            Get in touch <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  )
}
