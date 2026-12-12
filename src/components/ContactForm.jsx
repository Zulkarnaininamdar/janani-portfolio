import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import ContactDetails from './ContactDetails'
import Reveal, { EASE } from './ui/Reveal'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Contact block: highlighted phone + email, and a simple three-field form.
 * Messages are saved for the admin panel (/admin). If the server can't be reached,
 * it falls back to opening the visitor's email app, so no enquiry is lost.
 */
export default function ContactForm({ contact, personName, enquiryTypes = [] }) {
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' })
  const [topic, setTopic] = useState(enquiryTypes[0] || '')
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('') // '' | sending | saved | mailto | error
  const [serverError, setServerError] = useState('')

  // A call-to-action elsewhere on the page can preselect the enquiry topic.
  useEffect(() => {
    const onEnquiry = (e) => { if (enquiryTypes.includes(e.detail)) setTopic(e.detail) }
    window.addEventListener('jp:enquiry', onEnquiry)
    return () => window.removeEventListener('jp:enquiry', onEnquiry)
  }, [enquiryTypes])

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const validate = () => {
    const er = {}
    if (!form.name.trim()) er.name = 'Please enter your name.'
    if (!EMAIL_RE.test(form.email.trim())) er.email = 'Please enter a valid email address.'
    if (form.message.trim().length < 5) er.message = 'Please write a short message.'
    setErrors(er)
    return Object.keys(er).length === 0
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (state === 'sending' || !validate()) return
    setState('sending')
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, topic })
      })
      const data = await res.json()
      if (res.ok && data.ok) {
        setForm({ name: '', email: '', message: '', website: '' })
        setState('saved')
        return
      }
      if (res.status === 400 || res.status === 429) {
        setServerError(data.error)
        setState('error')
        return
      }
    } catch {
      // server unreachable: use the email fallback below
    }
    const subject = `${topic ? `${topic} — ` : 'Enquiry from '}${form.name.trim()}`
    const body = `${form.message.trim()}\n\n— ${form.name.trim()}\n${form.email.trim()}`
    window.location.href =
      `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setState('mailto')
  }

  return (
    <div id="contact-form" className="contact-x">
      <div className="contact-x__grid">
        {/* Janani's details */}
        <div className="contact-x__details">
          <ContactDetails contact={contact} name={personName} tone="light" copyable />
        </div>

        {/* Simple form */}
        <Reveal delay={0.15}>
          <form className="c-form" onSubmit={onSubmit} noValidate>
            {enquiryTypes.length > 0 && (
              <fieldset className="c-topics">
                <legend className="c-topics__legend">I'm writing about</legend>
                <div className="c-topics__list">
                  {enquiryTypes.map((t) => (
                    <label key={t} className={`c-topic ${topic === t ? 'is-active' : ''}`}>
                      <input
                        type="radio"
                        name="cf-topic"
                        value={t}
                        checked={topic === t}
                        onChange={() => setTopic(t)}
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div className={`c-field ${errors.name ? 'has-error' : ''}`}>
              <input
                id="cf-name"
                type="text"
                placeholder=" "
                autoComplete="name"
                value={form.name}
                onChange={update('name')}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'cf-name-err' : undefined}
              />
              <label htmlFor="cf-name">Your name</label>
              <span className="c-field__line" />
              {errors.name && <span id="cf-name-err" className="c-field__err">{errors.name}</span>}
            </div>

            <div className={`c-field ${errors.email ? 'has-error' : ''}`}>
              <input
                id="cf-email"
                type="email"
                placeholder=" "
                autoComplete="email"
                value={form.email}
                onChange={update('email')}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'cf-email-err' : undefined}
              />
              <label htmlFor="cf-email">Your email</label>
              <span className="c-field__line" />
              {errors.email && <span id="cf-email-err" className="c-field__err">{errors.email}</span>}
            </div>

            <div className={`c-field ${errors.message ? 'has-error' : ''}`}>
              <textarea
                id="cf-message"
                rows={4}
                placeholder=" "
                value={form.message}
                onChange={update('message')}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'cf-message-err' : undefined}
              />
              <label htmlFor="cf-message">Your message</label>
              <span className="c-field__line" />
              {errors.message && <span id="cf-message-err" className="c-field__err">{errors.message}</span>}
            </div>

            {/* Spam trap: hidden from people, filled in by bots */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={form.website}
              onChange={update('website')}
              style={{ position: 'absolute', left: '-9999px' }}
            />

            <button type="submit" className="btn btn--dark c-form__submit" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending…' : 'Send Message'} <ArrowUpRight size={16} strokeWidth={1.5} className="btn__arrow" />
            </button>

            <AnimatePresence>
              {['saved', 'mailto', 'error'].includes(state) && (
                <motion.p
                  className="c-form__note"
                  role="status"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  {state === 'saved' && 'Thank you. Your message has been sent.'}
                  {state === 'error' && serverError}
                  {state === 'mailto' && (
                    <>
                      Your email app should now open with the message ready. If it doesn’t, write to{' '}
                      <a href={`mailto:${contact.email}`}>{contact.email}</a>.
                    </>
                  )}
                </motion.p>
              )}
            </AnimatePresence>
          </form>
        </Reveal>
      </div>
    </div>
  )
}
