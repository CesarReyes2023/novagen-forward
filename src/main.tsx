import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

// Self-hosted fonts, Latin subset only (no external requests at runtime).
// Jost stands in for Century Gothic (a commercial Monotype font we can't
// redistribute) — same geometric-sans character, open license.
// Josefin Sans is used as-is; it's genuinely open-source already.
import '@fontsource/jost/latin-400.css'
import '@fontsource/jost/latin-500.css'
import '@fontsource/jost/latin-600.css'
import '@fontsource/jost/latin-700.css'
import '@fontsource/josefin-sans/latin-300.css'
import '@fontsource/josefin-sans/latin-400.css'

import './styles/global.css'
import './styles/experience.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
