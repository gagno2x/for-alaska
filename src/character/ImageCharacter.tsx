import { memo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EXPRESSIONS, type ExpressionId } from './expressions'

export interface Camera {
  scale: number
  /** focus point in the 4:5 frame, 0..1 */
  ox: number
  oy: number
}

interface Props {
  src: string
  expression: ExpressionId
  talking: boolean
  lookX: number
  lookY: number
  focus: string
  cutout: boolean
  camera: Camera
  /** crossfade duration in seconds (faster during the reveal frames) */
  fade?: number
}

/**
 * Renders the illustrated character. Each expression is its own illustration;
 * this component crossfades between them and adds life on top: breathing,
 * head tilt / lean taken from the expression, pointer parallax, a speaking bob
 * and a camera that can push in toward a point (used by the reveal scene).
 */
function ImageCharacterInner({ src, expression, talking, lookX, lookY, focus, cutout, camera, fade = 0.55 }: Props) {
  const e = EXPRESSIONS[expression]
  const mask = cutout
    ? undefined
    : 'radial-gradient(ellipse 72% 68% at 50% 42%, #000 58%, rgba(0,0,0,.6) 74%, transparent 100%)'

  return (
    <div className="absolute inset-0" style={{ perspective: 900 }}>
      {/* camera */}
      <motion.div
        className="absolute inset-0"
        animate={{ scale: camera.scale }}
        style={{ transformOrigin: `${camera.ox * 100}% ${camera.oy * 100}%` }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* pose: tilt, lean, posture, parallax */}
        <motion.div
          className="absolute inset-0"
          animate={{
            rotate: e.head.tilt * 0.35 + e.body.lean * 0.3,
            x: e.head.x * 0.6 + lookX * 7,
            y: e.body.y * 0.6 + lookY * 4,
            rotateY: lookX * 4,
            rotateX: -lookY * 3,
            scale: 1 + (e.body.scale - 1) * 0.6,
          }}
          transition={{ type: 'spring', stiffness: 70, damping: 16 }}
          style={{ transformOrigin: '50% 90%' }}
        >
          <div className={`absolute inset-0 img-breathe ${talking ? 'img-talk' : ''} img-idle-${e.motion}`}>
            <div
              className="absolute inset-0"
              style={{ WebkitMaskImage: mask, maskImage: mask }}
            >
              <AnimatePresence initial={false}>
                <motion.img
                  key={src}
                  src={src}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full select-none object-cover"
                  style={{ objectPosition: focus }}
                  initial={{ opacity: 0, scale: 1.025, filter: 'blur(5px) brightness(1.15)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px) brightness(1)' }}
                  exit={{ opacity: 0, scale: 0.995, filter: 'blur(3px) brightness(1)' }}
                  transition={{ duration: fade, ease: [0.4, 0, 0.2, 1] }}
                />
              </AnimatePresence>
            </div>
            {/* cool rim light that ties the illustration into the scene */}
            <div
              className="pointer-events-none absolute inset-0 mix-blend-screen"
              style={{
                background: `radial-gradient(ellipse 60% 55% at 50% 40%, transparent 55%, ${e.aura.color}33 85%, transparent 100%)`,
                transition: 'background .9s ease',
              }}
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

export const ImageCharacter = memo(ImageCharacterInner)
