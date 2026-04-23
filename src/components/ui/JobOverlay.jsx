import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, Brain } from 'lucide-react'
import { Button } from './Button'

const MESSAGES = [
  'Initializing…',
  'Contacting agents…',
  'Processing data…',
  'Almost there…',
]

// ms after loading starts when each subsequent message appears
const MESSAGE_DELAYS = [15000, 33000, 56000]

// ─── Sub-components ──────────────────────────────────────────────────────────

function LoadingRings() {
  return (
    <div className="relative w-56 h-56">
      {/* Outermost ambient pulse */}
      <motion.div
        className="absolute inset-0 rounded-full border border-accent-blue/10"
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* All three rings in a single SVG */}
      <svg
        viewBox="0 0 224 224"
        className="absolute inset-0 w-full h-full"
        fill="none"
        overflow="visible"
      >
        <defs>
          <linearGradient id="olgBlue" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="224" y2="224">
            <stop offset="0%" stopColor="#4F8EF7" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#4F8EF7" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="olgTeal" gradientUnits="userSpaceOnUse" x1="0" y1="224" x2="224" y2="0">
            <stop offset="0%" stopColor="#00C9A7" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#00C9A7" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Outer track + arc (r=108) */}
        <circle cx="112" cy="112" r="108" stroke="#1C2333" strokeWidth="1.5" />
        <motion.g
          style={{ transformOrigin: '112px 112px' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx="112" cy="112" r="108"
            stroke="url(#olgBlue)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="150 528"
          />
        </motion.g>

        {/* Middle track + arc (r=78), counter-clockwise */}
        <circle cx="112" cy="112" r="78" stroke="#1C2333" strokeWidth="1" />
        <motion.g
          style={{ transformOrigin: '112px 112px' }}
          animate={{ rotate: -360 }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx="112" cy="112" r="78"
            stroke="url(#olgTeal)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="80 410"
          />
        </motion.g>

        {/* Inner track + arc (r=50), fast */}
        <circle cx="112" cy="112" r="50" stroke="#1C2333" strokeWidth="1" />
        <motion.g
          style={{ transformOrigin: '112px 112px' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx="112" cy="112" r="50"
            stroke="#4F8EF7"
            strokeWidth="1"
            strokeLinecap="round"
            strokeDasharray="40 274"
            strokeOpacity="0.35"
          />
        </motion.g>

        {/* Pulsing center fill */}
        <motion.circle
          cx="112" cy="112" r="30"
          fill="#4F8EF7"
          fillOpacity={0.04}
          animate={{ r: [28, 33, 28] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>

      {/* Brain icon at center */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="w-[68px] h-[68px] rounded-2xl bg-accent-blue/6 border border-accent-blue/20 flex items-center justify-center"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Brain size={28} className="text-accent-blue" />
        </motion.div>
      </div>
    </div>
  )
}

function MessageSequence({ msgIndex }) {
  return (
    <div className="text-center space-y-2">
      <AnimatePresence mode="wait">
        <motion.p
          key={msgIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.45 }}
          className="font-display font-semibold text-2xl text-primary"
        >
          {MESSAGES[msgIndex]}
        </motion.p>
      </AnimatePresence>
      <p className="text-muted text-sm">This usually takes around a minute</p>
    </div>
  )
}

function ProgressBar() {
  return (
    <div className="w-60 h-[2px] bg-border/50 rounded-full overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-accent-blue to-accent-teal rounded-full"
        initial={{ width: '2%' }}
        animate={{ width: '88%' }}
        transition={{ duration: 66, ease: [0.04, 0.5, 0.5, 0.96] }}
      />
    </div>
  )
}

function SuccessVisual() {
  return (
    <div className="flex flex-col items-center gap-5">
      <motion.div
        className="w-24 h-24 rounded-full bg-accent-teal/10 border border-accent-teal/30 flex items-center justify-center"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 12, stiffness: 220 }}
      >
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.12, type: 'spring', damping: 8, stiffness: 300 }}
        >
          <CheckCircle size={44} className="text-accent-teal" />
        </motion.div>
      </motion.div>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="font-display font-bold text-2xl text-primary"
      >
        Done!
      </motion.p>
    </div>
  )
}

function FailedVisual({ isTimeout, errorMessage, onClose }) {
  return (
    <div className="flex flex-col items-center gap-6 text-center max-w-xs">
      <motion.div
        className="w-24 h-24 rounded-full bg-red-500/10 border border-red-500/25 flex items-center justify-center"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 12, stiffness: 220 }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.12, type: 'spring', damping: 8, stiffness: 300 }}
        >
          <XCircle size={44} className="text-red-400" />
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-2"
      >
        <p className="font-display font-bold text-2xl text-primary">
          {isTimeout ? 'Something went wrong.' : 'An error occurred.'}
        </p>
        <p className="text-muted text-sm leading-relaxed">
          {isTimeout ? 'Please try again.' : (errorMessage || 'Please try again.')}
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
        <Button variant="secondary" onClick={onClose}>
          Dismiss
        </Button>
      </motion.div>
    </div>
  )
}

// ─── Main export ─────────────────────────────────────────────────────────────

export function JobOverlay({ isOpen, status, errorMessage, onClose }) {
  const [msgIndex, setMsgIndex] = useState(0)
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose })

  // Sequence progress messages while loading
  useEffect(() => {
    if (!isOpen || status !== 'loading') {
      setMsgIndex(0)
      return
    }
    const timers = MESSAGE_DELAYS.map((delay, i) =>
      setTimeout(() => setMsgIndex(i + 1), delay)
    )
    return () => {
      timers.forEach(clearTimeout)
      setMsgIndex(0)
    }
  }, [isOpen, status])

  // Auto-close 1.2 s after success
  useEffect(() => {
    if (!isOpen || status !== 'success') return
    const t = setTimeout(() => onCloseRef.current?.(), 1200)
    return () => clearTimeout(t)
  }, [isOpen, status])

  const isTimeout = status === 'timeout'
  const glowClass =
    status === 'success'
      ? 'bg-accent-teal'
      : status === 'failed' || status === 'timeout'
      ? 'bg-red-500'
      : 'bg-accent-blue'

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center"
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-background/96 backdrop-blur-2xl" />

          {/* Ambient glow — color transitions with status */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.div
              className={`w-[720px] h-[720px] rounded-full blur-3xl opacity-[0.13] transition-colors duration-700 ${glowClass}`}
            />
          </div>

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center gap-10 px-8">
            <AnimatePresence mode="wait">
              {status === 'loading' && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center gap-8"
                >
                  <LoadingRings />
                  <MessageSequence msgIndex={msgIndex} />
                  <ProgressBar />
                </motion.div>
              )}

              {status === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <SuccessVisual />
                </motion.div>
              )}

              {(status === 'failed' || status === 'timeout') && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <FailedVisual
                    isTimeout={isTimeout}
                    errorMessage={errorMessage}
                    onClose={onClose}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
