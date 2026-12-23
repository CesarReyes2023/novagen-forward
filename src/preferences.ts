function saved(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
export function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Private mode */
  }
}
export const es =
  (new URLSearchParams(location.search).get('lang') ?? saved('language')) ===
  'es'
export function t(en: string, spanish: string) {
  return es ? spanish : en
}
document.documentElement.lang = t('en', 'es')
if (es) {
  document.title = 'NovaGen Forward | Tecnología para la mayoría global'
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      'content',
      'Tecnología, datos e IA aplicada para la mayoría global. Descubre los proyectos que desarrollamos junto a comunidades, empresas y gobiernos.',
    )
}
export const qualities = ['auto', 'high', '4k', 'eco'] as const
export type Quality = (typeof qualities)[number]
export let quality: Quality =
  qualities.find((q) => q === saved('graphics')) ?? 'auto'
document.documentElement.dataset.quality = quality
export function setQuality(q: Quality) {
  quality = q
  remember('graphics', q)
  document.documentElement.dataset.quality = q
  window.dispatchEvent(new Event('graphics-change'))
}
