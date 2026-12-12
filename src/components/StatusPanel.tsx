import { motion } from 'framer-motion'
import { COLLECTIBLE, EXPRESSIONS, type ExpressionId } from '../character/expressions'

interface Props {
  mood: string
  reaction: string
  interactions: number
  progress: number
  discovered: ExpressionId[]
}

export function StatusPanel({ mood, reaction, interactions, progress, discovered }: Props) {
  const found = COLLECTIBLE.filter((e) => discovered.includes(e)).length
  return (
    <section aria-label="Состояние" className="glass rounded-3xl p-4 sm:p-5">
      <dl className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Настроение" value={mood} />
        <Stat label="Реакция" value={reaction} />
        <Stat label="Взаимодействий" value={String(interactions)} />
      </dl>

      <div className="mt-4">
        <div className="mb-1.5 flex items-baseline justify-between text-[0.72rem] uppercase tracking-[0.18em] text-[#8fb3da]">
          <span>Путь к 100%</span>
          <span className="font-semibold tabular-nums text-[#dff4ff]">{progress}%</span>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Прогресс до финала"
        >
          <motion.div className="progress__fill" animate={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} />
          {[25, 50, 75].map((m) => (
            <span key={m} className={`progress__tick ${progress >= m ? 'is-on' : ''}`} style={{ left: `${m}%` }} />
          ))}
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-baseline justify-between text-[0.72rem] uppercase tracking-[0.18em] text-[#8fb3da]">
          <span>Коллекция реакций</span>
          <span className="tabular-nums text-[#dff4ff]">
            {found}/{COLLECTIBLE.length}
          </span>
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {COLLECTIBLE.map((id) => {
            const on = discovered.includes(id)
            return (
              <li
                key={id}
                title={on ? EXPRESSIONS[id].label : 'Ещё не открыто'}
                className={`chip ${on ? 'chip--on' : ''}`}
                aria-label={on ? EXPRESSIONS[id].label : 'Не открыто'}
              >
                {on ? EXPRESSIONS[id].label : '· · ·'}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] px-2 py-2.5 ring-1 ring-white/5">
      <dt className="text-[0.66rem] uppercase tracking-[0.16em] text-[#7fa3cc]">{label}</dt>
      <motion.dd
        key={value}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-1 text-[0.86rem] font-semibold leading-tight text-[#eaf6ff] sm:text-[0.95rem]"
      >
        {value}
      </motion.dd>
    </div>
  )
}
