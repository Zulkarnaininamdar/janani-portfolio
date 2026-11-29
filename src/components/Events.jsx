import ArchFrame from './ui/ArchFrame'
import SectionHeading from './ui/SectionHeading'
import Reveal, { Stagger, StaggerItem } from './ui/Reveal'
import Icon from './ui/Icon'

/** 07 — Events & Workshops. The photo gallery follows as part of this chapter. */
export default function Events({ events }) {
  return (
    <section id="events" className="section section--light">
      <div className="container">
        <div className="split">
          <div>
            <SectionHeading index="07" eyebrow={events.eyebrow} heading={events.heading} light />
            <Reveal>
              <p className="lead text-plum">{events.lead}</p>
            </Reveal>
            <Stagger as="ul" className="ev__list" stagger={0.08}>
              {events.items.map((e) => (
                <StaggerItem as="li" key={e.title} className="ev__item">
                  <span className="ev__icon"><Icon name={e.icon} size={20} /></span>
                  <span className="ev__title">{e.title}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <div className="split__media">
            <ArchFrame
              src={`/images/${events.image}`}
              alt={events.imageAlt}
              size={480}
              light
              caption={events.imageCaption}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
