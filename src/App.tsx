import BlackHole from './components/BlackHole'
import Header from './components/Header'
import Hero from './components/Hero'
import Story from './components/Story'
import Footer from './components/Footer'
import { useCosmicMotion } from './hooks/useCosmicMotion'
import { useAmbientMotion } from './hooks/useAmbientMotion'

export default function App() {
  useCosmicMotion()
  useAmbientMotion()

  return (
    <div className="ng-page">
      <div className="neural-experience">
        <div className="neural-stage" aria-hidden="true">
          <BlackHole />
          <div className="cosmic-vignette" />
        </div>
        <Header />
        <main>
          <Hero />
          <Story />
        </main>
      </div>
      <Footer />
    </div>
  )
}
