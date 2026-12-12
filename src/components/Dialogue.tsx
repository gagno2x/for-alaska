import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sound } from '../audio/sound'
import { HERO_NAME } from '../engine/dialogue'

/** Types text out character by character, with natural pauses on punctuation. */
export function useTypewriter(text: string, key: number, onDone?: () => void) {
  const [shown, setShown] = useState('')
  const [done, setDone] = useState(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    if (!text) {
      setShown('')
      setDone(true)
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(text)
      setDone(true)
      doneRef.current?.()
      return
    }
    setShown('')
    setDone(false)
    let i = 0
    let timer: number
    const tick = () => {
      i++
      setShown(text.slice(0, i))
      if (i % 2 === 0) sound.blip()
      if (i >= text.length) {
        setDone(true)
        doneRef.current?.()
        return
      }
      const ch = text[i - 1]
      const delay = /[.!?…]/.test(ch) ? 260 : /[,—:]/.test(ch) ? 140 : 28
      timer = window.setTimeout(tick, delay)
    }
    timer = window.setTimeout(tick, 180)
    return () => window.clearTimeout(timer)
  }, [text, key])

  const skip = () => {
    if (done) return
    setShown(text)
    setDone(true)
    doneRef.current?.()
  }
  return { shown, done, skip }
}

interface Props {
  text: string
  lineKey: number
  waiting: boolean
  onTypingChange: (typing: boolean) => void
  onDone?: () => void
}

export function DialogueBubble({ text, lineKey, waiting, onTypingChange, onDone }: Props) {
  const { shown, done, skip } = useTypewriter(text, lineKey, onDone)

  useEffect(() => {
    onTypingChange(!done)
  }, [done, onTypingChange])

  return (
    <AnimatePresence mode="wait">
      {text && (
        <motion.div
          key="bubble"
          initial={{ opacity: 0, y: 18, scale: 0.94, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: 10, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          className="bubble relative w-full cursor-pointer select-none"
          onClick={skip}
          role="status"
          aria-live="polite"
          title={done ? undefined : 'Нажми, чтобы дочитать сразу'}
        >
          <div className="mb-2 flex items-center gap-2">
            <span className="font-display text-[1.05rem] italic tracking-wide text-[#bfeaff]">{HERO_NAME}</span>
            <span className="h-px flex-1 bg-gradient-to-r from-[#5fd4ff]/40 to-transparent" />
          </div>
          <motion.p
            key={lineKey}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            className="min-h-[3.2em] text-[1.02rem] leading-relaxed text-[#eaf4ff] sm:text-[1.1rem]"
          >
            {shown}
            {!done && <span className="caret" aria-hidden="true" />}
            <span className="sr-only">{text}</span>
          </motion.p>
          <div className="mt-2 flex h-5 items-center justify-end" aria-hidden="true">
            {done && waiting && (
              <span className="waiting flex items-center gap-1.5 text-[0.72rem] uppercase tracking-[0.2em] text-[#8fb8e0]">
                ждёт тебя
                <i />
                <i />
                <i />
              </span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
