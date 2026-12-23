import { t } from '../preferences'
import { company } from '../data/portfolio'

export default function ForwardAIProject() {
  return (
    <article
      className="forward-project"
      aria-labelledby="forward-ai-title"
      id="forward-ai"
    >
      <div className="forward-project-copy">
        <p className="forward-project-label">
          {t(
            'Community development · Civic copilot',
            'Desarrollo comunitario · Asistente cívico',
          )}
        </p>
        <div className="forward-wordmark" aria-label="Forward AI">
          <span aria-hidden="true">»</span> Forward AI
        </div>
        <p className="forward-parent">
          {t(
            'A project of NovaGen Forward.',
            'Un proyecto de NovaGen Forward.',
          )}
        </p>
        <h3 id="forward-ai-title">
          {t('From complaint', 'De la queja')}{' '}
          <span>{t('to campaign.', 'a la campaña.')}</span>
        </h3>
        <p className="forward-statement">
          {t(
            'We hand people power, not paperwork.',
            'Más poder para la gente, menos papeleo.',
          )}
        </p>
        <p className="forward-description">
          {t(
            'A civic copilot that helps residents turn neighborhood problems into filed reports, structured petitions, and board-ready actions.',
            'Un asistente cívico que ayuda a convertir problemas del barrio en reportes formales, peticiones estructuradas y propuestas para las juntas locales.',
          )}
        </p>
        <ul
          className="forward-actions"
          aria-label={t(
            'Ways Forward AI helps residents',
            'Cómo ayuda Forward AI a la comunidad',
          )}
        >
          <li>
            <span>01</span>{' '}
            {t('Report a local problem.', 'Reporta un problema local.')}
          </li>
          <li>
            <span>02</span>{' '}
            {t('Build a clear petition.', 'Prepara una petición clara.')}
          </li>
          <li>
            <span>03</span>{' '}
            {t(
              'Bring your case to the people who can act.',
              'Lleva tu caso a quienes pueden actuar.',
            )}
          </li>
        </ul>
        <a
          className="forward-project-link"
          href={`mailto:${company.email}?subject=Forward%20AI`}
        >
          {t('Build with Forward AI', 'Crea con Forward AI')}{' '}
          <span aria-hidden="true">↗</span>
        </a>
      </div>
      <figure className="forward-project-photo">
        <img
          src={`${import.meta.env.BASE_URL}community-forward.jpeg`}
          alt={t(
            'Neighborhood advocate speaking into a megaphone, from the Forward AI brand guide',
            'Representante vecinal hablando por un megáfono, de la guía de marca de Forward AI',
          )}
          width="1320"
          height="1761"
          loading="lazy"
        />
        <figcaption>
          {t(
            'Community-first. Built together.',
            'La comunidad primero. Construimos juntos.',
          )}
        </figcaption>
      </figure>
    </article>
  )
}
