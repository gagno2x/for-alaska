import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Character } from '../character/Character'
import { EXPRESSIONS, type ExpressionId } from '../character/expressions'
import { ImageCharacter, type Camera } from '../character/ImageCharacter'
import { EXPR_TO_SLOT, resolveSlot, type GojoAssets, type Point } from '../character/assets'
import type { Effect } from '../engine/useReactions'
import { HERO_NAME } from '../engine/dialogue'

export type RevealPhase = 'none' | 'removing' | 'flash' | 'closeup' | 'revealed'

interface Props {
  expression: ExpressionId
  talking: boolean
  visible: boolean
  effect: Effect
  effectKey: number
  finale: boolean
  onPoke: () => void
  canPoke: boolean
  assets: GojoAssets
  reveal: RevealPhase
  removingIndex: number
  calibrate: boolean
}

const mid = (e: [Point, Point]): Point => [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2]

export function Stage({ expression, talking, visible, effect, effectKey, finale, onPoke, canPoke, assets, reveal, removingIndex, calibrate }: Props) {
  const [calib, setCalib] = useState<{ x: number; y: number }[]>([])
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

  /* ---------------- which illustration to show ---------------- */
  const useImages = assets.status === 'ready'
  const { urls, removing, manifest } = assets
  const hasCloseup = !!urls.sixeyes
  let src: string | undefined
  let fadeDur = 0.55
  let camera: Camera = { scale: 1, ox: 0.5, oy: 0.4 }
  let eyePts: [Point, Point] | null = null
  const revealedEyes = mid(manifest.eyes.revealed)
  if (useImages) {
    if (reveal === 'removing') {
      src = removing[Math.min(removingIndex, removing.length - 1)] ?? resolveSlot(urls, 'blindfold')
      fadeDur = 0.38
      camera = { scale: 1.06 + removingIndex * 0.03, ox: revealedEyes[0], oy: revealedEyes[1] }
    } else if (reveal === 'flash') {
      src = resolveSlot(urls, 'revealed')
      fadeDur = 0.2
      camera = { scale: 1.14, ox: revealedEyes[0], oy: revealedEyes[1] }
      eyePts = urls.revealed ? manifest.eyes.revealed : manifest.eyes.sixeyes
    } else if (reveal === 'closeup') {
      src = hasCloseup ? urls.sixeyes : resolveSlot(urls, 'revealed')
      fadeDur = 0.8
      camera = hasCloseup ? { scale: 1.05, ox: 0.5, oy: 0.5 } : { scale: 1.7, ox: revealedEyes[0], oy: revealedEyes[1] }
      eyePts = hasCloseup ? manifest.eyes.sixeyes : manifest.eyes.revealed
    } else if (reveal === 'revealed') {
      src = resolveSlot(urls, 'revealed')
      eyePts = urls.revealed ? manifest.eyes.revealed : manifest.eyes.sixeyes
    } else {
      src = resolveSlot(urls, EXPR_TO_SLOT[expression])
      if (EXPR_TO_SLOT[expression] === 'revealed') eyePts = urls.revealed ? manifest.eyes.revealed : manifest.eyes.sixeyes
    }
  }
  // map eye points through the camera so the glow stays on the eyes
  const camPt = ([x, y]: Point): Point => [camera.ox + (x - camera.ox) * camera.scale, camera.oy + (y - camera.oy) * camera.scale]
  const svgExpression: ExpressionId = reveal === 'none' ? expression : reveal === 'removing' ? 'thinking' : 'sixeyes'
  const dim = reveal === 'removing' ? 0.35 : reveal === 'flash' ? 0.15 : reveal === 'closeup' ? 0.55 : 0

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
          aria-label={`Нажми на ${HERO_NAME} — он отреагирует`}
        >
          {useImages && src ? (
            <ImageCharacter
              src={src}
              expression={reveal === 'none' ? expression : 'sixeyes'}
              talking={talking}
              lookX={reveal === 'closeup' ? 0 : look.x}
              lookY={reveal === 'closeup' ? 0 : look.y}
              focus={manifest.focus}
              cutout={manifest.cutout}
              camera={camera}
              fade={fadeDur}
            />
          ) : assets.status === 'loading' ? (
            <span className="absolute inset-[18%] animate-pulse rounded-full bg-[#5fd4ff]/10" aria-label="Загрузка" />
          ) : (
            <Character expression={svgExpression} talking={talking} lookX={look.x} lookY={look.y} />
          )}
        </motion.button>
      </motion.div>

      {/* ---------------- reveal scene layers ---------------- */}
      <div
        className="pointer-events-none absolute inset-[-10%] rounded-full"
        style={{ background: 'radial-gradient(ellipse at 50% 42%, transparent 30%, rgba(1,3,10,.92) 75%)', opacity: dim, transition: 'opacity 1.2s ease' }}
      />
      <AnimatePresence>
        {reveal === 'flash' && (
          <motion.div
            key="flash"
            className="pointer-events-none absolute inset-[-25%] mix-blend-screen"
            style={{ background: `radial-gradient(circle at ${50}% ${42}%, rgba(235,252,255,.95), rgba(95,212,255,.55) 18%, transparent 55%)` }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0, 1, 0], scale: [0.6, 1.1, 1.3] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>
      {eyePts && useImages && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[40%]">
          {eyePts.map((p, i) => {
            const [x, y] = camPt(p)
            const big = reveal === 'closeup'
            return (
              <span key={i} className="eye-glow" style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: big ? '30%' : '13%', animationDelay: `${i * 0.15}s` }}>
                <i />
              </span>
            )
          })}
        </div>
      )}
      {reveal === 'closeup' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="reveal-ray" style={{ transform: `rotate(${i * (360 / 14)}deg)`, animationDelay: `${(i % 5) * 0.12}s` }} />
          ))}
        </div>
      )}

      {/* calibration helper: ?calibrate in the URL */}
      {calibrate && (
        <div
          className="absolute inset-0 z-30"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)', backgroundSize: '10% 10%' }}
          onClick={(ev) => {
            const r = ev.currentTarget.getBoundingClientRect()
            const pt = { x: +((ev.clientX - r.left) / r.width).toFixed(3), y: +((ev.clientY - r.top) / r.height).toFixed(3) }
            setCalib((c) => [...c.slice(-1), pt])
          }}
        >
          {calib.map((c, i) => (
            <span key={i} className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff5f7e] ring-2 ring-white" style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }} />
          ))}
          <div className="absolute left-2 top-2 rounded-lg bg-black/80 px-3 py-2 font-mono text-xs text-white">
            Кликни по левому, затем по правому глазу
            <br />
            {calib.length === 2 ? `[[${calib[0].x}, ${calib[0].y}], [${calib[1].x}, ${calib[1].y}]]` : '…'}
          </div>
        </div>
      )}

      {/* floor glow that grounds the character */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-16 w-[80%] -translate-x-1/2 rounded-[50%] bg-[#4cc6ff] opacity-20 blur-2xl" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-[#050a1a] to-transparent" />
    </div>
  )
}
