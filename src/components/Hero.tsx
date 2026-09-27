import logo from '../assets/logos/logo.svg'

export default function Hero() {
  return (
    <section className="hero" id="top" aria-label="NovaGen Forward">
      <div className="hero__content">
        <h1 className="hero__headline">A New Kind of VC.</h1>
        <h2 className="hero__subheadline">Built for the Global Majority.</h2>
        <div className="hero__identity">
          <img
            className="hero__badge"
            src={logo}
            width="512"
            height="269"
            alt=""
            aria-hidden="true"
          />
          <div className="hero__identity-copy">
            <p className="hero__brand">NovaGen Forward</p>
            <div className="hero__statement">
              <strong>Backing bold ideas.</strong>
              <div className="hero__statement-row">
                <strong>Founder-centric.</strong>
                <strong>Impact-Driven.</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
      <a className="hero__scroll" href="#story">
        Scroll down to discover
      </a>

      <style>{`
        .hero {
          min-height: 100svh;
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          background: transparent;
          overflow: clip;
        }
        .hero:after {
          content: '';
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            to bottom,
            oklch(0.04 0.01 250 / 35%),
            transparent 40%,
            transparent 60%,
            oklch(0.04 0.01 250 / 70%)
          );
          pointer-events: none;
        }
        .hero__content {
          width: min(var(--page-max), 100%);
          margin: 0 auto;
          padding: 0 24px;
          transform: translateY(8vh);
        }
        .hero__headline {
          max-width: 15ch;
          margin: 0;
          font-family: var(--font-display);
          font-size: clamp(22px, 3vw, 38px);
          font-weight: 400;
          line-height: 1.05;
          color: var(--muted-foreground);
          animation: hero-enter 0.9s cubic-bezier(0.2, 0.7, 0.25, 1) both;
        }
        .hero__subheadline {
          margin: 18px 0 clamp(36px, 6vh, 64px);
          font-family: var(--font-body);
          font-size: clamp(32px, 5vw, 60px);
          font-weight: 300;
          line-height: 1.3;
          color: var(--foreground);
          text-wrap: balance;
          animation: hero-enter 0.9s cubic-bezier(0.2, 0.7, 0.25, 1) 0.1s both;
        }
        .hero__identity {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
          animation: hero-enter 1s cubic-bezier(0.2, 0.7, 0.25, 1) 0.22s both;
        }
        .hero__brand {
          margin: 0 0 12px;
          font-family: var(--font-display);
          font-size: clamp(32px, 5vw, 60px);
          font-weight: 400;
          line-height: 1.05;
          letter-spacing: 0.02em;
        }
        .hero__identity-copy {
          transform: translateY(24px);
        }
        .hero__statement {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
          font-family: var(--font-body);
          font-size: clamp(15px, 1.5vw, 19px);
          font-weight: 400;
          line-height: 1.35;
          text-align: center;
          color: var(--muted-foreground);
        }
        .hero__statement-row {
          display: flex;
          justify-content: center;
          gap: 4px;
          white-space: nowrap;
        }
        .hero__badge {
          width: clamp(230px, 20vw, 360px);
          height: clamp(152px, 14vw, 240px);
          flex: none;
          margin-right: -58px;
          object-fit: contain;
          opacity: 0.95;
          animation: hero-badge-spin 18s linear infinite;
        }
        .hero__scroll {
          position: absolute;
          bottom: 1%;
          left: max(calc((100vw - var(--page-max)) / 2), 24px);
          color: var(--foreground);
          min-height: 44px;
          padding: 10px 12px 0 0;
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none;
          transition: color 0.2s ease;
          animation: hero-enter 0.9s ease 0.45s both;
        }
        .hero__scroll:hover,
        .hero__scroll:focus-visible {
          color: var(--accent-blue);
        }
        .hero__scroll::after {
          content: '';
          display: block;
          width: 1px;
          height: 38px;
          margin: 17px 0 0 3px;
          background: currentColor;
          transform-origin: top;
          animation: hero-scroll-line 1.8s ease-in-out infinite;
        }

        @keyframes hero-enter {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes hero-badge-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes hero-scroll-line {
          0%, 100% { transform: scaleY(0.4); opacity: 0.4; }
          50% { transform: scaleY(1); opacity: 1; }
        }

        @media (max-width: 640px) {
          .hero {
            padding: 110px 0 132px;
          }
          .hero__subheadline {
            margin-bottom: 48px;
          }
          .hero__identity {
            flex-direction: column;
            gap: 10px;
          }
          .hero__badge {
            width: min(180px, 62vw);
            height: auto;
            margin-right: 0;
          }
          .hero__brand {
            font-size: clamp(24px, 8vw, 32px);
          }
          .hero__identity-copy {
            transform: none;
          }
          .hero__content {
            padding: 0 20px;
            transform: none;
          }
          .hero__scroll {
            left: 20px;
            bottom: 1%;
          }
          .hero__statement-row {
            flex-wrap: wrap;
            white-space: normal;
          }
        }
        @media (min-width: 641px) and (max-height: 650px) {
          .hero {
            min-height: 650px;
            padding: 110px 0 140px;
          }
          .hero__content {
            transform: none;
          }
        }
      `}</style>
    </section>
  )
}
