import observatorio from '../assets/logos/observatorio.png'
import gobdata from '../assets/logos/gobdata.png'
import clarifii from '../assets/logos/clarifii.png'
import scammyai from '../assets/logos/scammyai.png'
import taasky from '../assets/logos/taasky.png'
import taxconnect from '../assets/logos/taxconnect.png'

export type CategoryId = 'oversight' | 'diligence' | 'labor' | 'fraud' | 'tax'

export type VentureStatus = 'Implemented' | 'Implemented / Developing' | 'MVP'

export interface Category {
  id: CategoryId
  title: string
  description: string
  color: string
}

export interface Venture {
  demoVideo?: string
  challenge: string
  audience: string
  logo: string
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
    id: 'oversight',
    title: 'Public oversight & accountability',
    description:
      'Tools that connect audit institutions, civil society, and citizens through transparent, data-driven governance.',
    color: '#0e7c86',
  },
  {
    id: 'diligence',
    title: 'Financial due diligence',
    description:
      'Verification of companies and counterparties against fragmented registries and risk signals.',
    color: '#6c5ce0',
  },
  {
    id: 'labor',
    title: 'Labor markets',
    description:
      'Connecting workers with vetted, short- and long-term contract opportunities.',
    color: '#c9971e',
  },
  {
    id: 'fraud',
    title: 'Fraud detection',
    description:
      'Protecting everyday users from phishing, scams, and bank fraud over the channels they already use.',
    color: '#e1573f',
  },
  {
    id: 'tax',
    title: 'Tax compliance',
    description:
      'Simplifying registration and compliance for informal and small businesses.',
    color: '#2f9e5b',
  },
]

export function categoryOf(id: CategoryId): Category {
  // categories is a small fixed list defined above, so every id is present.
  return categories.find((c) => c.id === id) as Category
}

export const ventures: Venture[] = [
  {
    id: 'observatorio-ciudadano',
    challenge:
      'Public oversight needs information that institutions and citizens can understand and use together.',
    audience: 'Audit institutions, civil society organizations and citizens.',
    logo: observatorio,
    name: 'Observatorio Ciudadano a la Corte de Cuentas',
    categoryId: 'oversight',
    status: 'Implemented',
    tagline: 'Modernizing public oversight through data analytics',
    description:
      'A technology-enabled oversight platform connecting audit institutions, civil society, and citizens through data-driven accountability, collaborative governance, and transparent public oversight.',
  },
  {
    id: 'gobdata',
    challenge:
      'Public information is spread across sources that can be difficult to find and navigate.',
    audience: 'Citizens, civil society organizations and public institutions.',
    logo: gobdata,
    name: 'GobData',
    categoryId: 'oversight',
    status: 'Implemented',
    tagline: 'Democratizing access to public data',
    description:
      'The first web app in El Salvador and Central America built to democratize access to public data. It drew 500,000 visits in its first week and has since been implemented in Colombia, Mexico, Guatemala, and Honduras.',
  },
  {
    id: 'clarifii',
    challenge:
      'Company records and risk signals are fragmented across registries and jurisdictions.',
    audience:
      'Businesses assessing companies and counterparties in Central America.',
    logo: clarifii,
    name: 'Clarifii',
    categoryId: 'diligence',
    status: 'Implemented / Developing',
    tagline: 'B2B AI due-diligence platform',
    description:
      'Verifies companies and counterparties against fragmented registries, judicial records, and risk signals across Central American markets.',
  },
  {
    id: 'scammyai',
    challenge:
      'Suspicious messages reach people through the same channels they use every day.',
    audience: 'Everyday SMS and WhatsApp users, and financial institutions.',
    logo: scammyai,
    name: 'ScammyAI',
    categoryId: 'fraud',
    status: 'MVP',
    tagline: 'Fraud detection in your pocket',
    description:
      'Detects phishing, scams, and bank fraud over SMS and WhatsApp, with early-stage partnerships underway with financial institutions.',
  },
  {
    id: 'taasky',
    challenge:
      'Companies need vetted workers, while workers need access to flexible contract opportunities.',
    audience: 'Blue-collar workers, employers and workforce partners.',
    logo: taasky,
    name: 'Taasky!',
    categoryId: 'labor',
    status: 'MVP',
    tagline: 'Connecting workers with contract opportunities',
    description:
      'Connects companies with pre-vetted workers for contracts ranging from one day to one year. The MVP is ready, with a pilot underway in El Salvador alongside workforce partners.',
  },
  {
    id: 'taxconnect-ghana',
    demoVideo: `${import.meta.env.BASE_URL}Demo%20TaxConnect%20ghana.mov`,
    challenge:
      'Tax registration and compliance can be difficult for informal and small businesses.',
    audience: 'Informal businesses and small business owners in Ghana.',
    logo: taxconnect,
    name: 'TaxConnect Ghana',
    categoryId: 'tax',
    status: 'MVP',
    tagline: 'World Bank tech-challenge finalist',
    description:
      'Simplifies tax registration and compliance for informal businesses by merging everyday communication tools like chat and WhatsApp with gamified, community-driven engagement — building trust and driving financial inclusion.',
  },
]

export const audiences = [
  'Governments & oversight bodies',
  'Civil society organizations',
  'SMEs & informal businesses',
  'Blue-collar workers',
  'Financial institutions',
  'The silver generation',
]

export const company = {
  email: 'Assistant.1@novagenf.ai',
}
