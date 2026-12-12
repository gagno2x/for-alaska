import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { IconLock } from './Icons'

interface Props {
  label: string
  hint?: string
  icon: ReactNode
  onClick: () => void
  disabled?: boolean
  locked?: boolean
  lockText?: string
  variant?: 'default' | 'special'
  index?: number
}

/** Tactile 3D button: a raised face sits on a darker base and sinks on press. */
export function ActionButton({ label, hint, icon, onClick, disabled, locked, lockText, variant = 'default', index = 0 }: Props) {
  const isDisabled = disabled || locked
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, type: 'spring', stiffness: 300, damping: 26 }}
      onClick={onClick}
      disabled={isDisabled}
      aria-label={locked ? `${label} — откроется позже: ${lockText}` : label}
      className={`btn3d group ${variant === 'special' ? 'btn3d--special' : ''} ${locked ? 'btn3d--locked' : ''}`}
    >
      <span className="btn3d__base" aria-hidden="true" />
      <span className="btn3d__face">
        <span className="btn3d__icon">{locked ? <IconLock /> : icon}</span>
        <span className="flex min-w-0 flex-col items-start text-left">
          <span className="btn3d__label">{locked ? '???' : label}</span>
          {(hint || locked) && <span className="btn3d__hint">{locked ? lockText : hint}</span>}
        </span>
        <span className="btn3d__shine" aria-hidden="true" />
      </span>
    </motion.button>
  )
}
