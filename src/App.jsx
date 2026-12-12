import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { MotionConfig, AnimatePresence } from 'framer-motion'
import content from './content/content.json'
import Intro, { INTRO_DURATION } from './components/Intro'
import Nav from './components/Nav'
import ScrollProgress from './components/ui/ScrollProgress'
import FloatingDock from './components/ui/FloatingDock'
import Hero from './components/Hero'
import Services from './components/Services'
import About from './components/About'
import Journey from './components/Journey'
import Dance from './components/Dance'
import Counselling from './components/Counselling'
import Meditation from './components/Meditation'
import Holistic from './components/Holistic'
import Transplant from './components/Transplant'
import Events from './components/Events'
import SecondLife from './components/SecondLife'
import Mission from './components/Mission'
import Gallery from './components/Gallery'
import Collaborate from './components/Collaborate'
import Footer from './components/Footer'
import FullStory from './pages/FullStory'
import AwarenessSpeech from './pages/AwarenessSpeech'
import VolunteerStatement from './pages/VolunteerStatement'
import { initSmoothScroll, scrollToTop } from './lib/smooth'

const Admin = lazy(() => import('./pages/Admin'))

// Show the opening curtain once per browser session, and never to reduced-motion visitors.
function shouldShowIntro() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    if (sessionStorage.getItem('jp-intro-seen')) return false
    sessionStorage.setItem('jp-intro-seen', '1')
  } catch {
    // storage unavailable: still show it
  }
  return true
}

// Decide once per page load (StrictMode runs state initialisers twice).
let introPending
function takeIntro() {
  if (introPending === undefined) introPending = shouldShowIntro()
  return introPending
}

function MainPage() {
  const [showIntro, setShowIntro] = useState(takeIntro)
  const [startDelay] = useState(() => (showIntro ? INTRO_DURATION - 0.6 : 0))
  const finishIntro = useCallback(() => { introPending = false; setShowIntro(false) }, [])

  return (
    <>
      <AnimatePresence>
        {showIntro && (
          <Intro
            key="intro"
            name={content.brand.name}
            kicker={`${content.person.name} · ${content.brand.tagline}`}
            onDone={finishIntro}
          />
        )}
      </AnimatePresence>
      <ScrollProgress />
      <a href="#services" className="skip-link">Skip to content</a>
      <Nav nav={content.nav} personName={content.person.name} brandName={content.brand.name} startDelay={startDelay} />
      <main>
        <Hero
          person={content.person}
          brand={content.brand}
          services={content.services.items}
          startDelay={startDelay}
        />
        <Services services={content.services} />

        {/* 01 About Me — with her life story */}
        <About about={content.about} />
        <Journey journey={content.journey} />

        {/* 02–05 Services & the Heal Your Soul programme */}
        <Dance dance={content.dance} />
        <Counselling counselling={content.counselling} programme={content.programme} />
        <Meditation meditation={content.meditation} />
        <Holistic holistic={content.holistic} />

        {/* 06 Transplant support: services, lived experience, ambassador mission */}
        <Transplant transplant={content.transplant} contact={content.collaborate.contact} />
        <SecondLife data={content.secondLife} />
        <Mission mission={content.mission} />

        {/* 07 Events & workshops, with the photo gallery */}
        <Events events={content.events} />
        <Gallery gallery={content.gallery} />

        {/* 08 Contact & connect */}
        <Collaborate collaborate={content.collaborate} personName={content.person.name} />
      </main>
      <Footer footer={content.footer} contact={content.collaborate.contact} personName={content.person.name} />
    </>
  )
}

function ScrollReset() {
  const { pathname } = useLocation()
  useEffect(() => { scrollToTop({ immediate: true }) }, [pathname])
  return null
}

// Floating call/email buttons are for visitors, not the admin panel.
function VisitorDock() {
  const { pathname } = useLocation()
  return pathname === '/admin' ? null : <FloatingDock contact={content.collaborate.contact} />
}

export default function App() {
  useEffect(() => initSmoothScroll(), [])

  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <ScrollReset />
        <VisitorDock />
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/story" element={<FullStory />} />
          <Route path="/speech" element={<AwarenessSpeech />} />
          <Route path="/volunteer" element={<VolunteerStatement />} />
          <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
        </Routes>
      </HashRouter>
    </MotionConfig>
  )
}
