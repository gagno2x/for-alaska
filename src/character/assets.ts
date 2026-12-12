import { useEffect, useState } from 'react'
import type { ExpressionId } from './expressions'

/**
 * Image-based character system.
 * Images live in /public/gojo and are described by /public/gojo/manifest.json.
 * Every slot is optional — missing slots fall back along FALLBACK chains, and if
 * the base "blindfold" image is missing the site uses the built-in SVG character.
 */

export type Slot =
  | 'blindfold'
  | 'smile'
  | 'laugh'
  | 'embarrassed'
  | 'surprised'
  | 'playful'
  | 'serious'
  | 'revealed'
  | 'sixeyes'

export type Point = [number, number]

export interface GojoManifest {
  files: Partial<Record<Slot, string>>
  /** frames of the blindfold-removal movement, in order */
  removing: string[]
  /** CSS object-position for all images (where the face is) */
  focus: string
  /** true if the images have a transparent background (no edge mask needed) */
  cutout: boolean
  /** eye centres in the 4:5 stage frame, 0..1 — used for the glow and the camera */
  eyes: { revealed: [Point, Point]; sixeyes: [Point, Point] }
}

export interface GojoAssets {
  status: 'loading' | 'ready' | 'none'
  manifest: GojoManifest
  /** resolved URLs of images that actually loaded */
  urls: Partial<Record<Slot, string>>
  removing: string[]
}

export const DEFAULT_MANIFEST: GojoManifest = {
  files: {
    blindfold: 'blindfold.webp',
    smile: 'smile.webp',
    laugh: 'laugh.webp',
    embarrassed: 'embarrassed.webp',
    surprised: 'surprised.webp',
    playful: 'playful.webp',
    serious: 'serious.webp',
    revealed: 'revealed.webp',
    sixeyes: 'sixeyes.webp',
  },
  removing: ['removing-1.webp', 'removing-2.webp', 'removing-3.webp'],
  focus: '50% 22%',
  cutout: false,
  eyes: {
    revealed: [
      [0.42, 0.4],
      [0.58, 0.4],
    ],
    sixeyes: [
      [0.32, 0.5],
      [0.68, 0.5],
    ],
  },
}

/** Which illustration each expression uses. */
export const EXPR_TO_SLOT: Record<ExpressionId, Slot> = {
  neutral: 'blindfold',
  confident: 'smile',
  playful: 'playful',
  surprised: 'surprised',
  embarrassed: 'embarrassed',
  laughing: 'laugh',
  excited: 'laugh',
  annoyed: 'serious',
  disappointed: 'serious',
  cheerful: 'smile',
  warm: 'smile',
  wink: 'playful',
  smug: 'playful',
  thinking: 'serious',
  tender: 'smile',
  starstruck: 'surprised',
  sixeyes: 'revealed',
  finale: 'revealed',
}

const FALLBACK: Record<Slot, Slot[]> = {
  blindfold: [],
  smile: ['blindfold'],
  laugh: ['smile', 'playful', 'blindfold'],
  embarrassed: ['smile', 'blindfold'],
  surprised: ['blindfold'],
  playful: ['smile', 'blindfold'],
  serious: ['blindfold'],
  revealed: ['sixeyes', 'smile', 'blindfold'],
  sixeyes: ['revealed'],
}

export function resolveSlot(urls: Partial<Record<Slot, string>>, slot: Slot): string | undefined {
  if (urls[slot]) return urls[slot]
  for (const s of FALLBACK[slot]) if (urls[s]) return urls[s]
  return undefined
}

const BASE = `${import.meta.env.BASE_URL}gojo/`

function loadOne(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => (img.decode ? img.decode().catch(() => undefined) : Promise.resolve()).then(() => resolve(url))
    img.onerror = () => resolve(null)
    img.src = url
  })
}

const EXTS = ['webp', 'png', 'jpg', 'jpeg']

/** Loads a file; if it is missing, tries the same name with the other common extensions. */
async function preload(file: string): Promise<string | null> {
  const url = /^(https?:|data:|\/)/.test(file) ? file : BASE + file
  const first = await loadOne(url)
  if (first) return first
  const m = url.match(/^(.*)\.(webp|png|jpe?g)$/i)
  if (!m) return null
  for (const ext of EXTS) {
    if (ext === m[2].toLowerCase()) continue
    const alt = await loadOne(`${m[1]}.${ext}`)
    if (alt) return alt
  }
  return null
}

export function useGojoAssets(): GojoAssets {
  const [assets, setAssets] = useState<GojoAssets>({ status: 'loading', manifest: DEFAULT_MANIFEST, urls: {}, removing: [] })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      let manifest = DEFAULT_MANIFEST
      try {
        const res = await fetch(`${BASE}manifest.json`, { cache: 'no-cache' })
        if (res.ok) {
          const m = (await res.json()) as Partial<GojoManifest>
          manifest = {
            ...DEFAULT_MANIFEST,
            ...m,
            files: { ...DEFAULT_MANIFEST.files, ...m.files },
            eyes: { ...DEFAULT_MANIFEST.eyes, ...m.eyes },
          }
        }
      } catch {
        /* no manifest — use defaults */
      }
      const entries = Object.entries(manifest.files) as [Slot, string][]
      const [loaded, frames] = await Promise.all([
        Promise.all(entries.map(async ([slot, file]) => [slot, file ? await preload(file) : null] as const)),
        Promise.all(manifest.removing.map(preload)),
      ])
      if (cancelled) return
      const urls: Partial<Record<Slot, string>> = {}
      for (const [slot, url] of loaded) if (url) urls[slot] = url
      setAssets({
        status: urls.blindfold ? 'ready' : 'none',
        manifest,
        urls,
        removing: frames.filter((f): f is string => !!f),
      })
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return assets
}
