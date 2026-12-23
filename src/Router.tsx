import {lazy,Suspense,useSyncExternalStore} from 'react'
import { ventures } from './data/portfolio'
import { t } from './preferences'
const App = lazy(() => import('./App'))
const ProjectPage = lazy(() => import('./components/ProjectPage'))
function subscribe(update: () => void) {
  window.addEventListener('hashchange', update)
  return () => window.removeEventListener('hashchange', update)
}
export default function Router() {
  const v = useSyncExternalStore(subscribe, () =>
    ventures.find((v) => location.hash === '#project/' + v.id),
  )
  return (
    <Suspense
      fallback={
        <div className="scene-status" role="status">
          {t('Loading…', 'Cargando…')}
        </div>
      }
    >
      {v ? <ProjectPage key={v.id} venture={v} /> : <App />}
    </Suspense>
  )
}
