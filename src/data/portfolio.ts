import { t } from '../preferences'
import observatorio from '../assets/logos/observatorio.png'
import gobdata from '../assets/logos/gobdata.png'
import clarifii from '../assets/logos/clarifii.png'
import scammyai from '../assets/logos/scammyai.png'
import taxconnect from '../assets/logos/taxconnect.png'

export type CategoryId =
  'community' | 'oversight' | 'diligence' | 'labor' | 'fraud' | 'tax'

export type VentureStatus =
  'Implemented' | 'Implemented / Developing' | 'MVP' | 'Flagship product'

export interface Category {
  id: CategoryId
  title: string
  description: string
  color: string
}

export interface Venture {
  screenshots?: {
    src: string
    alt: string
    caption: string
    label: string
    width: number
    height: number
    sourceLabel: string
  }[]
  demoVideo?: string
  challenge: string
  audience: string
  logo: string | null
  id: string
  name: string
  categoryId: CategoryId
  status: VentureStatus
  tagline: string
  description: string
}

// Each focus area keeps one fixed color across the whole site — the same
// hue always means the same domain, in both the focus list and the
// portfolio cards below, so color carries information rather than decoration.
export const categories: Category[] = [
  {
    id: 'community',
    title: t('Community development', 'Desarrollo comunitario'),
    description: t(
      'Co-designing tech-enabled solutions with communities, neighborhoods, and local governments to address local challenges, strengthen civic participation, and turn community priorities into collective action.',
      'Diseñamos con comunidades, barrios y gobiernos locales soluciones tecnológicas que fortalecen la participación cívica y convierten las prioridades locales en acciones colectivas.',
    ),
    color: '#53b8c4',
  },
  {
    id: 'oversight',
    title: t(
      'Public oversight & accountability',
      'Supervisión pública y rendición de cuentas',
    ),
    description: t(
      'Tools that connect audit institutions, civil society, and citizens through transparent, data-driven governance.',
      'Herramientas que conectan a entidades fiscalizadoras, sociedad civil y ciudadanía mediante una gestión transparente basada en datos.',
    ),
    color: '#0e7c86',
  },
  {
    id: 'diligence',
    title: t('Financial due diligence', 'Evaluación financiera'),
    description: t(
      'Verification of companies and counterparties against fragmented registries and risk signals.',
      'Verificación de empresas y contrapartes mediante registros dispersos y señales de riesgo.',
    ),
    color: '#6c5ce0',
  },
  {
    id: 'labor',
    title: t('Labor markets', 'Mercado laboral'),
    description: t(
      'Connecting workers with vetted, short- and long-term contract opportunities.',
      'Conectamos a trabajadores con oportunidades de contratación verificadas a corto y largo plazo.',
    ),
    color: '#c9971e',
  },
  {
    id: 'fraud',
    title: t('Fraud detection', 'Detección de fraude'),
    description: t(
      'Protecting everyday users from phishing, scams, and bank fraud over the channels they already use.',
      'Protegemos a las personas de la suplantación de identidad, las estafas y el fraude bancario en los canales que ya utilizan.',
    ),
    color: '#e1573f',
  },
  {
    id: 'tax',
    title: t('Tax compliance', 'Cumplimiento fiscal'),
    description: t(
      'Simplifying registration and compliance for informal and small businesses.',
      'Simplificamos el registro y las obligaciones fiscales de pequeños negocios y empresas informales.',
    ),
    color: '#2f9e5b',
  },
]

export function categoryOf(id: CategoryId): Category {
  // categories is a small fixed list defined above, so every id is present.
  return categories.find((c) => c.id === id) as Category
}

export const ventures: Venture[] = [
  {
    id: 'forward-ai',
    challenge: t(
      'Residents need a clear path from a neighborhood problem to the people equipped to fix it.',
      'Los vecinos necesitan saber cómo llevar los problemas del barrio a quienes pueden resolverlos.',
    ),
    audience: t(
      'Residents, neighborhood groups, and civic communities.',
      'Residentes, grupos vecinales y comunidades cívicas.',
    ),
    logo: null,
    name: 'Forward AI',
    categoryId: 'community',
    status: 'Flagship product',
    tagline: t('From complaint to campaign.', 'De la queja a la campaña.'),
    description: t(
      'A civic copilot that turns localized grievances into filed reports, structured petitions, and board-ready actions. A project of NovaGen Forward.',
      'Un asistente cívico que transforma problemas locales en reportes, peticiones y propuestas para juntas locales. Un proyecto de NovaGen Forward.',
    ),
  },
  {
    id: 'observatorio-ciudadano',
    challenge: t(
      'Public oversight needs information that institutions and citizens can understand and use together.',
      'La supervisión pública requiere información que instituciones y ciudadanía puedan comprender y utilizar en conjunto.',
    ),
    audience: t(
      'Audit institutions, civil society organizations and citizens.',
      'Entidades fiscalizadoras, organizaciones civiles y ciudadanía.',
    ),
    logo: observatorio,
    name: 'Observatorio Ciudadano a la Corte de Cuentas',
    categoryId: 'oversight',
    status: 'Implemented',
    tagline: t(
      'Modernizing public oversight through data analytics',
      'Modernización de la supervisión pública mediante análisis de datos',
    ),
    description: t(
      'A technology-enabled oversight platform connecting audit institutions, civil society, and citizens through data-driven accountability, collaborative governance, and transparent public oversight.',
      'Una plataforma que conecta a entidades fiscalizadoras, sociedad civil y ciudadanía para promover la transparencia y la rendición de cuentas con datos.',
    ),
  },
  {
    id: 'gobdata',
    challenge: t(
      'Public information is spread across sources that can be difficult to find and navigate.',
      'La información pública está dispersa entre fuentes difíciles de localizar y consultar.',
    ),
    audience: t(
      'Citizens, civil society organizations and public institutions.',
      'Ciudadanía, organizaciones de la sociedad civil e instituciones públicas.',
    ),
    logo: gobdata,
    name: 'GobData',
    categoryId: 'oversight',
    status: 'Implemented',
    tagline: t(
      'Democratizing access to public data',
      'Acceso democrático a los datos públicos',
    ),
    description: t(
      'The first web app in El Salvador and Central America built to democratize access to public data. It drew 500,000 visits in its first week and has since been implemented in Colombia, Mexico, Guatemala, and Honduras.',
      'La primera aplicación web de El Salvador y Centroamérica creada para democratizar el acceso a los datos públicos. Recibió 500 000 visitas en su primera semana y se implementó también en Colombia, México, Guatemala y Honduras.',
    ),
  },
  {
    id: 'clarifii',
    screenshots: [
      {
        src: `${import.meta.env.BASE_URL}clarifii-overview.webp`,
        alt: t(
          'Clarifii profile showing registry information and sources',
          'Perfil de Clarifii con datos registrales y fuentes',
        ),
        caption: t(
          'Registry information and sources in one profile',
          'Datos y fuentes en un solo perfil',
        ),
        label: t('Overview', 'Vista general'),
        width: 1440,
        height: 900,
        sourceLabel: t(
          'Captured from the product demo',
          'Captura de la demostración',
        ),
      },
    ],
    demoVideo: `${import.meta.env.BASE_URL}clarifii-demo.mp4`,
    challenge: t(
      'Company records and risk signals are fragmented across registries and jurisdictions.',
      'Los registros empresariales y las señales de riesgo se reparten entre distintos registros y jurisdicciones.',
    ),
    audience: t(
      'Businesses assessing companies and counterparties in Central America.',
      'Empresas que evalúan compañías y contrapartes en Centroamérica.',
    ),
    logo: clarifii,
    name: 'Clarifii',
    categoryId: 'diligence',
    status: 'Implemented / Developing',
    tagline: t(
      'B2B AI due-diligence platform',
      'Plataforma B2B de evaluación con IA',
    ),
    description: t(
      'Verifies companies and counterparties against fragmented registries, judicial records, and risk signals across Central American markets.',
      'Verifica empresas y contrapartes con registros dispersos, expedientes judiciales y señales de riesgo en mercados centroamericanos.',
    ),
  },
  {
    id: 'scammyai',
    challenge: t(
      'Suspicious messages reach people through the same channels they use every day.',
      'Los mensajes sospechosos llegan por los mismos canales que las personas usan a diario.',
    ),
    audience: t(
      'Everyday SMS and WhatsApp users, and financial institutions.',
      'Usuarios de SMS y WhatsApp e instituciones financieras.',
    ),
    logo: scammyai,
    name: 'ScammyAI',
    categoryId: 'fraud',
    status: 'MVP',
    tagline: t(
      'Fraud detection in your pocket',
      'Detección de fraude en tu bolsillo',
    ),
    description: t(
      'Detects phishing, scams, and bank fraud over SMS and WhatsApp, with early-stage partnerships underway with financial institutions.',
      'Detecta suplantaciones, estafas y fraude bancario por SMS y WhatsApp. Hay colaboraciones en fase inicial con instituciones financieras.',
    ),
  },
  {
    id: 'taxconnect-ghana',
    screenshots: [
      {
        src: `${import.meta.env.BASE_URL}taxconnect-overview.webp`,
        alt: t(
          'TaxConnect Ghana chat demo offering registration, tax return and tax questions',
          'Demo del chat de TaxConnect Ghana con registro, declaración y consultas fiscales',
        ),
        caption: t(
          'A familiar chat interface for tax services',
          'Un chat familiar para servicios fiscales',
        ),
        label: t('Overview', 'Vista general'),
        width: 1280,
        height: 2541,
        sourceLabel: t(
          'Captured from the product demo',
          'Captura de la demostración',
        ),
      },
      {
        src: `${import.meta.env.BASE_URL}taxconnect-workflow.webp`,
        alt: t(
          'TaxConnect Ghana demo classifying a small business from its description',
          'Demo de TaxConnect Ghana que clasifica un pequeño negocio a partir de su descripción',
        ),
        caption: t(
          'From a business description to a suggested classification',
          'De la descripción del negocio a una clasificación sugerida',
        ),
        label: t('Workflow', 'Proceso'),
        width: 1280,
        height: 2541,
        sourceLabel: t(
          'Captured from the product demo',
          'Captura de la demostración',
        ),
      },
    ],
    demoVideo: `${import.meta.env.BASE_URL}taxconnect-ghana-demo.mp4`,
    challenge: t(
      'Tax registration and compliance can be difficult for informal and small businesses.',
      'El registro y las obligaciones fiscales pueden ser difíciles para negocios informales y pequeñas empresas.',
    ),
    audience: t(
      'Informal businesses and small business owners in Ghana.',
      'Negocios informales y pequeños empresarios en Ghana.',
    ),
    logo: taxconnect,
    name: 'TaxConnect Ghana',
    categoryId: 'tax',
    status: 'MVP',
    tagline: t(
      'World Bank tech-challenge finalist',
      'Finalista del desafío tecnológico del Banco Mundial',
    ),
    description: t(
      'Simplifies tax registration and compliance for informal businesses by merging everyday communication tools like chat and WhatsApp with gamified, community-driven engagement — building trust and driving financial inclusion.',
      'Simplifica el registro y el cumplimiento fiscal con chat, WhatsApp y actividades comunitarias con dinámicas de juego que fomentan la confianza y la inclusión financiera.',
    ),
  },
]

export const audiences = [
  t('Governments & oversight bodies', 'Gobiernos y organismos de control'),
  t('Civil society organizations', 'Organizaciones de la sociedad civil'),
  t('SMEs & informal businesses', 'Pymes y negocios informales'),
  t('Blue-collar workers', 'Trabajadores de oficios'),
  t('Financial institutions', 'Instituciones financieras'),
  t('The silver generation', 'Personas mayores'),
]

export const company = {
  email: 'Assistant.1@novagenf.ai',
}

export function stageLabel(status: VentureStatus) {
  switch (status) {
    case 'Flagship product':
      return t(status, 'Producto principal')
    case 'Implemented':
      return t(status, 'Implementado')
    case 'Implemented / Developing':
      return t(status, 'Implementado / En desarrollo')
    default:
      return t(status, 'PMV')
  }
}
