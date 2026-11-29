import { useState } from 'react'
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent } from 'framer-motion'
import { ArrowUp, Phone, Mail } from 'lucide-react'
import { scrollToTop } from '../../lib/smooth'
import { EASE } from './Reveal'

const R = 26

/**
 * Floating actions, bottom-right: Call and Email Janani (always available),
 * with the back-to-top arrow beneath them once the visitor scrolls past the hero.
 * The arrow's ring fills as you scroll down the page.
 */
export default function FloatingDock({ contact = {} }) {
  const { scrollY, scrollYProgress } = useScroll()
  const ring = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 })
  const [showTop, setShowTop] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => setShowTop(y > window.innerHeight * 0.8))

  const telHref = contact.phone ? `tel:${contact.phone.replace(/[^\d+]/g, '')}` : null
  const mailHref = contact.email ? `mailto:${contact.email}` : null

  const actions = [
    telHref && { key: 'call', href: telHref, label: 'Call Janani', Icon: Phone },
    mailHref && { key: 'mail', href: mailHref, label: 'Email Janani', Icon: Mail }
  ].filter(Boolean)

  return (
    <div className="dock" aria-label="Quick contact">
      {actions.map(({ key, href, label, Icon }, i) => (
        <motion.a
          key={key}
          layout
          href={href}
          className={`dock__btn dock__btn--${key}`}
          aria-label={label}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 1.2 + i * 0.12, ease: EASE, layout: { duration: 0.5, ease: EASE } }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
        >
          <span className="dock__label">{label}</span>
          <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
        </motion.a>
      ))}

      <AnimatePresence initial={false}>
        {showTop && (
          <motion.button
            key="to-top"
            layout
            className="to-top"
            onClick={() => scrollToTop()}
            aria-label="Back to top"
            title="Back to top"
            initial={{ opacity: 0, y: 24, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.8 }}
            transition={{ duration: 0.5, ease: EASE }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
          >
            <svg className="to-top__ring" viewBox="0 0 60 60" aria-hidden="true">
              <circle cx="30" cy="30" r={R} className="to-top__track" />
              <motion.circle cx="30" cy="30" r={R} className="to-top__fill" style={{ pathLength: ring }} />
            </svg>
            <span className="to-top__arrow" aria-hidden="true">
              <ArrowUp size={20} strokeWidth={1.75} />
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
