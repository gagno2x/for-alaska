import { useEffect, useRef } from 'react'

interface Props {
  visible: boolean
  /** 0..1 — particle density / glow, raised during the finale */
  intensity: number
  /** Increment to fire a one-off particle burst from the centre */
  burst: number
  snow: number
}

interface P {
  x: number
  y: number
  z: number
  r: number
  vx: number
  vy: number
  a: number
  tw: number
  kind: 'dot' | 'flake' | 'spark'
  life?: number
}

export function Background({ visible, intensity, burst, snow }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const intensityRef = useRef(intensity)
  const parts = useRef<P[]>([])
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  intensityRef.current = intensity

  useEffect(() => {
    const c = canvas.current!
    const ctx = c.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let raf = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const spawn = (y?: number): P => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      z: 0.3 + Math.random() * 0.9,
      r: 0.6 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.08 - Math.random() * 0.25,
      a: 0.2 + Math.random() * 0.6,
      tw: Math.random() * Math.PI * 2,
      kind: Math.random() < 0.12 ? 'flake' : 'dot',
    })

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      c.width = w * dpr
      c.height = h * dpr
      c.style.width = `${w}px`
      c.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.round(Math.min(110, (w * h) / 14000))
      parts.current = Array.from({ length: target }, () => spawn())
    }
    resize()
    window.addEventListener('resize', resize)

    const onMove = (e: PointerEvent) => {
      mouse.current.tx = (e.clientX / w - 0.5) * 2
      mouse.current.ty = (e.clientY / h - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove)

    const drawFlake = (x: number, y: number, r: number) => {
      ctx.beginPath()
      for (let i = 0; i < 3; i++) {
        const ang = (i * Math.PI) / 3
        ctx.moveTo(x - Math.cos(ang) * r, y - Math.sin(ang) * r)
        ctx.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r)
      }
      ctx.stroke()
    }

    let t = 0
    const frame = () => {
      t += 1
      const m = mouse.current
      m.x += (m.tx - m.x) * 0.04
      m.y += (m.ty - m.y) * 0.04
      const k = intensityRef.current
      ctx.clearRect(0, 0, w, h)

      const list = parts.current
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        if (!reduce) {
          p.x += p.vx * (1 + k)
          p.y += p.vy * (1 + k * 0.8)
        }
        p.tw += 0.02
        if (p.life !== undefined) {
          p.life -= 1
          p.vy += p.kind === 'flake' ? 0.004 : 0.01
          p.vx *= 0.985
          if (p.life <= 0) {
            list.splice(i, 1)
            continue
          }
        } else if (p.y < -10) {
          Object.assign(p, spawn(h + 10))
        } else if (p.y > h + 20) {
          list.splice(i, 1)
          continue
        }
        const px = p.x - m.x * 14 * p.z
        const py = p.y - m.y * 10 * p.z
        const fadeLife = p.life !== undefined ? Math.min(1, p.life / 40) : 1
        const alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw)) * fadeLife * (0.75 + k * 0.4)
        if (p.kind === 'flake') {
          ctx.strokeStyle = `rgba(220,244,255,${alpha})`
          ctx.lineWidth = 1
          drawFlake(px, py, p.r * 2.6)
        } else {
          const g = ctx.createRadialGradient(px, py, 0, px, py, p.r * 4 * p.z)
          g.addColorStop(0, `rgba(190,236,255,${alpha})`)
          g.addColorStop(1, 'rgba(90,180,255,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(px, py, p.r * 4 * p.z, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // radial burst from the character
  useEffect(() => {
    if (!burst) return
    const w = window.innerWidth
    const h = window.innerHeight
    const cx = w < 1024 ? w / 2 : w * 0.36
    const cy = h * 0.42
    for (let i = 0; i < 36; i++) {
      const ang = Math.random() * Math.PI * 2
      const sp = 1.5 + Math.random() * 3.5
      parts.current.push({
        x: cx,
        y: cy,
        z: 1,
        r: 0.8 + Math.random() * 1.6,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 1,
        a: 0.9,
        tw: 0,
        kind: Math.random() < 0.3 ? 'flake' : 'spark',
        life: 70 + Math.random() * 40,
      })
    }
  }, [burst])

  // snowfall from the top
  useEffect(() => {
    if (!snow) return
    const w = window.innerWidth
    for (let i = 0; i < 70; i++) {
      parts.current.push({
        x: Math.random() * w,
        y: -20 - Math.random() * 300,
        z: 0.6 + Math.random() * 0.6,
        r: 1 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.6,
        vy: 0.8 + Math.random() * 1.4,
        a: 0.9,
        tw: Math.random() * 6,
        kind: 'flake',
        life: 380 + Math.random() * 200,
      })
    }
  }, [snow])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden" style={{ opacity: visible ? 1 : 0, transition: 'opacity 1.6s ease' }}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#0d1a3d_0%,#060b1d_45%,#03050d_100%)]" />
      <div
        className="glow-orb absolute left-[8%] top-[12%] h-[42vmax] w-[42vmax] rounded-full bg-[#1e5bff] blur-[120px]"
        style={{ opacity: 0.16 + intensity * 0.14 }}
      />
      <div
        className="glow-orb absolute bottom-[-10%] right-[2%] h-[36vmax] w-[36vmax] rounded-full bg-[#21c7ff] blur-[120px]"
        style={{ opacity: 0.1 + intensity * 0.16, animationDelay: '-6s' }}
      />
      <div className="light-sweep absolute inset-0" />
      <canvas ref={canvas} className="absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,.55)_100%)]" />
    </div>
  )
}
