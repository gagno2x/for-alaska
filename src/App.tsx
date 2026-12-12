import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Background } from './components/Background'
import { Stage, type RevealPhase } from './components/Stage'
import { useGojoAssets } from './character/assets'
import { DialogueBubble } from './components/Dialogue'
import { ActionButton } from './components/ActionButton'
import { StatusPanel } from './components/StatusPanel'
import { Finale, Gate, Toast, type ToastData } from './components/Overlays'
import { CursorGlow } from './components/CursorGlow'
import {
  IconHeartSnow,
  IconHug,
  IconLetter,
  IconMask,
  IconMusic,
  IconPose,
  IconRepeat,
  IconReplay,
  IconSmile,
  IconSnow,
  IconSound,
  IconSpark,
  IconTease,
  IconEye,
} from './components/Icons'
import { EXPRESSIONS, type ExpressionId } from './character/expressions'
import { BLINDFOLD_BACK, EYES_BACK, HERO_NAME, INTRO, REVEAL_AFTER, type ActionId, type Line } from './engine/dialogue'
import { SPECIALS, moodLabel, useReactions, type Effect, type SpecialId } from './engine/useReactions'
import { sound } from './audio/sound'

type Phase = 'gate' | 'intro' | 'play' | 'finale'

const IDLE_LINES: Line[] = [
  { expr: 'thinking', text: 'Эй, ты ещё тут? Я, между прочим, никуда не тороплюсь. Но скучаю.' },
  { expr: 'smug', text: 'Тишина... Ты что, засмотрелась на меня? Понимаю.' },
  { expr: 'disappointed', text: 'Аляска-а-а... Нажми что-нибудь, мне одиноко.' },
]

const ACTIONS: { id: Exclude<ActionId, 'poke' | 'reveal' | SpecialId>; label: string; hint: string; icon: ReactNode }[] = [
  { id: 'smile', label: 'Улыбнись Аляске', hint: 'особая улыбка', icon: <IconSmile /> },
  { id: 'cheer', label: 'Развесели меня', hint: 'шутки и обаяние', icon: <IconSpark /> },
  { id: 'react', label: 'Покажи свою реакцию', hint: 'случайная эмоция', icon: <IconMask /> },
  { id: 'compliment', label: 'Скажи что-нибудь приятное', hint: 'совершенно искренне', icon: <IconHeartSnow /> },
  { id: 'hug', label: 'Обними виртуально', hint: 'тепло и свет', icon: <IconHug /> },
  { id: 'tease', label: 'Подразни Аляску', hint: 'немного хитрости', icon: <IconTease /> },
]

const SPECIAL_ICON: Record<SpecialId, ReactNode> = { pose: <IconPose />, snow: <IconSnow />, secret: <IconLetter /> }

export default function App() {
  const [phase, setPhase] = useState<Phase>('gate')
  const [bgOn, setBgOn] = useState(false)
  const [charOn, setCharOn] = useState(false)
  const [line, setLine] = useState<Line | null>(null)
  const [lineKey, setLineKey] = useState(0)
  const [expression, setExpression] = useState<ExpressionId>('neutral')
  const [talking, setTalking] = useState(false)
  const [effect, setEffect] = useState<Effect>('none')
  const [effectKey, setEffectKey] = useState(0)
  const [burst, setBurst] = useState(0)
  const [snow, setSnow] = useState(0)
  const [toast, setToast] = useState<ToastData | null>(null)
  const [sfx, setSfx] = useState(true)
  const [music, setMusic] = useState(false)
  const [finaleSeen, setFinaleSeen] = useState(false)
  const [introStep, setIntroStep] = useState(-1)
  const [reveal, setReveal] = useState<RevealPhase>('none')
  const [removingIndex, setRemovingIndex] = useState(0)
  const assets = useGojoAssets()
  const calibrate = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('calibrate')
  const revealRef = useRef<RevealPhase>('none')
  revealRef.current = reveal
  const pendingReveal = useRef(false)
  const revealCount = useRef(0)
  // the blindfold scene exists only when the illustrations are supplied
  const hasBlindfold = assets.status === 'ready'
  const revealBusy = reveal === 'removing' || reveal === 'flash' || reveal === 'closeup'

  const { state, act, reset, discover } = useReactions()
  const timers = useRef<number[]>([])
  const restTimer = useRef<number>(0)
  const idleTimer = useRef<number>(0)
  const pendingFinale = useRef(false)

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    window.clearTimeout(restTimer.current)
    window.clearTimeout(idleTimer.current)
  }
  useEffect(() => clearTimers, [])

  const say = useCallback((l: Line) => {
    setLine(l)
    setLineKey((k) => k + 1)
    setExpression(l.expr)
  }, [])

  const showToast = (title: string, text: string) => {
    const id = Date.now()
    setToast({ id, title, text })
    later(() => setToast((t) => (t?.id === id ? null : t)), 3400)
  }

  /* ----------------------------- intro ----------------------------- */
  const startIntro = useCallback(() => {
    clearTimers()
    pendingFinale.current = false
    pendingReveal.current = false
    setReveal('none')
    setPhase('intro')
    setLine(null)
    setIntroStep(-1)
    setExpression('neutral')
    setCharOn(false)
    setBgOn(true)
    later(() => setCharOn(true), 1500)
    later(() => setIntroStep(0), 2900)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (phase !== 'intro' || introStep < 0) return
    if (introStep >= INTRO.length) {
      setPhase('play')
      return
    }
    say(INTRO[introStep])
    discover(INTRO[introStep].expr)
  }, [introStep, phase, say, discover])

  const onLineDone = useCallback(() => {
    if (phase === 'intro') {
      later(() => setIntroStep((s) => s + 1), 1300)
      return
    }
    if (phase === 'play') {
      if (pendingReveal.current) {
        pendingReveal.current = false
        runReveal()
        return
      }
      if (pendingFinale.current) {
        pendingFinale.current = false
        later(() => {
          setPhase('finale')
          setReveal('none')
          setExpression('finale')
          setEffect('hug')
          setEffectKey((k) => k + 1)
          setSnow((s) => s + 1)
          sound.finale()
        }, 1400)
        return
      }
      // drift back to a resting face after a while
      window.clearTimeout(restTimer.current)
      restTimer.current = window.setTimeout(() => {
        if (revealRef.current !== 'none') return
        setExpression(state.mood >= 80 ? 'confident' : 'neutral')
      }, 7000)
      // gentle nudge when nothing happens
      window.clearTimeout(idleTimer.current)
      idleTimer.current = window.setTimeout(() => {
        say(IDLE_LINES[Math.floor(Math.random() * IDLE_LINES.length)])
      }, 26000)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, state.mood, say])

  const skipIntro = () => {
    clearTimers()
    setCharOn(true)
    setBgOn(true)
    setIntroStep(INTRO.length)
    say({ expr: 'confident', text: 'Нетерпеливая, да? Мне нравится. Ну, выбирай, Аляска.' })
    setPhase('play')
  }

  /* ------------------------ blindfold reveal ------------------------ */
  // Hand rises → blindfold slides off (removing frames) → flash → Six Eyes close-up → revealed.
  const runReveal = () => {
    const frames = assets.status === 'ready' ? Math.max(1, assets.removing.length) : 2
    const step = 780
    setReveal('removing')
    setRemovingIndex(0)
    sound.hug()
    for (let i = 1; i < frames; i++) later(() => setRemovingIndex(i), step * i)
    const tFlash = step * frames + 250
    later(() => {
      setReveal('flash')
      setBurst((b) => b + 1)
      sound.chime()
    }, tFlash)
    later(() => {
      setReveal('closeup')
      setExpression('sixeyes')
      discover('sixeyes')
    }, tFlash + 650)
    later(() => {
      setReveal('revealed')
      const after = revealCount.current === 0 ? REVEAL_AFTER[0] : REVEAL_AFTER[1 + Math.floor(Math.random() * (REVEAL_AFTER.length - 1))]
      revealCount.current += 1
      say(after)
    }, tFlash + 650 + 3000)
  }

  const coverEyes = () => {
    if (phase !== 'play' || revealBusy) return
    setReveal('none')
    sound.click()
    say(hasBlindfold ? BLINDFOLD_BACK : EYES_BACK)
  }

  /* --------------------------- interactions ------------------------ */
  const handle = (action: ActionId) => {
    if (phase !== 'play' || revealBusy) return
    window.clearTimeout(restTimer.current)
    window.clearTimeout(idleTimer.current)
    const isReveal = action === 'reveal' || (action === 'again' && state.lastAction === 'reveal')
    // any other interaction puts the blindfold back on first
    if (!isReveal && reveal === 'revealed') setReveal('none')
    const r = act(action, expression)
    if (isReveal) {
      setReveal('none')
      pendingReveal.current = true
    }
    say(r.line)
    setEffect(r.effect)
    setEffectKey((k) => k + 1)
    if (r.effect === 'snow') setSnow((s) => s + 1)
    if (r.effect !== 'shake') setBurst((b) => b + 1)

    if (action === 'poke') sound.poke()
    else if (r.effect === 'hug') sound.hug()
    else sound.click()

    if (r.unlockedNow) {
      const sp = SPECIALS.find((s) => s.id === r.unlockedNow)!
      later(() => {
        sound.chime()
        showToast('Открыта особая реакция', sp.title)
      }, 600)
    } else if (r.newExpression) {
      showToast('Новая эмоция в коллекции', EXPRESSIONS[r.line.expr].label)
    }

    if (!finaleSeen && state.progress < 100 && wouldReach100(action)) {
      pendingFinale.current = true
    }
  }

  // mirrors the progress gain inside useReactions
  const wouldReach100 = (action: ActionId) => {
    const base = action === 'again' ? state.lastAction : action
    const special = base === 'pose' || base === 'snow' || base === 'secret'
    const gain = special ? 9 : 6 + (base !== state.lastAction ? 2 : 0)
    return state.progress + gain >= 100
  }

  const restart = () => {
    reset()
    setFinaleSeen(false)
    startIntro()
  }

  const stay = () => {
    setFinaleSeen(true)
    setPhase('play')
    say({ expr: 'cheerful', text: 'Остаёшься? Вот и отлично. Я всё равно ещё не все шутки рассказал.' })
  }

  const enter = () => {
    sound.unlock()
    sound.click()
    startIntro()
  }

  /* --------------------------- sound toggles ----------------------- */
  const toggleSfx = () => {
    sound.sfxOn = !sfx
    setSfx(!sfx)
  }
  const toggleMusic = () => {
    sound.setMusic(!music)
    setMusic(!music)
  }

  const onTypingChange = useCallback((t: boolean) => setTalking(t), [])

  const playing = phase === 'play' || phase === 'finale'
  const reaction = EXPRESSIONS[expression].label

  return (
    <div className="relative min-h-[100svh] overflow-x-clip text-[#e6f1ff]">
      <Background visible={bgOn || phase === 'gate'} intensity={phase === 'finale' ? 1 : state.progress / 250} burst={burst} snow={snow} />
      <CursorGlow />
      <Toast toast={toast} />

      <AnimatePresence>{phase === 'gate' && <Gate onEnter={enter} />}</AnimatePresence>

      {phase !== 'gate' && (
        <>
          {/* centre light */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-1/2 top-[38%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7fd8ff] blur-[120px] lg:left-[36%]"
            style={{ opacity: charOn ? (phase === 'finale' ? 0.26 : 0.13) : 0, transition: 'opacity 2s ease' }}
          />

          <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-4 pt-4 sm:px-8 sm:pt-6">
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="flex items-center gap-2.5">
              <IconSnow width={18} height={18} className="text-[#8fdcff]" />
              <span className="font-display text-xl italic text-white sm:text-2xl">для Аляски</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="flex items-center gap-2">
              {phase === 'intro' ? (
                <button type="button" className="icon-btn !w-auto px-4 text-sm" onClick={skipIntro}>
                  Пропустить
                </button>
              ) : (
                <button type="button" className="icon-btn" onClick={startIntro} aria-label="Повторить приветствие" title="Повторить приветствие">
                  <IconReplay width={18} height={18} />
                </button>
              )}
              <button type="button" className="icon-btn" onClick={toggleSfx} aria-pressed={sfx} aria-label={sfx ? 'Выключить звуки' : 'Включить звуки'} title={sfx ? 'Звуки: вкл' : 'Звуки: выкл'}>
                <IconSound off={!sfx} width={18} height={18} />
              </button>
              <button
                type="button"
                className={`icon-btn ${music ? 'is-active' : ''}`}
                onClick={toggleMusic}
                aria-pressed={music}
                aria-label={music ? 'Выключить музыку' : 'Включить фоновую музыку'}
                title={music ? 'Музыка: вкл' : 'Музыка: выкл'}
              >
                <IconMusic off={!music} width={18} height={18} />
              </button>
            </motion.div>
          </header>

          <main className="relative z-10 mx-auto grid max-w-7xl items-center gap-6 px-4 pb-10 pt-2 sm:px-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.12fr_1fr] lg:gap-10">
            {/* ---------- left: character + dialogue ---------- */}
            <section aria-label={HERO_NAME} className="flex flex-col items-center">
              <Stage
                expression={expression}
                talking={talking}
                visible={charOn}
                effect={effect}
                effectKey={effectKey}
                finale={phase === 'finale'}
                canPoke={phase === 'play'}
                onPoke={() => handle('poke')}
                assets={assets}
                reveal={reveal}
                removingIndex={removingIndex}
                calibrate={calibrate}
              />
              <div className="relative z-10 -mt-10 w-full max-w-xl sm:-mt-14">
                <DialogueBubble
                  text={line?.text ?? ''}
                  lineKey={lineKey}
                  waiting={phase === 'play'}
                  onTypingChange={onTypingChange}
                  onDone={onLineDone}
                />
              </div>
              {phase === 'play' && state.interactions === 0 && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ delay: 1 }} className="mt-3 text-center text-xs text-[#88a9cf]">
                  Подсказка: можно просто нажать на {HERO_NAME}
                </motion.p>
              )}
              {import.meta.env.DEV && assets.status === 'none' && (
                <p className="mt-3 max-w-md rounded-xl border border-dashed border-[#5fd4ff]/40 px-3 py-2 text-center text-xs text-[#9ccbee]">
                  Иллюстрации не найдены — показан запасной персонаж. Положи картинки в <code>public/gojo/</code> (см. README там же). Это сообщение видно только в режиме разработки.
                </p>
              )}
            </section>

            {/* ---------- right: controls ---------- */}
            <AnimatePresence>
              {playing && (
                <motion.section
                  aria-label="Действия"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-5"
                >
                  <div>
                    <h2 className="font-display mb-3 text-3xl font-medium text-white sm:text-4xl">
                      Что скажешь, <em className="text-[#a9e4ff]">Аляска</em>?
                    </h2>
                    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                      {ACTIONS.map((a, i) => (
                        <ActionButton key={a.id} index={i} label={a.label} hint={a.hint} icon={a.icon} onClick={() => handle(a.id)} disabled={phase !== 'play' || revealBusy} />
                      ))}
                      <div className="min-[420px]:col-span-2">
                        {reveal === 'revealed' ? (
                          <ActionButton index={6} label={hasBlindfold ? 'Надень повязку обратно' : 'Верни обычный взгляд'} hint="на сегодня хватит" icon={<IconEye />} onClick={coverEyes} variant="special" />
                        ) : (
                          <ActionButton
                            index={6}
                            label={hasBlindfold ? `${HERO_NAME}, сними повязку...` : `${HERO_NAME}, открой глаза...`}
                            hint={revealBusy ? 'смотри внимательно' : 'особый момент'}
                            icon={<IconEye />}
                            onClick={() => handle('reveal')}
                            disabled={phase !== 'play' || revealBusy}
                            variant="special"
                          />
                        )}
                      </div>
                      <div className="min-[420px]:col-span-2">
                        <ActionButton
                          index={7}
                          label="Ещё раз!"
                          hint={state.lastAction ? 'то же самое, но по-новому' : 'удиви меня'}
                          icon={<IconRepeat />}
                          onClick={() => handle('again')}
                          disabled={phase !== 'play' || revealBusy}
                          variant="special"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-[0.72rem] uppercase tracking-[0.2em] text-[#7fa3cc]">Особые реакции</p>
                    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
                      {SPECIALS.map((sp, i) => {
                        const locked = !state.unlocked.includes(sp.id)
                        return (
                          <ActionButton
                            key={sp.id}
                            index={8 + i}
                            label={sp.title}
                            icon={SPECIAL_ICON[sp.id]}
                            onClick={() => handle(sp.id)}
                            locked={locked}
                            lockText={`после ${sp.at} взаимодействий`}
                            disabled={phase !== 'play' || revealBusy}
                            variant="special"
                          />
                        )
                      })}
                    </div>
                  </div>

                  <StatusPanel
                    mood={moodLabel(state)}
                    reaction={reaction}
                    interactions={state.interactions}
                    progress={state.progress}
                    discovered={state.discovered}
                  />
                </motion.section>
              )}
            </AnimatePresence>
          </main>
        </>
      )}

      <AnimatePresence>{phase === 'finale' && <Finale onRestart={restart} onStay={stay} />}</AnimatePresence>
    </div>
  )
}
