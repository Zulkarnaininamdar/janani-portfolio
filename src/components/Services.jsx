import { ArrowUpRight } from 'lucide-react'
import SectionHeading from './ui/SectionHeading'
import Reveal, { Stagger, StaggerItem } from './ui/Reveal'
import Icon from './ui/Icon'
import { scrollToSection } from '../lib/smooth'

const AGE_ICONS = ['baby', 'smile', 'person', 'sun']

/** Services overview: every programme at a glance, transplant support featured first. */
export default function Services({ services }) {
  return (
    <section id="services" className="section section--deep svc">
      <div className="container">
        <div className="svc__head">
          <SectionHeading eyebrow={services.eyebrow} heading={services.heading} />
          <Reveal delay={0.1}>
            <p className="lead text-sand svc__intro">{services.intro}</p>
          </Reveal>
        </div>

        <Stagger className="svc__grid" stagger={0.08}>
          {services.items.map((item) => (
            <StaggerItem key={item.id} className={`svc-card ${item.featured ? 'svc-card--featured' : ''}`}>
              <button type="button" className="svc-card__btn" onClick={() => scrollToSection(item.id)}>
                <span className="svc-card__icon"><Icon name={item.icon} /></span>
                {item.featured && <span className="svc-card__flag">Core service</span>}
                <h3 className="svc-card__title">{item.title}</h3>
                <p className="svc-card__text">{item.text}</p>
                <span className="svc-card__more">
                  Explore <ArrowUpRight size={15} strokeWidth={1.5} />
                </span>
              </button>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="ages">
          <p className="ages__heading">{services.audience.heading}</p>
          <ul className="ages__list">
            {services.audience.groups.map((g, i) => (
              <li key={g}>
                <Icon name={AGE_ICONS[i % AGE_ICONS.length]} size={18} />
                {g}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
