import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import BreathingGuide from './ui/BreathingGuide'
import { ModuleList } from './Counselling'

/** 04 — Breath & Meditation, with a small guided-breathing exercise. */
export default function Meditation({ meditation }) {
  return (
    <section id="meditation" className="section section--light">
      <div className="container">
        <div className="split split--rev">
          <div className="split__media">
            <Reveal><BreathingGuide labels={meditation.breathing} /></Reveal>
          </div>
          <div>
            <SectionHeading index="04" eyebrow={meditation.eyebrow} heading={meditation.heading} light />
            <Reveal>
              <p className="lead text-plum">{meditation.lead}</p>
            </Reveal>
            <ModuleList module={meditation.module} tone="light" />
          </div>
        </div>
      </div>
    </section>
  )
}
