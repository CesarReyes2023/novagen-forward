import logo from '../assets/logos/logo.svg'

export default function Hero() {
  return (
    <section className="hero" id="top" aria-label="NovaGen Forward">
      <div className="hero__frame" aria-hidden="true">
        <span>TECHNOLOGY &middot; CREATIVITY &middot; IMPACT</span>
      </div>
      <div className="hero__content">
        <div className="hero__identity">
          <img
            className="hero__badge"
            src={logo}
            width="512"
            height="269"
            alt=""
            aria-hidden="true"
          />
          <p className="hero__brand">
            NovaGen <span>Forward</span>
          </p>
        </div>
        <h1 className="hero__headline">
          Built for the
          <br />
          <span>Global Majority.</span>
        </h1>
        <p className="hero__statement">
          Backing bold ideas.
          <br />
          Founder-centric. Impact-driven.
        </p>
      </div>
      <div className="hero__bottom">
        <a className="hero__scroll" href="#story">
          <span className="hero__scroll-icon" aria-hidden="true">
            &#8595;
          </span>
          Scroll to discover
        </a>
      </div>
    </section>
  )
}
