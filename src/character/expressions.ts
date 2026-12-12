/**
 * Every visual state of the character. Each one changes the actual drawing:
 * eyes, lids, brows, mouth, blush, extras, head tilt, posture, scale and aura.
 */

export type EyeMode = 'open' | 'happy' | 'closed' | 'squeeze' | 'wide'
export type MouthKind =
  | 'smile'
  | 'soft'
  | 'smirk'
  | 'grin'
  | 'laugh'
  | 'o'
  | 'wavy'
  | 'pout'
  | 'frown'
  | 'cat'
  | 'tongue'
  | 'flat'
export type Extra =
  | 'blush'
  | 'blushStrong'
  | 'sweat'
  | 'vein'
  | 'tears'
  | 'sparkles'
  | 'exclaim'
  | 'question'
  | 'notes'
  | 'snow'
  | 'starEyes'
  | 'shine'

export interface EyeState {
  mode: EyeMode
  /** 0 = fully open, 1 = closed (only for mode "open") */
  lid: number
  /** degrees: + lowers inner corner (angry), - lowers outer corner (sad) */
  lidTilt: number
  iris: number
}

export interface ExpressionDef {
  id: ExpressionId
  label: string // shown in the "Реакция" indicator
  left: EyeState
  right: EyeState
  /** brow rotation in degrees (+ = inner end down / angry) and vertical offset */
  brow: { rot: number; y: number; rightRot?: number; rightY?: number }
  mouth: MouthKind
  extras: Extra[]
  head: { tilt: number; x: number; y: number }
  body: { y: number; scale: number; lean: number }
  aura: { color: string; intensity: number }
  /** idle motion flavour */
  motion: 'calm' | 'bounce' | 'shake' | 'shiver' | 'sway' | 'float'
}

export type ExpressionId =
  | 'neutral'
  | 'confident'
  | 'playful'
  | 'surprised'
  | 'embarrassed'
  | 'laughing'
  | 'excited'
  | 'annoyed'
  | 'disappointed'
  | 'cheerful'
  | 'warm'
  | 'wink'
  | 'smug'
  | 'thinking'
  | 'tender'
  | 'starstruck'
  | 'sixeyes'
  | 'finale'

const eye = (mode: EyeMode, lid = 0, lidTilt = 0, iris = 1): EyeState => ({ mode, lid, lidTilt, iris })

const CYAN = '#5fd4ff'
const ICE = '#a9e4ff'
const DEEP = '#3b6dff'
const VIOLET = '#8b7bff'

export const EXPRESSIONS: Record<ExpressionId, ExpressionDef> = {
  neutral: {
    id: 'neutral',
    label: 'спокойно смотрит',
    left: eye('open', 0.12),
    right: eye('open', 0.12),
    brow: { rot: 0, y: 0 },
    mouth: 'soft',
    extras: [],
    head: { tilt: 0, x: 0, y: 0 },
    body: { y: 0, scale: 1, lean: 0 },
    aura: { color: CYAN, intensity: 0.45 },
    motion: 'calm',
  },
  confident: {
    id: 'confident',
    label: 'уверенно улыбается',
    left: eye('open', 0.38, 4),
    right: eye('open', 0.38, 4),
    brow: { rot: -6, y: -3, rightRot: 4, rightY: -6 },
    mouth: 'smirk',
    extras: ['shine'],
    head: { tilt: -4, x: -2, y: -2 },
    body: { y: -4, scale: 1.02, lean: -2 },
    aura: { color: CYAN, intensity: 0.65 },
    motion: 'sway',
  },
  playful: {
    id: 'playful',
    label: 'широко ухмыляется',
    left: eye('happy', 0),
    right: eye('open', 0.2, 2),
    brow: { rot: -8, y: -6 },
    mouth: 'grin',
    extras: ['sparkles'],
    head: { tilt: 6, x: 4, y: -2 },
    body: { y: -6, scale: 1.03, lean: 3 },
    aura: { color: VIOLET, intensity: 0.6 },
    motion: 'bounce',
  },
  surprised: {
    id: 'surprised',
    label: 'удивлён',
    left: eye('wide', 0, 0, 0.82),
    right: eye('wide', 0, 0, 0.82),
    brow: { rot: -10, y: -12 },
    mouth: 'o',
    extras: ['exclaim'],
    head: { tilt: 0, x: 0, y: -6 },
    body: { y: -10, scale: 1.04, lean: 0 },
    aura: { color: ICE, intensity: 0.8 },
    motion: 'shiver',
  },
  embarrassed: {
    id: 'embarrassed',
    label: 'смущён',
    left: eye('open', 0.35, -8),
    right: eye('open', 0.35, -8),
    brow: { rot: -14, y: -4 },
    mouth: 'wavy',
    extras: ['blushStrong', 'sweat'],
    head: { tilt: -7, x: -6, y: 4 },
    body: { y: 4, scale: 0.98, lean: -3 },
    aura: { color: '#9fb8ff', intensity: 0.55 },
    motion: 'shiver',
  },
  laughing: {
    id: 'laughing',
    label: 'смеётся',
    left: eye('squeeze'),
    right: eye('squeeze'),
    brow: { rot: -12, y: -6 },
    mouth: 'laugh',
    extras: ['tears', 'notes'],
    head: { tilt: 8, x: 0, y: -8 },
    body: { y: -8, scale: 1.03, lean: 4 },
    aura: { color: CYAN, intensity: 0.75 },
    motion: 'shake',
  },
  excited: {
    id: 'excited',
    label: 'в восторге',
    left: eye('wide', 0, 0, 1.05),
    right: eye('wide', 0, 0, 1.05),
    brow: { rot: -10, y: -10 },
    mouth: 'laugh',
    extras: ['starEyes', 'sparkles'],
    head: { tilt: -3, x: 0, y: -10 },
    body: { y: -14, scale: 1.05, lean: 0 },
    aura: { color: ICE, intensity: 0.95 },
    motion: 'bounce',
  },
  annoyed: {
    id: 'annoyed',
    label: 'шутливо возмущён',
    left: eye('open', 0.5, 12),
    right: eye('open', 0.5, 12),
    brow: { rot: 16, y: 4 },
    mouth: 'pout',
    extras: ['vein'],
    head: { tilt: -5, x: -4, y: 2 },
    body: { y: 2, scale: 1, lean: -4 },
    aura: { color: DEEP, intensity: 0.55 },
    motion: 'shiver',
  },
  disappointed: {
    id: 'disappointed',
    label: 'драматично разочарован',
    left: eye('open', 0.55, -16, 0.95),
    right: eye('open', 0.55, -16, 0.95),
    brow: { rot: -20, y: 2 },
    mouth: 'frown',
    extras: ['tears'],
    head: { tilt: 10, x: 6, y: 10 },
    body: { y: 12, scale: 0.97, lean: 5 },
    aura: { color: '#4b5d9a', intensity: 0.35 },
    motion: 'float',
  },
  cheerful: {
    id: 'cheerful',
    label: 'сияет',
    left: eye('happy'),
    right: eye('happy'),
    brow: { rot: -6, y: -6 },
    mouth: 'grin',
    extras: ['blush', 'notes'],
    head: { tilt: 5, x: 2, y: -4 },
    body: { y: -6, scale: 1.02, lean: 2 },
    aura: { color: CYAN, intensity: 0.8 },
    motion: 'bounce',
  },
  warm: {
    id: 'warm',
    label: 'обнимает',
    left: eye('closed'),
    right: eye('closed'),
    brow: { rot: -8, y: -2 },
    mouth: 'smile',
    extras: ['blush', 'snow'],
    head: { tilt: -6, x: 0, y: 4 },
    body: { y: 6, scale: 1.07, lean: 0 },
    aura: { color: '#ffd9b8', intensity: 0.85 },
    motion: 'float',
  },
  wink: {
    id: 'wink',
    label: 'подмигивает',
    left: eye('open', 0.15, 2),
    right: eye('happy'),
    brow: { rot: -4, y: -4, rightRot: 8, rightY: 2 },
    mouth: 'tongue',
    extras: ['shine'],
    head: { tilt: 7, x: 3, y: -2 },
    body: { y: -3, scale: 1.02, lean: 3 },
    aura: { color: VIOLET, intensity: 0.6 },
    motion: 'sway',
  },
  smug: {
    id: 'smug',
    label: 'хитро щурится',
    left: eye('open', 0.55, 6),
    right: eye('open', 0.55, 6),
    brow: { rot: 4, y: 0, rightRot: -8, rightY: -6 },
    mouth: 'cat',
    extras: [],
    head: { tilt: -8, x: -4, y: 0 },
    body: { y: 0, scale: 1.01, lean: -3 },
    aura: { color: VIOLET, intensity: 0.55 },
    motion: 'sway',
  },
  thinking: {
    id: 'thinking',
    label: 'задумался',
    left: eye('open', 0.3, 0),
    right: eye('open', 0.3, 0),
    brow: { rot: 6, y: 0, rightRot: -8, rightY: -6 },
    mouth: 'flat',
    extras: ['question'],
    head: { tilt: 9, x: 4, y: 0 },
    body: { y: 0, scale: 1, lean: 2 },
    aura: { color: DEEP, intensity: 0.5 },
    motion: 'calm',
  },
  tender: {
    id: 'tender',
    label: 'искренне улыбается',
    left: eye('open', 0.32, -4),
    right: eye('open', 0.32, -4),
    brow: { rot: -10, y: -2 },
    mouth: 'smile',
    extras: ['blush', 'shine'],
    head: { tilt: -4, x: 0, y: 2 },
    body: { y: 2, scale: 1.03, lean: 0 },
    aura: { color: ICE, intensity: 0.7 },
    motion: 'float',
  },
  starstruck: {
    id: 'starstruck',
    label: 'ослеплён',
    left: eye('wide', 0, 0, 1.1),
    right: eye('wide', 0, 0, 1.1),
    brow: { rot: -12, y: -10 },
    mouth: 'grin',
    extras: ['starEyes', 'blush', 'sparkles'],
    head: { tilt: 4, x: 0, y: -6 },
    body: { y: -8, scale: 1.05, lean: 0 },
    aura: { color: '#d6f4ff', intensity: 1 },
    motion: 'bounce',
  },
  sixeyes: {
    id: 'sixeyes',
    label: 'снял повязку',
    left: eye('wide', 0, 2, 1.08),
    right: eye('wide', 0, 2, 1.08),
    brow: { rot: -4, y: -4, rightRot: 6, rightY: -8 },
    mouth: 'smirk',
    extras: ['starEyes', 'shine'],
    head: { tilt: -3, x: 0, y: -4 },
    body: { y: -8, scale: 1.06, lean: -1 },
    aura: { color: '#9fe8ff', intensity: 1 },
    motion: 'float',
  },
  finale: {
    id: 'finale',
    label: 'тепло смотрит на тебя',
    left: eye('open', 0.22, -6, 1.04),
    right: eye('open', 0.22, -6, 1.04),
    brow: { rot: -10, y: -3 },
    mouth: 'smile',
    extras: ['blush', 'snow', 'shine'],
    head: { tilt: -3, x: 0, y: 0 },
    body: { y: -6, scale: 1.08, lean: 0 },
    aura: { color: '#e8f7ff', intensity: 1 },
    motion: 'float',
  },
}

/** Order used for the "collection" of discovered reactions. */
export const COLLECTIBLE: ExpressionId[] = [
  'neutral',
  'confident',
  'playful',
  'surprised',
  'embarrassed',
  'laughing',
  'excited',
  'annoyed',
  'disappointed',
  'cheerful',
  'warm',
  'wink',
  'smug',
  'thinking',
  'tender',
  'starstruck',
  'sixeyes',
]
