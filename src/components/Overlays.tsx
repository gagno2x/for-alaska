import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FINALE } from '../engine/dialogue'
import { IconReplay, IconSnow } from './Icons'

/* ------------------------------------------------------------------ */
/*  Entry gate — gives the browser a user gesture for audio and sets   */
/*  the tone: this is for Alaska.                                       */
/* ------------------------------------------------------------------ */
export function Gate({ onEnter }: { onEnter: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.9 } }}
    >
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 1 }} className="mb-5 text-[#9ad9ff]">
        <IconSnow width={34} height={34} className="spin-slow" />
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
        className="text-[0.72rem] uppercase tracking-[0.4em] text-[#7fa9d6]"
      >
        Только для одного человека
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 16, letterSpacing: '0.3em' }}
        animate={{ opacity: 1, y: 0, letterSpacing: '0.02em' }}
        transition={{ delay: 0.9, duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        className="font-display mt-4 text-6xl font-medium text-white sm:text-8xl"
      >
        Аляска
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="font-display mt-4 max-w-md text-xl italic text-[#bcd8f2]"
      >
        Кое-кто очень ждал, когда ты сюда заглянешь.
      </motion.p>
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.4, duration: 0.8 }}
        onClick={onEnter}
        className="btn-primary mt-10"
        autoFocus
      >
        Войти
      </motion.button>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ delay: 3 }} className="mt-4 text-xs text-[#7f9cc0]">
        лучше со звуком
      </motion.p>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/*  Toast for unlocks                                                   */
/* ------------------------------------------------------------------ */
export interface ToastData {
  id: number
  title: string
  text: string
}

export function Toast({ toast }: { toast: ToastData | null }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="toast flex items-center gap-3 rounded-2xl px-4 py-3"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5fd4ff]/15 text-[#bdeeff]">
              <IconSnow width={20} height={20} />
            </span>
            <span className="flex flex-col">
              <span className="text-[0.66rem] uppercase tracking-[0.2em] text-[#86c9ef]">{toast.title}</span>
              <span className="text-sm font-semibold text-white">{toast.text}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Finale                                                              */
/* ------------------------------------------------------------------ */
export function Finale({ onRestart, onStay }: { onRestart: () => void; onStay: () => void }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const times = [900, 4200, 10500, 14000]
    const ids = times.map((t, i) => window.setTimeout(() => setStep(i + 1), t))
    return () => ids.forEach(window.clearTimeout)
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-30 flex items-end justify-center overflow-y-auto px-4 pb-6 sm:items-center sm:pb-0 lg:justify-end lg:pr-[5vw]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8 } }}
      role="dialog"
      aria-modal="true"
      aria-label="Финал"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(120,210,255,.10),rgba(2,5,14,.82)_70%)] backdrop-blur-[2px] lg:bg-[linear-gradient(90deg,rgba(2,5,14,0)_0%,rgba(2,5,14,.25)_40%,rgba(2,5,14,.85)_75%)] lg:backdrop-blur-none" />
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.4, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="finale-card relative w-full max-w-2xl rounded-[2rem] lg:max-w-[min(40rem,46vw)] px-6 py-9 text-center sm:px-12 sm:py-14"
      >
        <div className="mx-auto mb-6 flex items-center justify-center gap-3 text-[#a9e4ff]">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#a9e4ff]/70" />
          <IconSnow width={22} height={22} className="spin-slow" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#a9e4ff]/70" />
        </div>
        <div className="space-y-6">
          {FINALE.map((line, i) => (
            <AnimatePresence key={i}>
              {step > i && (
                <motion.p
                  initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                  className={
                    i === 0
                      ? 'font-display text-4xl font-medium text-white sm:text-5xl'
                      : i === 1
                        ? 'text-base leading-relaxed text-[#cfe3f7] sm:text-lg'
                        : 'font-display text-2xl italic text-[#e6f5ff] sm:text-3xl'
                  }
                >
                  {line}
                </motion.p>
              )}
            </AnimatePresence>
          ))}
        </div>
        <AnimatePresence>
          {step >= 4 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button type="button" className="btn-primary" onClick={onRestart} autoFocus>
                <IconReplay width={18} height={18} /> Начать заново
              </button>
              <button type="button" className="btn-ghost" onClick={onStay}>
                Побыть ещё немного
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
