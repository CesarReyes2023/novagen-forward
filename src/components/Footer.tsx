import { company } from '../data/portfolio'
import footerLogo from '../assets/logos/novagen_footer.svg'

export default function Footer() {
  return (
    <footer className="ng-footer" id="contact">
      <div className="ng-footer__brand">
        <img src={footerLogo} alt="NovaGen Forward" />
      </div>
      <div className="ng-footer__grid">
        <div className="ng-footer__block">
          <h3>About</h3>
          <a href="#story">Vision</a>
          <a href="#story">Model</a>
          <a href="#portfolio">Products</a>
        </div>

        <div className="ng-footer__block">
          <h3>Legal</h3>
          <p>Terms</p>
          <p>Privacy</p>
          <p>Compliance</p>
        </div>

        <div className="ng-footer__block">
          <h3>Contact</h3>
          <a className="ng-footer__email" href={`mailto:${company.email}`}>
            Email
          </a>
          <p>Twitter</p>
          <a href="https://www.linkedin.com/company/novagen-forward/">
            LinkedIn
          </a>
        </div>
      </div>

      <div className="ng-footer__copyright">
        &copy; {new Date().getFullYear()} NovaGen Forward. All rights reserved.
        <p>
          3D sculpture:{' '}
          <a href="https://zenodo.org/records/10307962">GoMeasure3D</a>
          {' / '}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
          {' / '}Optimized geometry and adapted materials.
        </p>
        <p>
          Building footprints and heights:{' '}
          <a href="https://data.cityofnewyork.us/City-Government/BUILDING/5zhs-2jue">
            NYC Open Data / NYC OTI
          </a>
          . Adapted visualization; facade materials are illustrative.
        </p>
      </div>

      <style>{`
        .ng-footer {
          position: relative;
          z-index: 1;
          isolation: isolate;
          background:
            radial-gradient(ellipse 34% 180px at top left, #020203 0%, rgb(2 2 3 / 65%) 25%, transparent 100%),
            radial-gradient(ellipse 34% 180px at top right, #020203 0%, rgb(2 2 3 / 65%) 25%, transparent 100%),
            var(--foreground);
          color: oklch(0.48 0.075 235);
          padding: 90px max(calc((100vw - var(--page-max)) / 2), 24px) 32px;
        }
        .ng-footer__grid {
          display: grid;
          grid-template-columns: repeat(3, max-content);
          justify-content: end;
          gap: 40px;
          margin-top: -200px;
          width: max-content;
          max-width: 100%;
          margin-left: auto;
        }
        .ng-footer__brand {
          position: relative;
          top: -75px;
          margin-bottom: 64px;
          margin-left: -56px;
        }
        .ng-footer__brand img {
          display: block;
          width: min(210px, 36vw);
          height: auto;
        }
        .ng-footer__block {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
          font-family: var(--font-display);
          font-size: 10px;
          font-weight: 500;
          line-height: 1.5;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .ng-footer__block a {
          color: inherit;
          text-decoration: none;
          transition: color 0.3s ease, transform 0.3s ease;
        }
        .ng-footer__block a:hover {
          color: var(--background);
          transform: translateX(4px);
        }
        .ng-footer__block h3 {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--background);
          margin: 0 0 10px;
        }
        .ng-footer__block p {
          margin: 0;
          color: inherit;
        }
        .ng-footer__email {
          color: inherit;
          text-decoration: none;
        }
        .ng-footer__email:hover {
          color: var(--background);
        }
        .ng-footer__copyright {
          margin-top: 24px;
          font-family: var(--font-display);
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-align: center;
        }

        @media (max-width: 900px) {
          .ng-footer__grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 32px 24px;
            margin-top: -24px;
            margin-left: 0;
            width: auto;
            max-width: none;
          }
          .ng-footer__brand {
            top: -50px;
            margin-left: 0;
          }
        }

        @media (max-width: 640px) {
          .ng-footer {
            padding: 64px 20px 28px;
          }
          .ng-footer__grid {
            grid-template-columns: 1fr 1fr;
            gap: 32px 20px;
            margin-top: -24px;
            margin-left: 0;
            width: auto;
          }
          .ng-footer__brand {
            top: -50px;
            margin-bottom: 46px;
            margin-left: 0;
          }
          .ng-footer__brand img {
            width: min(185px, 58vw);
          }
          .ng-footer__copyright {
            margin-top: 24px;
          }
        }
      `}</style>
    </footer>
  )
}
