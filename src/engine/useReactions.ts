import { useCallback, useRef, useState } from 'react'
import type { ExpressionId } from '../character/expressions'
import {
  CHEER_ESCALATED,
  COMPLAIN_AGAIN,
  COMPLAIN_REPEAT,
  LINES,
  SMILE_HIGH_MOOD,
  SURPRISE,
  type ActionId,
  type Line,
} from './dialogue'

export type SpecialId = 'pose' | 'snow' | 'secret'

export const SPECIALS: { id: SpecialId; at: number; title: string }[] = [
  { id: 'pose', at: 4, title: 'Фирменная поза' },
  { id: 'snow', at: 8, title: 'Снегопад для Аляски' },
  { id: 'secret', at: 12, title: 'Секретное признание' },
]

export type Effect = 'none' | 'burst' | 'hug' | 'snow' | 'pose' | 'shake'

export interface ReactionState {
  interactions: number
  progress: number
  mood: number // 0..100
  playfulness: number // 0..100
  lastAction: Exclude<ActionId, 'again'> | null
  streak: number
  againStreak: number
  cheerCount: number
  discovered: ExpressionId[]
  unlocked: SpecialId[]
}

export interface Reaction {
  line: Line
  effect: Effect
  /** increments every reaction — used as an animation key */
  id: number
  unlockedNow: SpecialId | null
  newExpression: boolean
}

const initial = (): ReactionState => ({
  interactions: 0,
  progress: 0,
  mood: 50,
  playfulness: 10,
  lastAction: null,
  streak: 0,
  againStreak: 0,
  cheerCount: 0,
  discovered: ['neutral'],
  unlocked: [],
})

const MOOD_DELTA: Record<Exclude<ActionId, 'again'>, number> = {
  smile: 8,
  cheer: 6,
  react: 3,
  compliment: 9,
  hug: 10,
  tease: 4,
  poke: 1,
  pose: 6,
  snow: 8,
  secret: 10,
  reveal: 9,
}
const PLAYFUL: Partial<Record<ActionId, number>> = { cheer: 12, tease: 14, poke: 8, react: 6, reveal: 10 }

const EFFECT: Record<Exclude<ActionId, 'again'>, Effect> = {
  smile: 'burst',
  cheer: 'burst',
  react: 'shake',
  compliment: 'burst',
  hug: 'hug',
  tease: 'burst',
  poke: 'shake',
  pose: 'pose',
  snow: 'snow',
  secret: 'hug',
  reveal: 'burst',
}

export function moodLabel(s: ReactionState): string {
  if (s.playfulness > 45 && s.mood >= 55) return 'игривое'
  if (s.mood >= 88) return 'сияющее'
  if (s.mood >= 72) return 'отличное'
  if (s.mood >= 56) return 'хорошее'
  if (s.mood >= 40) return 'спокойное'
  return 'задумчивое'
}

const clamp = (n: number, a = 0, b = 100) => Math.max(a, Math.min(b, n))

export function useReactions() {
  const [state, setState] = useState<ReactionState>(initial)
  const used = useRef<Map<string, number[]>>(new Map())
  const lastText = useRef<string>('')
  const counter = useRef(0)

  /** Pick a line from a pool, avoiding recent repeats until the pool is exhausted. */
  const pick = useCallback((key: string, pool: Line[], avoidExpr?: ExpressionId): Line => {
    let seen = used.current.get(key) ?? []
    if (seen.length >= pool.length) seen = []
    let candidates = pool.map((_, i) => i).filter((i) => !seen.includes(i) && pool[i].text !== lastText.current)
    if (avoidExpr) {
      const diff = candidates.filter((i) => pool[i].expr !== avoidExpr)
      if (diff.length) candidates = diff
    }
    if (!candidates.length) candidates = pool.map((_, i) => i)
    const idx = candidates[Math.floor(Math.random() * candidates.length)]
    used.current.set(key, [...seen, idx])
    lastText.current = pool[idx].text
    return pool[idx]
  }, [])

  const act = useCallback(
    (action: ActionId, prevExpr: ExpressionId): Reaction => {
      const s = state
      const isAgain = action === 'again'
      const base: Exclude<ActionId, 'again'> = isAgain
        ? s.lastAction ?? (['smile', 'cheer', 'tease', 'compliment'] as const)[Math.floor(Math.random() * 4)]
        : action

      const streak = !isAgain && base === s.lastAction ? s.streak + 1 : isAgain ? s.streak : 1
      const againStreak = isAgain ? s.againStreak + 1 : 0
      const cheerCount = s.cheerCount + (base === 'cheer' ? 1 : 0)
      const interactions = s.interactions + 1

      let line: Line
      let effect: Effect = EFFECT[base]
      if (againStreak >= 3 && base !== 'reveal' && Math.random() < 0.75) {
        line = pick('again', COMPLAIN_AGAIN)
        effect = 'shake'
      } else if (base === 'reveal') {
        line = s.lastAction === null || !s.discovered.includes('sixeyes') ? LINES.reveal[0] : pick('reveal', LINES.reveal.slice(1))
      } else if (streak >= 3 && base !== 'poke' && Math.random() < 0.7) {
        line = pick('repeat', COMPLAIN_REPEAT)
        effect = 'shake'
      } else if (interactions > 2 && !['pose', 'snow', 'secret'].includes(base) && Math.random() < 0.1) {
        line = pick('surprise', SURPRISE)
        effect = 'burst'
      } else if (base === 'cheer' && cheerCount >= 4 && Math.random() < 0.5) {
        line = pick('cheer+', CHEER_ESCALATED)
      } else if (base === 'smile' && s.mood >= 85 && Math.random() < 0.45) {
        line = pick('smile+', SMILE_HIGH_MOOD)
      } else {
        // "Ещё раз" always forces a different expression than the current one
        line = pick(base, LINES[base], isAgain ? prevExpr : undefined)
      }

      const special = ['pose', 'snow', 'secret'].includes(base)
      const gain = special ? 9 : 6 + (base !== s.lastAction ? 2 : 0)
      const progress = clamp(s.progress + gain)

      const unlockedNow = SPECIALS.find((sp) => sp.at === interactions && !s.unlocked.includes(sp.id))?.id ?? null
      const newExpression = !s.discovered.includes(line.expr)

      const next: ReactionState = {
        interactions,
        progress,
        mood: clamp(s.mood + MOOD_DELTA[base] - (streak >= 3 ? 6 : 0)),
        playfulness: clamp(s.playfulness + (PLAYFUL[base] ?? -6)),
        lastAction: base,
        streak,
        againStreak,
        cheerCount,
        discovered: newExpression ? [...s.discovered, line.expr] : s.discovered,
        unlocked: unlockedNow ? [...s.unlocked, unlockedNow] : s.unlocked,
      }
      setState(next)
      counter.current += 1
      return { line, effect, id: counter.current, unlockedNow, newExpression }
    },
    [state, pick],
  )

  const reset = useCallback(() => {
    used.current.clear()
    lastText.current = ''
    setState(initial())
  }, [])

  const discover = useCallback((expr: ExpressionId) => {
    setState((s) => (s.discovered.includes(expr) ? s : { ...s, discovered: [...s.discovered, expr] }))
  }, [])

  return { state, act, reset, discover }
}
