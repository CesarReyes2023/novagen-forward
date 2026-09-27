export type CategoryId = 'oversight' | 'diligence' | 'labor' | 'fraud' | 'tax'

export type VentureStatus = 'Implemented' | 'Implemented / Developing' | 'MVP'

export interface Category {
  id: CategoryId
  title: string
  description: string
  color: string
}

export interface Venture {
  id: string
  name: string
  categoryId: CategoryId
  status: VentureStatus
  tagline: string
  description: string
  note?: string
  logo: string
  logoAlt: string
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

// Logos are imported where used so Vite can hash/bundle them.
import observatorio from '../assets/logos/observatorio.png'
import gobdata from '../assets/logos/gobdata.png'
import clarifii from '../assets/logos/clarifii.png'
import taasky from '../assets/logos/taasky.png'
import scammyai from '../assets/logos/scammyai.png'
import taxconnect from '../assets/logos/taxconnect.png'

export const ventures: Venture[] = [
  {
    id: 'observatorio-ciudadano',
    name: 'Observatorio Ciudadano a la Corte de Cuentas',
    categoryId: 'oversight',
    status: 'Implemented',
    tagline: 'Modernizing public oversight through data analytics',
    description:
      'A technology-enabled oversight platform connecting audit institutions, civil society, and citizens through data-driven accountability, collaborative governance, and transparent public oversight.',
    note: 'Built as a joint venture with a non-profit partner.',
    logo: observatorio,
    logoAlt: 'Observatorio Ciudadano a la Corte de Cuentas logo',
  },
  {
    id: 'gobdata',
    name: 'GobData',
    categoryId: 'oversight',
    status: 'Implemented',
    tagline: 'Democratizing access to public data',
    description:
      'The first web app in El Salvador and Central America built to democratize access to public data. It drew 500,000 visits in its first week and has since been implemented in Colombia, Mexico, Guatemala, and Honduras.',
    note: 'Also a joint effort with a non-profit partner.',
    logo: gobdata,
    logoAlt: 'GobData logo',
  },
  {
    id: 'clarifii',
    name: 'Clarifii',
    categoryId: 'diligence',
    status: 'Implemented / Developing',
    tagline: 'B2B AI due-diligence platform',
    description:
      'Verifies companies and counterparties against fragmented registries, judicial records, and risk signals across Central American markets.',
    logo: clarifii,
    logoAlt: 'Clarifii logo',
  },
  {
    id: 'scammyai',
    name: 'ScammyAI',
    categoryId: 'fraud',
    status: 'MVP',
    tagline: 'Fraud detection in your pocket',
    description:
      'Detects phishing, scams, and bank fraud over SMS and WhatsApp, with early-stage partnerships underway with financial institutions.',
    logo: scammyai,
    logoAlt: 'ScammyAI logo',
  },
  {
    id: 'taasky',
    name: 'Taasky!',
    categoryId: 'labor',
    status: 'MVP',
    tagline: 'Tinder + Uber for blue-collar work',
    description:
      'Connects companies with pre-vetted workers for contracts ranging from one day to one year. The MVP is ready, with a pilot underway in El Salvador alongside workforce partners.',
    logo: taasky,
    logoAlt: 'Taasky! logo',
  },
  {
    id: 'taxconnect-ghana',
    name: 'TaxConnect Ghana',
    categoryId: 'tax',
    status: 'MVP',
    tagline: 'World Bank tech-challenge finalist',
    description:
      'Simplifies tax registration and compliance for informal businesses by merging everyday communication tools like chat and WhatsApp with gamified, community-driven engagement — building trust and driving financial inclusion.',
    logo: taxconnect,
    logoAlt: 'TaxConnect Ghana logo',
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
  name: 'NovaGen Forward',
  thesis:
    'NovaGen Forward is an innovation tech lab that designs and builds technology solutions for communities, governments, and the silver generation — combining civic technology, data visualization, and applied AI to make complex public and institutional processes simple and accessible.',
  whatItDoes:
    'We incubate, develop, and ship venture-style products across public oversight and accountability, financial due diligence, labor markets, fraud detection, and tax compliance — most originating in Central America as pilot programs before extending internationally.',
  valueProp:
    'We turn complex, fragmented public and institutional data into simple tools that citizens, workers, small businesses, and financial institutions can actually use.',
  locations: ['New York City, United States', 'El Salvador'],
  email: 'Assistant.1@novagenf.ai',
}
