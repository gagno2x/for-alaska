import { useEffect, useRef } from 'react'

/**
 * The cursor itself is a native CSS cursor (see index.css) — it never lags or
 * flickers. This adds only a soft trailing glow + tiny sparkles on click.
 * Disabled on touch devices and for reduced motion.
 */
export function CursorGlow() {
  const glow = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return

    const el = glow.current!
    let x = -200
    let y = -200
    let tx = -200
    let ty = -200
    let raf = 0
    let visible = false

    const loop = () => {
      x += (tx - x) * 0.18
      y += (ty - y) * 0.18
      el.style.transform = `translate3d(${x - 22}px, ${y - 22}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX
      ty = e.clientY
      if (!visible) {
        x = tx
        y = ty
        visible = true
        el.style.opacity = '1'
      }
      const interactive = (e.target as Element | null)?.closest?.('button:not(:disabled), a, [role="button"]')
      el.classList.toggle('is-hover', !!interactive)
    }
    const leave = () => {
      visible = false
      el.style.opacity = '0'
    }
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !layer.current) return
      for (let i = 0; i < 6; i++) {
        const s = document.createElement('span')
        s.className = 'click-spark'
        const ang = (i / 6) * Math.PI * 2 + Math.random() * 0.4
        s.style.left = `${e.clientX}px`
        s.style.top = `${e.clientY}px`
        s.style.setProperty('--dx', `${Math.cos(ang) * 26}px`)
        s.style.setProperty('--dy', `${Math.sin(ang) * 26}px`)
        layer.current.appendChild(s)
        window.setTimeout(() => s.remove(), 650)
      }
    }

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
      <div ref={glow} className="cursor-glow" />
      <div ref={layer} />
    </div>
  )
}
