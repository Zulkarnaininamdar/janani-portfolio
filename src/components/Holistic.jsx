import SectionHeading from './ui/SectionHeading'
import Reveal, { Stagger, StaggerItem } from './ui/Reveal'

/** 05 — Holistic Living: programme modules C, D and E as three panels. */
export default function Holistic({ holistic }) {
  return (
    <section id="holistic" className="section section--deep">
      <div className="container">
        <div className="holi__head">
          <SectionHeading index="05" eyebrow={holistic.eyebrow} heading={holistic.heading} />
          <Reveal delay={0.1}>
            <p className="lead text-sand">{holistic.lead}</p>
          </Reveal>
        </div>

        <Stagger className="holi__grid" stagger={0.12}>
          {holistic.modules.map((m) => (
            <StaggerItem key={m.key} className={`holi-card ${m.items.length === 0 ? 'holi-card--solo' : ''}`}>
              <span className="holi-card__key">{m.key}</span>
              <h3 className="holi-card__title">{m.title}</h3>
              {m.items.length > 0 && (
                <ul className="holi-card__list">
                  {m.items.map((it) => <li key={it}>{it}</li>)}
                </ul>
              )}
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
