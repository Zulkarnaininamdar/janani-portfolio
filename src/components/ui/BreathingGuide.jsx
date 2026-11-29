import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Play, Pause } from 'lucide-react'

const PHASE_SECONDS = 4

/** Guided breathing circle: expands for "breathe in", contracts for "breathe out". */
export default function BreathingGuide({ labels }) {
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState('in')
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!running) return
    setPhase('in')
    const t = setInterval(() => setPhase((p) => (p === 'in' ? 'out' : 'in')), PHASE_SECONDS * 1000)
    return () => clearInterval(t)
  }, [running])

  const expanded = running && phase === 'in'
  const scale = reduced ? 1 : running ? (expanded ? 1.28 : 0.9) : 1

  return (
    <div className="breath">
      <div className="breath__stage">
        <motion.span
          className="breath__halo"
          animate={{ scale: reduced ? 1 : running ? (expanded ? 1.45 : 0.95) : [1, 1.06, 1], opacity: expanded ? 0.55 : 0.3 }}
          transition={running
            ? { duration: PHASE_SECONDS, ease: 'easeInOut' }
            : { duration: 5, ease: 'easeInOut', repeat: Infinity }}
          aria-hidden="true"
        />
        <motion.span
          className="breath__circle"
          animate={{ scale }}
          transition={{ duration: running ? PHASE_SECONDS : 0.8, ease: 'easeInOut' }}
        >
          <img src="/images/brand/mark-320.png" alt="" width="320" height="320" className="breath__mark" />
        </motion.span>
      </div>

      <div className="breath__label" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.span
            key={running ? phase : 'idle'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
          >
            {running ? (phase === 'in' ? labels.inhale : labels.exhale) : labels.start}
          </motion.span>
        </AnimatePresence>
      </div>

      <button type="button" className="btn btn--dark breath__btn" onClick={() => setRunning((r) => !r)}>
        {running ? <Pause size={14} /> : <Play size={14} />}
        {running ? labels.stop : labels.start}
      </button>
    </div>
  )
}
