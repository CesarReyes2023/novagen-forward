import { t } from '../preferences'
import { useEffect, useState } from 'react'
import { company } from '../data/portfolio'
import BrandMark from './BrandMark'

export default function SiteFooter() {
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 3200)
    return () => window.clearTimeout(timer)
  }, [message])
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(company.email)
      setMessage(t('Email copied', 'Correo copiado'))
    } catch {
      setMessage(
        t(
          'Select the email address to copy it.',
          'Selecciona el correo para copiarlo.',
        ),
      )
    }
  }
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-panel site-panel">
          <div className="footer-horizon">
            <span aria-hidden="true">NovaGen</span>
            <a href={'mailto:' + company.email}>
              {t('Start a conversation', 'Conversemos')} ↗
            </a>
          </div>
          <div className="footer-grid">
            <div className="footer-identity">
              <a
                className="brand"
                href="#top"
                aria-label={t(
                  'NovaGen Forward home',
                  'Inicio de NovaGen Forward',
                )}
              >
                <BrandMark />
              </a>
              <p>
                {t('Built for the Global Majority.', 'Para la mayoría global.')}
              </p>
              <span>
                {t(
                  'Technology, data and applied AI for real-world challenges.',
                  'Tecnología, datos e IA aplicada a retos reales.',
                )}
              </span>
            </div>
            <nav
              className="footer-navigation"
              aria-label={t(
                'Footer navigation',
                'Navegación del pie de página',
              )}
            >
              <h2>{t('Explore', 'Explora')}</h2>
              <a href="#model">{t('Our approach', 'Nuestro enfoque')}</a>
              <a href="#focus">{t('Focus areas', 'Áreas de trabajo')}</a>
              <a href="#portfolio">
                {t('Our solutions', 'Nuestras soluciones')}
              </a>
              <a href="#presence">{t('Our reach', 'Nuestro alcance')}</a>
            </nav>
            <div className="footer-contact">
              <h2>{t('Let’s build together', 'Creemos juntos')}</h2>
              <div className="email-tools">
                <a href={`mailto:${company.email}`}>{company.email}</a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={t('Copy email address', 'Copiar correo')}
                  title={t('Copy email address', 'Copiar correo')}
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <rect x="8" y="8" width="13" height="13" rx="3" />
                    <path d="M15 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2" />
                  </svg>
                </button>
              </div>
              <span role="status">{message}</span>
              <p>{t('New York City', 'Nueva York')}</p>
              <span>
                {t(
                  'Connecting Latin America and Ghana.',
                  'Conectamos América Latina y Ghana.',
                )}
              </span>
            </div>
          </div>
          <div className="footer-bottom">
            <small>
              © {new Date().getFullYear()}{' '}
              {t(
                'NovaGen Forward. All rights reserved.',
                'NovaGen Forward. Todos los derechos reservados.',
              )}
            </small>
            <a href="#top">
              {t('Back to top', 'Volver arriba')}{' '}
              <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
