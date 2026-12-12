import { ArrowUp } from 'lucide-react'
import Reveal, { RevealText } from './ui/Reveal'
import ContactDetails from './ContactDetails'
import { scrollToTop } from '../lib/smooth'

export default function Footer({ footer, contact = {}, personName }) {
  const hasContact = contact.phone && contact.email

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div>
            <p className="footer__line">
              <RevealText stagger={0.05}>{footer.line}</RevealText>
            </p>
            {footer.pillars && (
              <Reveal delay={0.2}>
                <p className="footer__pillars">{footer.pillars.join(' | ')}</p>
              </Reveal>
            )}
          </div>
          <button
            className="footer__top-btn"
            onClick={() => scrollToTop()}
            aria-label="Back to top"
          >
            <ArrowUp size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* Logo left · contact right */}
        <div className="footer__main">
          <Reveal className="footer__logo-wrap">
            <img
              className="footer__logo footer__logo--stacked"
              src="/images/brand/logo-stacked.jpg"
              alt="Heal Your Soul logo"
              width="934"
              height="905"
              loading="lazy"
            />
          </Reveal>

          {hasContact && (
            <div className="footer__contact-col">
              <Reveal y={12}>
                <span className="eyebrow">Contact</span>
              </Reveal>
              <ContactDetails contact={contact} name={personName} tone="dark" />
            </div>
          )}
        </div>

        <Reveal className="footer__bottom">
          <p className="footer__mission">{footer.mission}</p>
          <p className="footer__copy">{footer.copyright}</p>
        </Reveal>

        <p className="footer__credit">
          Crafted with <span role="img" aria-label="love">💜</span> by{' '}
          <a href="https://codlixtech.in" target="_blank" rel="noopener">Codlix Technologies</a>
        </p>
      </div>
    </footer>
  )
}
