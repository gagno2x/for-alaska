import { memo, useEffect, useState, type CSSProperties } from 'react'
import { EXPRESSIONS, type ExpressionId, type EyeState, type MouthKind } from './expressions'

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

const EASE = 'cubic-bezier(.34,1.56,.64,1)'

function tf(
  ox: number,
  oy: number,
  { x = 0, y = 0, rot = 0, s = 1 }: { x?: number; y?: number; rot?: number; s?: number },
  dur = 0.55,
): CSSProperties {
  return {
    transformBox: 'view-box',
    transformOrigin: `${ox}px ${oy}px`,
    transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${s})`,
    transition: `transform ${dur}s ${EASE}`,
  }
}

const fade = (on: boolean, dur = 0.35): CSSProperties => ({
  opacity: on ? 1 : 0,
  transition: `opacity ${dur}s ease`,
})

const LINE = '#1b2340'
const SKIN_SHADE = '#e2b4a2'

/* ------------------------------------------------------------------ */
/*  Eye (drawn in left-eye coordinates; right eye is mirrored)        */
/* ------------------------------------------------------------------ */

const EYE_WHITE = 'M151,257 Q153,240 172,239 Q187,240 191,252 Q188,269 171,270 Q156,269 151,257 Z'
const LASH = 'M147,255 Q154,236 172,236 Q189,237 194,250'
const LID = 'M136,196 L206,196 L206,251 L194,250 Q189,237 172,236 Q154,236 147,255 L136,256 Z'

interface EyeProps {
  state: EyeState
  blink: boolean
  lookX: number
  lookY: number
  starEyes: boolean
}

function Eye({ state, blink, lookX, lookY, starEyes }: EyeProps) {
  const isOpen = state.mode === 'open' || state.mode === 'wide'
  const lid = blink ? 1.05 : state.mode === 'wide' ? -0.18 : state.lid
  const lidPx = lid * 30
  const tilt = state.lidTilt

  return (
    <g>
      {/* ---- open / wide eye ---- */}
      <g style={fade(isOpen, 0.18)}>
        <g clipPath="url(#eyeClip)">
          <path d={EYE_WHITE} fill="url(#eyeWhite)" />
          <g style={tf(171, 256, { x: lookX * 3.2, y: lookY * 2.2, s: state.iris }, 0.35)}>
            <ellipse cx="171" cy="257" rx="11.8" ry="13.6" fill="url(#iris)" />
            <ellipse cx="171" cy="257" rx="11.8" ry="13.6" fill="none" stroke="#0a2a5e" strokeWidth="1.4" />
            <ellipse cx="171" cy="259.5" rx="5.6" ry="7.2" fill="#06142f" />
            <path d="M162,262 Q171,272 180,262" stroke="#9ef1ff" strokeWidth="1.6" fill="none" opacity=".7" />
            {starEyes ? (
              <path
                className="twinkle"
                d="M171,248 L173.2,254.6 L180,255 L174.6,259 L176.6,265.6 L171,261.6 L165.4,265.6 L167.4,259 L162,255 L168.8,254.6 Z"
                fill="#ffffff"
              />
            ) : (
              <>
                <circle cx="166" cy="250.5" r="3.8" fill="#fff" />
                <circle cx="177" cy="263.5" r="1.7" fill="#fff" opacity=".85" />
              </>
            )}
          </g>
          {/* shadow cast by the upper lid */}
          <path d="M150,252 Q160,242 172,243 Q186,243 192,252 L192,240 L150,240 Z" fill="#7d93c8" opacity=".28" />
          <g style={tf(171, 256, { y: lidPx, rot: tilt }, 0.22)}>
            <path d={LID} fill="url(#skin)" />
          </g>
        </g>
        <g style={tf(171, 256, { y: lidPx, rot: tilt }, 0.22)}>
          <path d={LASH} stroke={LINE} strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <path d="M147,255 L141,252" stroke={LINE} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M150,248 L144,244" stroke={LINE} strokeWidth="1.8" strokeLinecap="round" />
        </g>
        <path d="M157,267.5 Q171,273 184,266" stroke="#9a6f74" strokeWidth="1.1" fill="none" opacity=".55" />
      </g>

      {/* ---- happy ^ ---- */}
      <g style={fade(state.mode === 'happy', 0.18)}>
        <path d="M152,261 Q171,238 191,258" stroke={LINE} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M152,261 L146,259" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      {/* ---- gently closed ‿ ---- */}
      <g style={fade(state.mode === 'closed', 0.25)}>
        <path d="M152,252 Q171,267 191,253" stroke={LINE} strokeWidth="3.6" fill="none" strokeLinecap="round" />
        <path d="M156,258 L152,263 M164,262 L162,267" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      {/* ---- squeezed > ---- */}
      <g style={fade(state.mode === 'squeeze', 0.15)}>
        <path d="M156,245 L187,256 L157,267" stroke={LINE} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  )
}

/* ------------------------------------------------------------------ */
/*  Mouth                                                             */
/* ------------------------------------------------------------------ */

function Mouth({ kind }: { kind: MouthKind | 'talk' }) {
  const stroke = { stroke: '#7a3a45', strokeWidth: 2.4, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const m = (k: MouthKind | 'talk') => fade(kind === k, 0.14)
  return (
    <g>
      <path style={m('soft')} d="M191,312 Q200,316.5 209,311.5" {...stroke} />
      <path style={m('smile')} d="M187,309 Q200,320 213,309" {...stroke} />
      <path style={m('smirk')} d="M188,313 Q203,317 214,305" {...stroke} />
      <path style={m('flat')} d="M192,313 L207,312" {...stroke} />
      <path style={m('pout')} d="M192,315 Q200,309.5 208,315" {...stroke} />
      <path style={m('cat')} d="M187,309 Q193.5,317 200,310 Q206.5,317 213,309" {...stroke} />
      <path style={m('wavy')} d="M185,313 q3.75,-4 7.5,0 t7.5,0 t7.5,0 t7.5,0" {...stroke} />
      <g style={m('frown')}>
        <path d="M184,320 Q200,304 216,320" {...stroke} strokeWidth={2.8} />
        <path d="M190,313 q2,-2 4,0" {...stroke} strokeWidth={1.4} />
      </g>
      <g style={m('o')}>
        <ellipse cx="200" cy="315" rx="6.5" ry="8.5" fill="#5b1f2c" />
        <ellipse cx="200" cy="319" rx="4" ry="3" fill="#e0707f" />
      </g>
      <g style={m('talk')}>
        <path d="M191,309 Q200,322 209,309 Q200,312 191,309 Z" fill="#5b1f2c" />
      </g>
      <g style={m('grin')}>
        <path d="M183,306 Q200,329 217,306 Q200,310 183,306 Z" fill="#5b1f2c" />
        <path d="M185,306.6 Q200,310.4 215,306.6 L213.5,310 Q200,313 186.5,310 Z" fill="#fbfdff" />
        <path d="M193,320 Q200,316 207,320 Q200,324 193,320 Z" fill="#e0707f" />
      </g>
      <g style={m('laugh')}>
        <path d="M180,303 Q200,342 220,303 Q200,308 180,303 Z" fill="#4a1824" />
        <path d="M182,303.6 Q200,308.4 218,303.6 L216,308 Q200,312 184,308 Z" fill="#fbfdff" />
        <ellipse cx="200" cy="325" rx="10" ry="6.5" fill="#e0707f" />
      </g>
      <g style={m('tongue')}>
        <path d="M188,309 Q200,318 213,308" {...stroke} />
        <path d="M201,314.5 Q203,324 208,322 Q211,318 209,312.8 Z" fill="#ec7f8e" stroke="#7a3a45" strokeWidth="1.2" />
      </g>
    </g>
  )
}

/* ------------------------------------------------------------------ */
/*  Small decorative shapes                                           */
/* ------------------------------------------------------------------ */

const Star = ({ x, y, r, delay = 0, fill = '#eaf8ff' }: { x: number; y: number; r: number; delay?: number; fill?: string }) => (
  <path
    className="twinkle"
    style={{ animationDelay: `${delay}s` }}
    d={`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`}
    fill={fill}
  />
)

const Snowflake = ({ x, y, r, delay = 0 }: { x: number; y: number; r: number; delay?: number }) => (
  <g className="drift" style={{ animationDelay: `${delay}s` }}>
    <g transform={`translate(${x} ${y})`} stroke="#e6f6ff" strokeWidth={r * 0.14} strokeLinecap="round">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1={-r} y1="0" x2={r} y2="0" />
          <line x1={r * 0.55} y1="0" x2={r * 0.8} y2={-r * 0.25} />
          <line x1={r * 0.55} y1="0" x2={r * 0.8} y2={r * 0.25} />
          <line x1={-r * 0.55} y1="0" x2={-r * 0.8} y2={-r * 0.25} />
          <line x1={-r * 0.55} y1="0" x2={-r * 0.8} y2={r * 0.25} />
        </g>
      ))}
    </g>
  </g>
)

/* ------------------------------------------------------------------ */
/*  Character                                                         */
/* ------------------------------------------------------------------ */

export interface CharacterProps {
  expression: ExpressionId
  talking: boolean
  lookX: number
  lookY: number
}

function CharacterSvg({ expression, talking, lookX, lookY }: CharacterProps) {
  const e = EXPRESSIONS[expression]
  const has = (x: string) => e.extras.includes(x as never)

  /* natural blinking */
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    let t: number
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true)
        window.setTimeout(() => setBlink(false), 130)
        loop()
      }, 2200 + Math.random() * 3200)
    }
    loop()
    return () => window.clearTimeout(t)
  }, [])

  /* lip flap while speaking */
  const [flap, setFlap] = useState(false)
  useEffect(() => {
    if (!talking) {
      setFlap(false)
      return
    }
    const id = window.setInterval(() => setFlap((f) => !f), 115)
    return () => window.clearInterval(id)
  }, [talking])
  const openMouths: MouthKind[] = ['laugh', 'grin', 'o']
  const mouth: MouthKind | 'talk' = talking && flap && !openMouths.includes(e.mouth) ? 'talk' : e.mouth

  const headStyle = tf(200, 345, { x: e.head.x, y: e.head.y, rot: e.head.tilt }, 0.7)
  const bodyStyle = tf(200, 520, { y: e.body.y, rot: e.body.lean, s: e.body.scale }, 0.8)

  return (
    <svg viewBox="0 0 400 520" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1e8" />
          <stop offset="1" stopColor="#f6d3c2" />
        </linearGradient>
        <linearGradient id="eyeWhite" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe8fb" />
          <stop offset=".45" stopColor="#ffffff" />
        </linearGradient>
        <radialGradient id="iris" cx=".5" cy=".62" r=".62">
          <stop offset="0" stopColor="#c8fbff" />
          <stop offset=".35" stopColor="#58d2ff" />
          <stop offset=".75" stopColor="#2a74e0" />
          <stop offset="1" stopColor="#123c8f" />
        </radialGradient>
        <linearGradient id="hair" x1="0" y1="0" x2=".3" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#eef3ff" />
          <stop offset="1" stopColor="#bfcdf3" />
        </linearGradient>
        <linearGradient id="hairBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6def7" />
          <stop offset="1" stopColor="#8f9fd0" />
        </linearGradient>
        <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2850" />
          <stop offset="1" stopColor="#070b1c" />
        </linearGradient>
        <linearGradient id="lapel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2c3a6c" />
          <stop offset="1" stopColor="#111833" />
        </linearGradient>
        <radialGradient id="rim" cx=".5" cy=".4" r=".6">
          <stop offset=".7" stopColor="#7fe0ff" stopOpacity="0" />
          <stop offset="1" stopColor="#7fe0ff" stopOpacity=".55" />
        </radialGradient>
        <clipPath id="eyeClip">
          <path d={EYE_WHITE} />
        </clipPath>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g className={`idle-${e.motion}`}>
        <g style={bodyStyle}>
          {/* ================= HAIR (back layer) ================= */}
          <g style={headStyle}>
            <path
              d="M124,238 Q106,168 150,120 Q200,82 254,116 Q296,160 278,242 Q284,292 262,322 Q258,276 254,242 L146,242 Q144,284 138,322 Q116,290 124,238 Z"
              fill="url(#hairBack)"
            />
          </g>

          {/* ================= BODY ================= */}
          <g className="breathe">
            <path d="M34,520 C42,440 92,404 150,391 L182,377 L218,377 L250,391 C308,404 358,440 366,520 Z" fill="url(#coat)" />
            {/* rim light on shoulders */}
            <path d="M34,520 C42,440 92,404 150,391" stroke="#6fd6ff" strokeOpacity=".45" strokeWidth="2.5" fill="none" />
            <path d="M366,520 C358,440 308,404 250,391" stroke="#6fd6ff" strokeOpacity=".3" strokeWidth="2.5" fill="none" />
            {/* coat folds */}
            <path d="M96,470 Q110,440 130,425" stroke="#2c3a6a" strokeWidth="2" fill="none" />
            <path d="M304,470 Q290,440 270,425" stroke="#2c3a6a" strokeWidth="2" fill="none" />
            {/* shirt */}
            <path d="M182,377 L218,377 L200,432 Z" fill="#edf3ff" />
            <path d="M186,379 L200,420 L214,379" stroke="#c4d1ee" strokeWidth="1.2" fill="none" />
            {/* cord tie */}
            <path d="M196,394 Q200,398 204,394 L203,418 Q200,421 197,418 Z" fill="#3fb6ee" />
            <circle cx="200" cy="393" r="3.2" fill="#8fe2ff" />
            {/* lapels */}
            <path d="M182,377 L200,432 L186,476 L146,394 Z" fill="url(#lapel)" stroke="#5fc9f5" strokeOpacity=".55" strokeWidth="1.4" />
            <path d="M218,377 L200,432 L214,476 L254,394 Z" fill="url(#lapel)" stroke="#5fc9f5" strokeOpacity=".4" strokeWidth="1.4" />
            {/* snowflake pin — for Alaska */}
            <g filter="url(#glow)" className="pin-glow">
              <Snowflake x={170} y={440} r={8} delay={0} />
            </g>
            <path d="M200,432 L200,520" stroke="#0a0f24" strokeWidth="2" />
            <circle cx="206" cy="470" r="2.6" fill="#8fa3d6" />
            <circle cx="206" cy="500" r="2.6" fill="#8fa3d6" />
          </g>

          {/* ================= HEAD (front) ================= */}
          <g style={headStyle}>
            {/* neck */}
            <path d="M184,328 L184,384 Q200,394 216,384 L216,328 Z" fill="url(#skin)" />
            <path d="M184,334 Q200,358 216,334 L216,352 Q200,368 184,352 Z" fill={SKIN_SHADE} opacity=".7" />

            {/* ears */}
            <path d="M142,246 Q127,242 129,262 Q132,283 149,285 Z" fill="url(#skin)" stroke="#d8a08f" strokeWidth="1" />
            <path d="M139,256 Q136,266 144,276" stroke="#d39684" strokeWidth="1.4" fill="none" />
            <path d="M258,246 Q273,242 271,262 Q268,283 251,285 Z" fill="url(#skin)" stroke="#d8a08f" strokeWidth="1" />
            <path d="M261,256 Q264,266 256,276" stroke="#d39684" strokeWidth="1.4" fill="none" />

            {/* face */}
            <path
              d="M140,205 Q137,272 158,312 Q178,342 200,350 Q222,342 242,312 Q263,272 260,205 Q200,180 140,205 Z"
              fill="url(#skin)"
              stroke="#d9a593"
              strokeWidth="1.2"
            />
            {/* soft face shading */}
            <path d="M141,215 Q140,272 160,310 Q170,326 182,336 Q160,300 156,250 Z" fill={SKIN_SHADE} opacity=".35" />
            <path d="M140,205 Q200,180 260,205 L260,236 Q200,222 140,236 Z" fill="#c9a3a8" opacity=".25" filter="url(#soft)" />

            {/* nose */}
            <path d="M203,280 L199,290 L204.5,291" stroke="#cf9482" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M198,284 Q196,288 197,290" stroke="#fff" strokeWidth="1.2" opacity=".7" fill="none" />

            {/* blush */}
            <g style={fade(has('blush') || has('blushStrong'))}>
              <ellipse cx="158" cy="289" rx={has('blushStrong') ? 17 : 13} ry="7.5" fill="#ff98ad" opacity={has('blushStrong') ? 0.55 : 0.32} filter="url(#soft)" />
              <ellipse cx="242" cy="289" rx={has('blushStrong') ? 17 : 13} ry="7.5" fill="#ff98ad" opacity={has('blushStrong') ? 0.55 : 0.32} filter="url(#soft)" />
              <g stroke="#e9788f" strokeWidth="1.2" strokeLinecap="round" opacity=".7">
                <path d="M150,292 l4,-6 M156,293 l4,-6 M162,293 l4,-6" />
                <path d="M234,293 l4,-6 M240,293 l4,-6 M246,292 l4,-6" />
              </g>
            </g>

            {/* eyes */}
            <Eye state={e.left} blink={blink && e.left.mode === 'open'} lookX={lookX} lookY={lookY} starEyes={has('starEyes')} />
            <g transform="translate(400 0) scale(-1 1)">
              <Eye state={e.right} blink={blink && e.right.mode === 'open'} lookX={-lookX} lookY={lookY} starEyes={has('starEyes')} />
            </g>

            {/* tears */}
            <g style={fade(has('tears'))}>
              <path className="tear" d="M150,266 Q146,280 149,290 Q153,296 157,289 Q158,280 150,266 Z" fill="#bfeaff" stroke="#6cc3f0" strokeWidth="1" />
              <path className="tear" style={{ animationDelay: '.6s' }} d="M250,266 Q254,280 251,290 Q247,296 243,289 Q242,280 250,266 Z" fill="#bfeaff" stroke="#6cc3f0" strokeWidth="1" />
            </g>

            {/* mouth */}
            <Mouth kind={mouth} />

            {/* ================= HAIR (front) ================= */}
            <g className="hair-sway">
              {/* side locks */}
              <path d="M136,198 Q126,252 137,304 Q146,264 153,224 Z" fill="url(#hair)" stroke="#a9b8e3" strokeWidth="1" />
              <path d="M264,198 Q276,254 262,306 Q255,266 248,226 Z" fill="url(#hair)" stroke="#a9b8e3" strokeWidth="1" />
              {/* crown */}
              <path
                d="M126,236 Q114,150 160,116 Q200,92 248,110 Q288,136 276,238 Q264,198 240,184 Q200,172 160,184 Q136,198 126,236 Z"
                fill="url(#hair)"
                stroke="#a9b8e3"
                strokeWidth="1.2"
              />
              {/* bangs */}
              <g fill="url(#hair)" stroke="#a9b8e3" strokeWidth="1.1" strokeLinejoin="round">
                <path d="M146,168 Q144,206 138,244 Q156,216 170,194 Z" />
                <path d="M158,162 Q166,208 157,250 Q180,222 188,186 Z" />
                <path d="M176,158 Q190,204 184,242 Q206,216 208,178 Z" />
                <path d="M196,156 Q214,198 213,240 Q230,208 228,174 Z" />
                <path d="M214,158 Q238,194 246,232 Q253,200 244,170 Z" />
                <path d="M232,160 Q260,188 270,228 Q273,196 258,168 Z" />
              </g>
              {/* strand detail */}
              <g stroke="#b5c3ea" strokeWidth="1.2" fill="none" strokeLinecap="round">
                <path d="M160,130 Q176,150 182,180" />
                <path d="M196,118 Q208,140 212,170" />
                <path d="M232,126 Q246,146 248,176" />
                <path d="M168,196 Q166,214 160,232" />
                <path d="M222,192 Q228,210 236,224" />
              </g>
              {/* glossy highlight band */}
              <path d="M150,150 Q200,128 254,150" stroke="#ffffff" strokeWidth="5" opacity=".85" fill="none" strokeLinecap="round" />
              <path d="M162,158 Q200,142 240,158" stroke="#cfe9ff" strokeWidth="2" opacity=".8" fill="none" strokeLinecap="round" />
              {/* rim light */}
              <path d="M126,236 Q114,150 160,116" stroke="#8fe4ff" strokeWidth="2.2" opacity=".6" fill="none" />
            </g>
            {/* ahoge */}
            <g className="ahoge">
              <path d="M196,102 Q188,72 218,54 Q204,78 208,102 Z" fill="url(#hair)" stroke="#a9b8e3" strokeWidth="1" />
            </g>

            {/* brows (drawn over the bangs, anime-style) */}
            <g opacity=".9">
              <g style={tf(171, 221, { y: e.brow.y, rot: e.brow.rot }, 0.4)}>
                <path d="M153,226 Q170,215 190,221" stroke="#55618c" strokeWidth="3.6" fill="none" strokeLinecap="round" />
              </g>
              <g transform="translate(400 0) scale(-1 1)">
                <g style={tf(171, 221, { y: e.brow.rightY ?? e.brow.y, rot: e.brow.rightRot ?? e.brow.rot }, 0.4)}>
                  <path d="M153,226 Q170,215 190,221" stroke="#55618c" strokeWidth="3.6" fill="none" strokeLinecap="round" />
                </g>
              </g>
            </g>

            {/* sweat drop */}
            <g style={fade(has('sweat'))}>
              <path className="sweat" d="M266,196 Q275,212 271,221 Q265,228 259,220 Q258,210 266,196 Z" fill="#cdeeff" stroke="#73c3ee" strokeWidth="1.2" />
            </g>
            {/* playful anger vein */}
            <g style={fade(has('vein'))} className="pulse">
              <g stroke="#ff6f8e" strokeWidth="3" fill="none" strokeLinecap="round" transform="translate(262 160)">
                <path d="M-10,-3 Q-4,-4 -3,-10" />
                <path d="M3,-10 Q4,-4 10,-3" />
                <path d="M10,3 Q4,4 3,10" />
                <path d="M-3,10 Q-4,4 -10,3" />
              </g>
            </g>
            {/* hair shine */}
            <g style={fade(has('shine'))}>
              <Star x={244} y={136} r={8} />
              <Star x={160} y={142} r={4.5} delay={0.7} />
            </g>
          </g>
        </g>

        {/* ================= Floating extras (not tilted with head) ================= */}
        <g style={fade(has('sparkles'))}>
          <Star x={96} y={160} r={9} />
          <Star x={308} y={128} r={11} delay={0.4} />
          <Star x={318} y={262} r={7} delay={0.9} />
          <Star x={84} y={276} r={6} delay={1.3} />
        </g>
        <g style={fade(has('exclaim'), 0.15)} className="pop-in">
          <text x="300" y="130" fontSize="58" fontWeight="800" fill="#e8f8ff" fontFamily="Manrope Variable, sans-serif" filter="url(#glow)">!</text>
        </g>
        <g style={fade(has('question'), 0.2)}>
          <text className="bob" x="296" y="140" fontSize="50" fontWeight="700" fill="#cfe6ff" fontFamily="Manrope Variable, sans-serif">?</text>
        </g>
        <g style={fade(has('notes'))} fill="#bfe8ff" fontFamily="serif">
          <text className="note" x="312" y="170" fontSize="30">♪</text>
          <text className="note" style={{ animationDelay: '.8s' }} x="78" y="200" fontSize="26">♫</text>
          <text className="note" style={{ animationDelay: '1.5s' }} x="300" y="250" fontSize="22">♪</text>
        </g>
        <g style={fade(has('snow'), 0.6)}>
          <Snowflake x={86} y={150} r={9} delay={0} />
          <Snowflake x={318} y={120} r={11} delay={0.6} />
          <Snowflake x={330} y={270} r={7} delay={1.2} />
          <Snowflake x={70} y={290} r={8} delay={1.8} />
          <Snowflake x={200} y={50} r={7} delay={2.4} />
        </g>
      </g>
    </svg>
  )
}

export const Character = memo(CharacterSvg)
