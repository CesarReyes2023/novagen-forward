import { useId, useRef, useState, type CSSProperties } from 'react'
import { ventures, categoryOf, company } from '../data/portfolio'
import { useReveal } from '../hooks/useReveal'
import logo from '../assets/logos/logo.svg'

function ArrowDownIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M7 2v9M3 7.5 7 11l4-3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Expandable({ text, label }: { text: string; label: string }) {
  const [open, setOpen] = useState(false)
  const descriptionId = useId()
  return (
    <>
      <p id={descriptionId} className={open ? '' : 'clamped'}>
        {text}
      </p>
      <button
        type="button"
        className="circle-arrow"
        aria-expanded={open}
        aria-controls={descriptionId}
        aria-label={`${open ? 'Collapse' : 'Expand'} ${label}`}
        onClick={() => setOpen(!open)}
      >
        <ArrowDownIcon />
      </button>
    </>
  )
}

export default function Story() {
  const sectionRef = useRef<HTMLElement>(null)
  useReveal(sectionRef)

  return (
    <section className="story" id="story" ref={sectionRef}>
      <div className="story__inner">
        <div className="story__thesis-layout">
          <h2 className="story__heading reveal">
            <span className="story__title">Our thesis.</span>
            <span className="story__description">
              Redefining venture capital access for the majority world, fueling
              innovation where others overlook.
            </span>
            <span className="story__followup">
              We believe the future of innovation is global, local, and shared.
            </span>
            <span className="story__description story__model">
              NovaGen Forward invests in early-stage, mission-aligned startups
              that address complex societal issues using technology, creativity,
              and culturally rooted insight.
            </span>
          </h2>
          <div className="story__thesis-brand" id="model">
            <img
              className="story__thesis-logo"
              src={logo}
              width="512"
              height="269"
              alt="NovaGen Forward logo"
              loading="lazy"
              decoding="async"
            />
            <span className="story__model-title">Our model.</span>
            <ul className="story__model-list">
              <li>Proof-of-Concept Co-building</li>
              <li>Expert-led Task Forces</li>
              <li>Democratized VC Platform</li>
              <li>In-house studio for start-ups</li>
            </ul>
          </div>
        </div>

        <div className="story__divider reveal">
          <div className="diamond">
            <span>&#9670;</span>
          </div>
        </div>

        <div className="venture-grid" id="portfolio">
          {ventures.map((v, index) => {
            const category = categoryOf(v.categoryId)
            return (
              <article
                className="venture-card reveal"
                key={v.id}
                style={
                  {
                    '--accent': category.color,
                    '--reveal-delay': `${(index % 3) * 85}ms`,
                  } as CSSProperties
                }
              >
                <div className="venture-card__top">
                  <div className="venture-card__logo">
                    <img
                      src={v.logo}
                      alt={v.logoAlt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <p className="venture-card__tag">
                    <span
                      className="venture-card__dot"
                      style={{ background: category.color }}
                    />
                    {category.title} &middot; {v.status}
                  </p>
                </div>
                <h2>{v.name}</h2>
                <Expandable
                  label={v.name}
                  text={`${v.tagline}. ${v.description}${v.note ? ` ${v.note}` : ''}`}
                />
              </article>
            )
          })}
          <a className="cta-link reveal" href={`mailto:${company.email}`}>
            <span className="cta-copy">
              <strong>Want to co-invest in the future?</strong>
              <small>
                Ready to join a bold
                <br />
                new movement?
              </small>
              <span className="cta-button">Get in touch</span>
            </span>
          </a>
        </div>
      </div>

      <style>{`
        .story {
          position: relative;
          isolation: isolate;
          padding: 90px 0 130px;
          background: transparent;
          overflow: clip;
        }
        .story__inner {
          width: min(var(--page-max), calc(100% - 48px));
          margin: auto;
        }
        .story__thesis-layout {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: clamp(28px, 5vw, 90px);
          width: 92%;
          margin: 0 auto;
        }
        .story__heading {
          max-width: 18ch;
          margin: 0;
          position: relative;
          font-family: var(--font-display);
          font-weight: 400;
          font-size: clamp(26px, 3.2vw, 46px);
          line-height: 1.24;
          text-transform: uppercase;
        }
        .story__thesis-logo {
          width: clamp(280px, 30vw, 440px);
          height: auto;
          object-fit: contain;
          flex: none;
          animation: hero-badge-spin 18s linear infinite;
        }
        .story__thesis-brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 0;
          scroll-margin-top: 100px;
        }
        .story__model-title {
          margin-top: 18px;
          font-family: var(--font-display);
          font-size: clamp(26px, 3.2vw, 46px);
          font-weight: 400;
          line-height: 1.24;
          text-transform: uppercase;
        }
        .story__model-list {
          width: max-content;
          max-width: 100%;
          margin: 18px 0 0;
          padding-left: 22px;
          font-family: var(--font-body);
          font-size: clamp(17px, 1.8vw, 24px);
          line-height: 1.45;
          text-align: left;
          color: var(--muted-foreground);
        }
        .story__model-list li + li {
          margin-top: 4px;
        }
        .story__title,
        .story__description {
          display: block;
        }
        .story__description {
          margin-top: 18px;
          font-family: var(--font-body);
          font-size: clamp(17px, 1.8vw, 24px);
          line-height: 1.5;
          text-transform: none;
          color: var(--muted-foreground);
        }
        .story__followup {
          display: block;
          margin-top: 28px;
          text-transform: none;
        }
        .story__model {
          margin-top: 18px;
        }
        .clamped {
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 3;
          overflow: hidden;
        }
        .circle-arrow {
          width: 44px;
          height: 44px;
          border: 1px solid var(--accent-blue);
          color: var(--foreground);
          background: transparent;
          border-radius: 50%;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          padding: 0;
          cursor: pointer;
          transition:
            background 0.3s,
            transform 0.3s;
        }
        .circle-arrow:focus-visible {
          background: oklch(0.31 0.075 235);
        }
        .circle-arrow:active {
          transform: scale(0.94);
        }
        .circle-arrow svg {
          width: 13px;
          height: 13px;
          transition: transform 0.3s;
        }
        .circle-arrow[aria-expanded='true'] svg {
          transform: rotate(180deg);
        }
        .story__divider {
          display: flex;
          align-items: center;
          gap: 36px;
          margin: clamp(64px, 8vw, 100px) 0 90px;
        }
        .diamond {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          border: 1px solid var(--accent-muted);
          transform: rotate(45deg);
          color: var(--accent-blue);
          font-size: 16px;
          flex: none;
        }
        .diamond span {
          transform: rotate(-45deg);
        }
        .story__divider::after {
          content: '';
          height: 1px;
          flex: 1;
          background: var(--accent-muted);
          opacity: 0.7;
        }
        .venture-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 110px 40px;
        }
        .venture-card {
          min-width: 0;
          border-left: 2px solid var(--accent);
          padding-left: 18px;
        }
        .venture-card__top {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin: 0 0 16px;
        }
        .venture-card__logo {
          display: flex;
          align-items: center;
          justify-content: center;
          flex: none;
          width: 52px;
          height: 40px;
          padding: 6px 8px;
          background: oklch(0.96 0.005 235);
          border-radius: 4px;
        }
        .venture-card__logo img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .venture-card__tag {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin: 4px 0 0;
          font-family: var(--font-display);
          font-size: 10px;
          font-weight: 500;
          line-height: 1.5;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--muted-foreground);
        }
        .venture-card__dot {
          width: 6px;
          height: 6px;
          margin-top: 5px;
          border-radius: 50%;
          flex: none;
        }
        .venture-card h2 {
          font-family: var(--font-body);
          font-weight: 300;
          font-size: clamp(19px, 1.8vw, 24px);
          line-height: 1.35;
          margin: 0 0 22px;
        }
        .venture-card > p {
          font-family: var(--font-body);
          font-size: 15px;
          line-height: 1.65;
          margin: 0 0 24px;
          color: var(--muted-foreground);
        }
        .venture-card:nth-child(5) {
          grid-column: 2;
        }
        .cta-link {
          grid-column: 2;
          justify-self: center;
          align-self: start;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--accent-blue);
          color: var(--foreground);
          text-decoration: none;
          text-transform: uppercase;
          font-family: var(--font-display);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.2em;
        }
        .cta-copy {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          text-align: center;
        }
        .cta-copy strong {
          font-family: var(--font-display);
          font-size: 16px;
          font-weight: 400;
          letter-spacing: 0.04em;
        }
        .cta-copy small {
          font-family: var(--font-body);
          font-size: 14px;
          font-weight: 300;
          letter-spacing: 0;
          text-transform: none;
          color: var(--muted-foreground);
        }
        .cta-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 44px;
          margin-top: 16px;
          padding: 10px 18px;
          border: 1px solid var(--accent-blue);
          border-radius: 999px;
          color: var(--foreground);
          font-family: var(--font-display);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          transition: background 0.25s, color 0.25s, transform 0.25s;
        }
        .cta-link:focus-visible .cta-button {
          background: var(--accent-blue);
          color: var(--background);
        }
        @media (hover: hover) and (pointer: fine) {
          .circle-arrow:hover {
            background: oklch(0.31 0.075 235);
            transform: translateY(2px);
          }
          .cta-link:hover .cta-button {
            background: var(--accent-blue);
            color: var(--background);
            transform: translateY(-2px);
          }
        }

        @media (max-width: 900px) {
          .story__thesis-layout {
            flex-direction: column;
            width: 100%;
            gap: 24px;
          }
          .story__heading {
            max-width: 34ch;
            margin: 0;
            text-align: center;
          }
          .story__thesis-brand {
            margin-top: 16px;
          }
          .story__thesis-logo {
            width: min(360px, 70vw);
          }
          .story__model-list {
            width: auto;
          }
          .venture-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 70px 24px;
          }
          .story__divider {
            margin: 64px 0 72px;
          }
        }
        @media (max-width: 640px) {
          .story {
            padding: 70px 0 90px;
          }
          .story__inner {
            width: calc(100% - 40px);
          }
          .story__heading {
            font-size: 26px;
          }
          .story__thesis-layout {
            flex-direction: column;
            align-items: center;
            gap: 28px;
            margin-left: 0;
          }
          .story__thesis-logo {
            width: min(260px, 75vw);
            margin-top: 0;
          }
          .story__divider {
            margin: 56px 0;
          }
          .venture-grid {
            grid-template-columns: 1fr;
            gap: 56px;
          }
          .story__heading {
            max-width: 100%;
          }
          .venture-card:nth-child(4),
          .venture-card:nth-child(5),
          .cta-link {
            grid-column: auto;
          }
        }
      `}</style>
    </section>
  )
}
