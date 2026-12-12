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

const EYE_WHITE = 'M147,259 Q155,244 174,243 Q190,244 196,252 L191,262 Q183,268 170,268 Q155,267 147,259 Z'
const LASH = 'M143,259 Q153,239 174,239 Q193,240 199,251'
const LID = 'M132,196 L210,196 L210,252 L199,251 Q193,240 174,239 Q153,239 143,259 L132,260 Z'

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
  const lidPx = lid * 24
  const tilt = state.lidTilt

  return (
    <g>
      {/* ---- open / wide eye ---- */}
      <g style={fade(isOpen, 0.18)}>
        <g clipPath="url(#eyeClip)">
          <path d={EYE_WHITE} fill="url(#eyeWhite)" />
          <g style={tf(171, 256, { x: lookX * 3.2, y: lookY * 2.2, s: state.iris }, 0.35)}>
            <ellipse cx="172" cy="256" rx="11.2" ry="12.6" fill="url(#iris)" />
            <ellipse cx="172" cy="256" rx="11.2" ry="12.6" fill="none" stroke="#0a2a5e" strokeWidth="1.6" />
            <path d="M160.8,252 Q172,241 183.2,252 Q172,247 160.8,252 Z" fill="#0b2f6b" opacity=".75" />
            <ellipse cx="172" cy="257" rx="4.2" ry="6.4" fill="#06142f" />
            <path d="M163,260 Q171,268 179,260" stroke="#9ef1ff" strokeWidth="1.6" fill="none" opacity=".7" />
            {starEyes ? (
              <path
                className="twinkle"
                d="M171,248 L173.2,254.6 L180,255 L174.6,259 L176.6,265.6 L171,261.6 L165.4,265.6 L167.4,259 L162,255 L168.8,254.6 Z"
                fill="#ffffff"
              />
            ) : (
              <>
                <circle cx="166.5" cy="251" r="3" fill="#fff" />
                <circle cx="176.5" cy="261" r="1.4" fill="#fff" opacity=".85" />
              </>
            )}
          </g>
          {/* shadow cast by the upper lid */}
          <path d="M149,255 Q160,246 173,247 Q187,247 193,255 L193,243 L149,243 Z" fill="#7d93c8" opacity=".28" />
          <g style={tf(171, 256, { y: lidPx, rot: tilt }, 0.22)}>
            <path d={LID} fill="url(#skin)" />
          </g>
        </g>
        <g style={tf(171, 256, { y: lidPx, rot: tilt }, 0.22)}>
          <path d={LASH} stroke={LINE} strokeWidth="4.6" fill="none" strokeLinecap="round" />
          <path d="M146,257 L135,251 L139,259 Z" fill={LINE} stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M196,249 L201,253" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
                  </g>
        <path d="M161,267.5 Q173,270 184,265.5" stroke="#b08a8e" strokeWidth="1" fill="none" opacity=".45" />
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
            <path d="M18,520 C24,432 80,398 146,386 L176,372 L224,372 L254,386 C320,398 376,432 382,520 Z" fill="url(#coat)" />
            {/* rim light on shoulders */}
            <path d="M18,520 C24,432 80,398 146,386" stroke="#6fd6ff" strokeOpacity=".45" strokeWidth="2.5" fill="none" />
            <path d="M382,520 C376,432 320,398 254,386" stroke="#6fd6ff" strokeOpacity=".3" strokeWidth="2.5" fill="none" />
            {/* coat folds */}
            <path d="M96,470 Q110,440 130,425" stroke="#2c3a6a" strokeWidth="2" fill="none" />
            <path d="M304,470 Q290,440 270,425" stroke="#2c3a6a" strokeWidth="2" fill="none" />
            {/* shirt */}
            {/* open shirt: chest + collarbones */}
            <path d="M168,376 L232,376 L200,456 Z" fill="url(#skin)" />
            <path d="M200,404 L200,452" stroke="#d6a291" strokeWidth="1.3" opacity=".6" />
            <path d="M164,394 Q180,402 196,398" stroke="#c98b78" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M236,394 Q220,402 204,398" stroke="#c98b78" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M166,398 Q181,406 195,402" stroke="#fff" strokeWidth="1.2" opacity=".45" fill="none" />
            <path d="M188,418 Q200,428 212,418" stroke="#d6a291" strokeWidth="1.2" opacity=".5" fill="none" />
            <path d="M168,376 L184,380 L200,456 L176,404 Z" fill="#edf3ff" />
            <path d="M232,376 L216,380 L200,456 L224,404 Z" fill="#dde6fa" />
            {/* cord tie */}
            {/* thin chain with a snowflake pendant */}
            <path d="M180,382 Q200,412 220,382" stroke="#bcd3f0" strokeWidth="1.1" fill="none" opacity=".9" />
            <g filter="url(#glow)"><Snowflake x={200} y={414} r={4.5} /></g>
            {/* lapels */}
            <path d="M176,372 L200,456 L186,490 L140,390 Z" fill="url(#lapel)" stroke="#5fc9f5" strokeOpacity=".55" strokeWidth="1.4" />
            <path d="M224,372 L200,456 L214,490 L260,390 Z" fill="url(#lapel)" stroke="#5fc9f5" strokeOpacity=".4" strokeWidth="1.4" />
            {/* snowflake pin — for Alaska */}
            <g filter="url(#glow)" className="pin-glow">
              <Snowflake x={164} y={446} r={8} delay={0} />
            </g>
            <path d="M200,456 L200,520" stroke="#0a0f24" strokeWidth="2" />
            <circle cx="206" cy="470" r="2.6" fill="#8fa3d6" />
            <circle cx="206" cy="500" r="2.6" fill="#8fa3d6" />
          </g>

          {/* ================= HEAD (front) ================= */}
          <g style={headStyle}>
            {/* neck */}
            <path d="M185,326 L183,384 Q200,394 217,384 L215,326 Z" fill="url(#skin)" />
            <path d="M211,340 Q210,362 213,384" stroke="#d6a291" strokeWidth="1.1" fill="none" opacity=".55" />
            <path d="M185,334 Q200,366 215,334 L215,354 Q200,374 185,354 Z" fill={SKIN_SHADE} opacity=".75" />

            {/* ears */}
            <path d="M142,246 Q127,242 129,262 Q132,283 149,285 Z" fill="url(#skin)" stroke="#d8a08f" strokeWidth="1" />
            <path d="M139,256 Q136,266 144,276" stroke="#d39684" strokeWidth="1.4" fill="none" />
            <path d="M258,246 Q273,242 271,262 Q268,283 251,285 Z" fill="url(#skin)" stroke="#d8a08f" strokeWidth="1" />
            <path d="M261,256 Q264,266 256,276" stroke="#d39684" strokeWidth="1.4" fill="none" />

            {/* face */}
            <path
              d="M140,203 Q138,256 147,288 L170,334 Q188,355 200,357 Q212,355 230,334 L253,288 Q262,256 260,203 Q200,178 140,203 Z"
              fill="url(#skin)"
              stroke="#d9a593"
              strokeWidth="1.2"
            />
            {/* soft face shading */}
            <path d="M140,214 Q139,262 148,290 L166,326 Q174,336 182,341 Q164,310 156,284 Q150,262 152,236 Z" fill={SKIN_SHADE} opacity=".38" />
            {/* cheekbones: soft shadow beneath, light on top */}
            <path d="M148,276 Q160,290 172,294 Q160,297 150,289 Z" fill="#e6a99a" opacity=".32" filter="url(#soft)" />
            <path d="M252,276 Q240,290 228,294 Q240,297 250,289 Z" fill="#e6a99a" opacity=".26" filter="url(#soft)" />
            <path d="M152,270 Q162,276 172,277" stroke="#fff" strokeWidth="2" opacity=".35" fill="none" strokeLinecap="round" />
            <path d="M248,270 Q238,276 228,277" stroke="#fff" strokeWidth="2" opacity=".3" fill="none" strokeLinecap="round" />
            {/* jaw line + chin */}
            <path d="M171,335 Q188,354 200,356" stroke="#d9a593" strokeWidth="1.4" fill="none" opacity=".8" />
            <path d="M194,343 Q200,346 206,343" stroke="#d8a291" strokeWidth="1.2" fill="none" opacity=".6" />
            <path d="M140,205 Q200,180 260,205 L260,236 Q200,222 140,236 Z" fill="#c9a3a8" opacity=".25" filter="url(#soft)" />

            {/* nose */}
            <path d="M205,252 Q207,270 209,285" stroke="#d39a87" strokeWidth="1.3" fill="none" opacity=".55" strokeLinecap="round" />
            <path d="M209,285 Q211,290 206,293" stroke="#c98b78" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M193,291 Q197,294 201,292" stroke="#c98b78" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M201,293 Q204,295 206,293" stroke="#c98b78" strokeWidth="1.1" fill="none" opacity=".7" />
            <path d="M200,254 L200,284" stroke="#fff" strokeWidth="1.8" opacity=".55" fill="none" strokeLinecap="round" />
            <circle cx="201" cy="287" r="1.6" fill="#fff" opacity=".6" />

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
              <path d="M136,196 L125,248 L133,306 L143,270 L148,286 L154,224 Z" fill="url(#hair)" stroke="#a9b8e3" strokeWidth="1" />
              <path d="M264,196 L276,250 L266,308 L257,272 L252,288 L246,226 Z" fill="url(#hair)" stroke="#a9b8e3" strokeWidth="1" />
              {/* crown */}
              <path
                d="M126,236 Q114,150 160,116 Q200,92 248,110 Q288,136 276,238 Q264,198 240,184 Q200,172 160,184 Q136,198 126,236 Z"
                fill="url(#hair)"
                stroke="#a9b8e3"
                strokeWidth="1.2"
              />
              {/* bangs */}
              <g fill="url(#hair)" stroke="#a9b8e3" strokeWidth="1.1" strokeLinejoin="round">
                <path d="M146,166 L141,212 L132,246 L150,222 L156,232 L170,192 Z" />
                <path d="M160,160 L164,206 L154,252 L172,228 L178,238 L189,184 Z" />
                <path d="M178,156 L190,200 L183,246 L198,222 L205,230 L209,176 Z" />
                <path d="M198,154 L215,196 L213,242 L225,214 L232,222 L229,172 Z" />
                <path d="M216,156 L239,192 L247,236 L252,210 L258,218 L245,168 Z" />
                <path d="M234,160 L261,188 L272,232 L274,200 L280,206 L259,166 Z" />
                <path d="M186,168 L195,208 L190,232 L204,206 Z" />
                <path d="M124,214 L114,226 L128,224 Z" />
                <path d="M276,212 L288,222 L274,222 Z" />
              </g>
              {/* cel shading under the bangs */}
              <g fill="#c4cfef" opacity=".85">
                <path d="M150,214 L144,240 L156,224 Z" />
                <path d="M166,214 L158,248 L172,228 Z" />
                <path d="M190,212 L185,242 L198,222 Z" />
                <path d="M214,212 L213,238 L224,216 Z" />
                <path d="M240,210 L246,232 L250,212 Z" />
                <path d="M262,206 L270,228 L270,204 Z" />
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
              <path d="M150,150 L170,142 M180,138 L206,133 M214,134 L240,140 M246,143 L256,149" stroke="#ffffff" strokeWidth="5" opacity=".9" fill="none" strokeLinecap="round" />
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
              <g style={tf(171, 228, { y: e.brow.y, rot: e.brow.rot }, 0.4)}>
                <path d="M149,233 L158,227 Q176,222 194,227 L190,230 Q175,227 160,230 Z" fill="#4c577f" stroke="#4c577f" strokeWidth="1.6" strokeLinejoin="round" />
              </g>
              <g transform="translate(400 0) scale(-1 1)">
                <g style={tf(171, 228, { y: e.brow.rightY ?? e.brow.y, rot: e.brow.rightRot ?? e.brow.rot }, 0.4)}>
                  <path d="M149,233 L158,227 Q176,222 194,227 L190,230 Q175,227 160,230 Z" fill="#4c577f" stroke="#4c577f" strokeWidth="1.6" strokeLinejoin="round" />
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
