import { t } from '../preferences'
export const places = [
  {
    name: 'El Salvador',
    lon: -89.2,
    lat: 13.7,
    ids: ['observatorio-ciudadano', 'gobdata'],
    note: t(
      'GobData drew 500,000 visits in its first week. The Observatorio connects citizens with public oversight.',
      'GobData recibió 500 000 visitas en su primera semana. El Observatorio acerca la fiscalización a la ciudadanía.',
    ),
  },
  { name: t('Mexico', 'México'), lon: -99.1, lat: 19.4, ids: ['gobdata'] },
  { name: 'Guatemala', lon: -90.5, lat: 14.6, ids: ['gobdata'] },
  { name: 'Honduras', lon: -87.2, lat: 14.1, ids: ['gobdata'] },
  { name: 'Colombia', lon: -74.1, lat: 4.7, ids: ['gobdata'] },
  {
    name: 'Ghana',
    lon: -0.2,
    lat: 5.6,
    ids: ['taxconnect-ghana'],
    note: t(
      'A World Bank tech-challenge finalist, this prototype guides small businesses through tax registration in a chat.',
      'Este prototipo, finalista del desafío tecnológico del Banco Mundial, guía a pequeños negocios en el registro fiscal por chat.',
    ),
  },
]
export const headquarters = {
  name: 'USA - NYC',
  lon: -74.006,
  lat: 40.713,
  ids: [] as string[],
  note: t(
    'NovaGen Forward is based in New York City, United States.',
    'La sede de NovaGen Forward está en la ciudad de Nueva York, Estados Unidos.',
  ),
}
export const locations = [headquarters, ...places]

// Shared camera requests and screen coordinates avoid React updates on every frame.
export const atlas = {
  open: false,
  selected: -1,
  longitude: -0.42,
  latitude: 0.24,
  zoom: 1,
  bounds: new DOMRect(),
  markers: locations.map(() => ({ x: 0, y: 0, visible: false })),
}
export const refreshAtlas = () =>
  window.dispatchEvent(new Event('mountain-active'))
