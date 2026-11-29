import ArchFrame from './ui/ArchFrame'
import SectionHeading from './ui/SectionHeading'
import Reveal, { Stagger, StaggerItem } from './ui/Reveal'

/** 02 — Soulful Dance: a short, non-technical overview of the Bharatanatyam programmes. */
export default function Dance({ dance }) {
  return (
    <section id="dance" className="section section--light">
      <div className="container">
        <div className="split">
          <div className="split__media">
            <ArchFrame src={`/images/${dance.image}`} alt={dance.imageAlt} size={380} shape="arch" light />
          </div>

          <div>
            <SectionHeading index="02" eyebrow={dance.eyebrow} heading={dance.heading} light />
            <Reveal>
              <p className="lead text-plum">{dance.lead}</p>
            </Reveal>

            <Reveal className="prog">
              <p className="eyebrow prog__label">{dance.programmes.heading}</p>
            </Reveal>
            <Stagger className="prog__grid" stagger={0.1}>
              {dance.programmes.items.map((p) => (
                <StaggerItem key={p.title} className="prog__card">
                  <h3 className="prog__title">{p.title}</h3>
                  <p className="prog__text">{p.text}</p>
                </StaggerItem>
              ))}
            </Stagger>

            <Stagger as="ul" className="chips" stagger={0.05}>
              {dance.offerings.map((o) => (
                <StaggerItem as="li" key={o} className="chip">{o}</StaggerItem>
              ))}
            </Stagger>

            <Reveal>
              <blockquote className="quote dance__quote">&ldquo;{dance.quote}&rdquo;</blockquote>
            </Reveal>
          </div>
        </div>

        <div className="block dance-guru">
          <ArchFrame src={`/images/${dance.guru.image}`} alt={dance.guru.imageAlt} size={560} light />
          <Reveal delay={0.2} className="dance-guru__label">{dance.guru.label}</Reveal>
        </div>
      </div>
    </section>
  )
}
