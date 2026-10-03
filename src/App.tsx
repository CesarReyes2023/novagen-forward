import ScrollVideo from './components/ScrollVideo'
import Header from './components/Header'
import Hero from './components/Hero'
import Story from './components/Story'
import Footer from './components/Footer'
import { useAmbientMotion } from './hooks/useAmbientMotion'

export default function App() {
  useAmbientMotion()

  return (
    <div className="ng-page">
      <div className="neural-experience neural-experience--video">
        <div className="neural-stage" aria-hidden="true">
          <ScrollVideo />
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
