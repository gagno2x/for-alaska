import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Character } from '../character/Character'
import { EXPRESSIONS, type ExpressionId } from '../character/expressions'
import type { Effect } from '../engine/useReactions'

interface Props {
  expression: ExpressionId
  talking: boolean
  visible: boolean
  effect: Effect
  effectKey: number
  finale: boolean
  onPoke: () => void
  canPoke: boolean
}

export function Stage({ expression, talking, visible, effect, effectKey, finale, onPoke, canPoke }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [look, setLook] = useState({ x: 0, y: 0 })
  const controls = useAnimationControls()
  const e = EXPRESSIONS[expression]

  // eyes follow the pointer
  useEffect(() => {
    let raf = 0
    const onMove = (ev: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect()
        if (!r) return
        const cx = r.left + r.width / 2
        const cy = r.top + r.height * 0.45
        const x = Math.max(-1, Math.min(1, (ev.clientX - cx) / (r.width * 0.9)))
        const y = Math.max(-1, Math.min(1, (ev.clientY - cy) / (r.height * 0.9)))
        setLook({ x, y })
      })
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  // a quick squash-and-stretch every time the reaction changes
  useEffect(() => {
    if (!effectKey) return
    if (effect === 'shake') {
      void controls.start({ x: [0, -7, 6, -4, 3, 0], transition: { duration: 0.45 } })
    } else if (effect === 'pose') {
      void controls.start({ scale: [1, 0.94, 1.07, 1], rotate: [0, -2, 1.5, 0], transition: { duration: 0.8 } })
    } else {
      void controls.start({ scale: [1, 1.035, 0.99, 1], y: [0, -6, 0], transition: { duration: 0.5 } })
    }
  }, [effectKey, effect, controls])

  return (
    <div ref={ref} className="stage relative mx-auto aspect-[4/5] w-full max-w-[min(560px,62vh)] lg:max-w-[min(620px,74vh)]">
      {/* aura */}
      <div
        className="absolute inset-[8%] rounded-full blur-[60px]"
        style={{
          background: e.aura.color,
          opacity: visible ? e.aura.intensity * (finale ? 0.75 : 0.42) : 0,
          transition: 'background 0.9s ease, opacity 1.2s ease',
        }}
      />
      {/* magic circle frame */}
      <svg viewBox="0 0 400 400" className="ring-spin absolute inset-[4%] h-[92%] w-[92%]" aria-hidden="true" style={{ opacity: visible ? 0.55 : 0, transition: 'opacity 1.5s ease 0.6s' }}>
        <circle cx="200" cy="200" r="190" fill="none" stroke="#7fd8ff" strokeOpacity=".28" strokeWidth="1" />
        <circle cx="200" cy="200" r="176" fill="none" stroke="#7fd8ff" strokeOpacity=".22" strokeWidth="1" strokeDasharray="2 10" />
        <circle cx="200" cy="200" r="160" fill="none" stroke="#a9e4ff" strokeOpacity=".12" strokeWidth="14" />
        {Array.from({ length: 12 }).map((_, i) => (
          <g key={i} transform={`rotate(${i * 30} 200 200)`}>
            <path d="M200,6 L203,14 L200,22 L197,14 Z" fill="#bfeaff" fillOpacity=".55" />
          </g>
        ))}
      </svg>

      {/* hug / secret glow ring */}
      <AnimatePresence>
        {(effect === 'hug' || finale) && effectKey > 0 && (
          <motion.div
            key={`hug-${effectKey}`}
            className="absolute inset-[10%] rounded-full"
            style={{ boxShadow: '0 0 80px 30px rgba(255,214,180,.25), inset 0 0 60px rgba(255,236,214,.35)' }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 1, 0.6], scale: [0.7, 1.05, 1] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4 }}
          />
        )}
      </AnimatePresence>
      {/* signature-pose light streak */}
      <AnimatePresence>
        {effect === 'pose' && (
          <motion.div
            key={`pose-${effectKey}`}
            className="pointer-events-none absolute inset-x-[-20%] top-[35%] h-24 -rotate-12"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(190,240,255,.55), transparent)', filter: 'blur(12px)' }}
            initial={{ x: '-80%', opacity: 0 }}
            animate={{ x: '80%', opacity: [0, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>

      {/* the character */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={visible ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' } : { opacity: 0, y: 40, scale: 0.92, filter: 'blur(14px)' }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.button
          type="button"
          animate={controls}
          onClick={canPoke ? onPoke : undefined}
          disabled={!canPoke}
          className="poke-target block h-full w-full rounded-[40%] outline-none disabled:cursor-default"
          aria-label="Нажми на Сору — он отреагирует"
        >
          <Character expression={expression} talking={talking} lookX={look.x} lookY={look.y} />
        </motion.button>
      </motion.div>

      {/* floor glow that grounds the character */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-16 w-[80%] -translate-x-1/2 rounded-[50%] bg-[#4cc6ff] opacity-20 blur-2xl" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-[#050a1a] to-transparent" />
    </div>
  )
}
