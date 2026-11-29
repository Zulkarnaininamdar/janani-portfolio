import { Link } from 'react-router-dom'
import { Check, ArrowUpRight } from 'lucide-react'
import SectionHeading from './ui/SectionHeading'
import Reveal, { Stagger, StaggerItem } from './ui/Reveal'
import Icon from './ui/Icon'
import { CountUp } from './ui/ScrollFx'

/** 06 — Transplant Support & Organ Donation Awareness (core service). */
export default function Transplant({ transplant }) {
  return (
    <section id="transplant" className="section section--light tx">
      <div className="container">
        <div className="tx__head">
          <SectionHeading index="06" eyebrow={transplant.eyebrow} heading={transplant.heading} light />
          <Reveal delay={0.1}>
            <p className="lead text-plum">{transplant.lead}</p>
          </Reveal>
        </div>

        {/* Two core roles */}
        <Stagger className="tx__focus" stagger={0.14}>
          {transplant.focus.map((f) => (
            <StaggerItem key={f.title} className="tx-role">
              <span className="tx-role__icon"><Icon name={f.icon} size={26} /></span>
              <h3 className="tx-role__title">{f.title}</h3>
              <p className="tx-role__text">{f.text}</p>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="block tx__grid">
          {/* Services */}
          <div>
            <Reveal><p className="eyebrow tx__label">How I can help</p></Reveal>
            <Stagger as="ul" className="tx__services" stagger={0.07}>
              {transplant.services.map((s) => (
                <StaggerItem as="li" key={s}>
                  <span className="tx__tick"><Check size={14} strokeWidth={2.25} /></span>
                  {s}
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          {/* Lived experience */}
          <Reveal className="tx-lived" delay={0.1}>
            <p className="eyebrow tx-lived__label">{transplant.lived.label}</p>
            <p className="tx-lived__text">{transplant.lived.text}</p>
            <div className="tx-lived__stats">
              {transplant.lived.stats.map((s) => (
                <div key={s.label} className="tx-lived__stat">
                  <span className="tx-lived__value"><CountUp value={s.value} /></span>
                  <span className="tx-lived__stat-label">{s.label}</span>
                </div>
              ))}
            </div>
            <Link to="/story" className="text-link tx-lived__link">
              Read Her Full Story <ArrowUpRight size={14} strokeWidth={1.75} />
            </Link>
          </Reveal>
        </div>

        <Reveal>
          <p className="tx__disclaimer">{transplant.disclaimer}</p>
        </Reveal>
      </div>
    </section>
  )
}
