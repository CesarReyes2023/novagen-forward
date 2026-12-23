import React from 'react'
import ReactDOM from 'react-dom/client'
import Router from './Router'
import '@fontsource-variable/orbitron'
import './styles/mountain.css'
import './styles/refinement.css'
import './styles/portfolio.css'
import './styles/scene-status.css'
import './styles/brand.css'
import './styles/site-shell.css'
import './styles/forward-project.css'
import './styles/experience.css'
import './styles/showcase.css'
import './styles/evolution.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <Router />
  </React.StrictMode>,
)
