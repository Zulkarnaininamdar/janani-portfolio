import { HeartPulse, ArrowDown } from 'lucide-react'
import SectionHeading from './ui/SectionHeading'
import Reveal, { Stagger, StaggerItem, RevealText } from './ui/Reveal'
import { scrollToSection } from '../lib/smooth'

/** Lettered module list (A, B, C…) used by the wellness programme sections. */
export function ModuleList({ module, tone = 'dark' }) {
  return (
    <div className={`module module--${tone}`}>
      <Reveal className="module__head">
        <span className="module__key">{module.key}</span>
        <h3 className="module__title">{module.title}</h3>
      </Reveal>
      {module.items.length > 0 && (
        <Stagger as="ul" className="module__list" stagger={0.07}>
          {module.items.map((it) => (
            <StaggerItem as="li" key={it}>{it}</StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}

/** 03 — Counselling & Emotional Support, opened by the Heal Your Soul programme overview. */
export default function Counselling({ counselling, programme }) {
  return (
    <section id="counselling" className="section section--dark">
      <div className="container">
        {/* Programme overview: modules A–E */}
        <div className="programme">
          <div className="programme__intro">
            <Reveal y={12}><p className="eyebrow">{programme.eyebrow}</p></Reveal>
            <h2 className="programme__title"><RevealText>{programme.heading}</RevealText></h2>
            <Reveal delay={0.1}><p className="programme__text">{programme.text}</p></Reveal>
          </div>
          <Stagger as="ol" className="programme__modules" stagger={0.08}>
            {programme.modules.map((m) => (
              <StaggerItem as="li" key={m.key}>
                <button type="button" onClick={() => scrollToSection(m.section)} className="programme__module">
                  <span className="programme__key">{m.key}</span>
                  <span className="programme__name">{m.title}</span>
                  <ArrowDown size={16} strokeWidth={1.5} className="programme__arrow" />
                </button>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <div className="block split split--top">
          <div>
            <SectionHeading index="03" eyebrow={counselling.eyebrow} heading={counselling.heading} />
            <Reveal>
              <p className="lead text-sand">{counselling.lead}</p>
            </Reveal>

            <Reveal className="patient-card" delay={0.1}>
              <span className="patient-card__icon"><HeartPulse size={22} strokeWidth={1.5} /></span>
              <div>
                <h3 className="patient-card__title">{counselling.patientSupport.title}</h3>
                <p className="patient-card__text">{counselling.patientSupport.text}</p>
              </div>
            </Reveal>
          </div>

          <ModuleList module={counselling.module} />
        </div>
      </div>
    </section>
  )
}
