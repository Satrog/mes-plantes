import { getCareGuideForPlant, type GaugeLevel } from '../data/careGuides'
import type { Plant } from '../types/models'

const ROOMS_STORAGE_KEY = 'mes-plantes:rooms:v1'
const ROOMS_EVENT_NAME = 'mes-plantes:rooms-changed'

export type LightSourceType =
  | 'window_sunny'
  | 'window_indirect'
  | 'grow_lamp'
  | 'low_light'

export interface RoomSpot {
  id: string
  name: string
  lightSource: LightSourceType
  distanceNote: string
}

export interface LightSourceMeta {
  type: LightSourceType
  label: string
  shortLabel: string
  hint: string
  lightLevel: GaugeLevel
  defaultLightNeeds: string
}

export const LIGHT_SOURCE_OPTIONS: LightSourceMeta[] = [
  {
    type: 'window_sunny',
    label: 'Fenêtre ensoleillée',
    shortLabel: 'Fenêtre soleil',
    hint: 'Bord de fenêtre Sud / Ouest, soleil direct',
    lightLevel: 3,
    defaultLightNeeds: 'Très lumineux (près d’une fenêtre ensoleillée)',
  },
  {
    type: 'window_indirect',
    label: 'Près d’une fenêtre (douce)',
    shortLabel: 'Fenêtre douce',
    hint: 'Est / Nord, derrière un voilage ou à 1–2 m',
    lightLevel: 2,
    defaultLightNeeds: 'Lumière douce indirecte (près d’une fenêtre)',
  },
  {
    type: 'grow_lamp',
    label: 'Sous lampe de croissance',
    shortLabel: 'Lampe LED',
    hint: 'Lampe horticole 8–12 h/j, régulière toute l’année',
    lightLevel: 2,
    defaultLightNeeds: 'Sous lampe de croissance (8–12 h/j)',
  },
  {
    type: 'low_light',
    label: 'Coin peu lumineux',
    shortLabel: 'Loin fenêtre',
    hint: 'Couloir, fond de pièce ou > 2,5 m d’une fenêtre',
    lightLevel: 1,
    defaultLightNeeds: 'Mi-ombre / coin peu lumineux',
  },
]

export function getLightSourceMeta(type: LightSourceType): LightSourceMeta {
  return (
    LIGHT_SOURCE_OPTIONS.find((opt) => opt.type === type) ??
    LIGHT_SOURCE_OPTIONS[1]
  )
}

export function readRoomSpots(): RoomSpot[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(ROOMS_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is RoomSpot =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as RoomSpot).id === 'string' &&
        typeof (item as RoomSpot).name === 'string' &&
        typeof (item as RoomSpot).lightSource === 'string',
    )
  } catch {
    return []
  }
}

export function writeRoomSpots(spots: RoomSpot[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(spots))
    window.dispatchEvent(new CustomEvent(ROOMS_EVENT_NAME))
  } catch {
    // Ignore private mode / quota errors
  }
}

export function subscribeRoomSpots(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onChange = () => listener()
  window.addEventListener(ROOMS_EVENT_NAME, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(ROOMS_EVENT_NAME, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export type SpotCompatibility = 'ideal' | 'caution' | 'avoid'

export function evaluatePlantInRoomSpot(
  plant: Plant,
  spot: RoomSpot,
): { status: SpotCompatibility; label: string; tip: string } {
  const meta = getLightSourceMeta(spot.lightSource)
  const guide = getCareGuideForPlant(plant)
  const diff = meta.lightLevel - guide.lightLevel

  if (spot.lightSource === 'grow_lamp') {
    if (guide.lightLevel === 2) {
      return {
        status: 'ideal',
        label: 'Idéal',
        tip: 'Excellente exposition sous lampe LED (20–40 cm au-dessus).',
      }
    }
    if (guide.lightLevel === 3) {
      return {
        status: 'caution',
        label: 'À rapprocher',
        tip: 'Rapprochez la lampe (15–25 cm) ou 12 h/j pour les espèces de plein soleil.',
      }
    }
    return {
      status: 'ideal',
      label: 'Très bien',
      tip: 'Placez-la légèrement en bordure du faisceau de la lampe.',
    }
  }

  if (diff === 0) {
    return { status: 'ideal', label: 'Idéal', tip: guide.lightBadge }
  }
  if (Math.abs(diff) === 1) {
    return {
      status: 'caution',
      label: 'À surveiller',
      tip:
        diff > 0
          ? 'Ajoutez un voilage si le soleil direct tape sur les feuilles.'
          : 'Toléré, mais rapprochez de la fenêtre en hiver.',
    }
  }
  return {
    status: 'avoid',
    label: 'À déplacer',
    tip:
      diff > 0
        ? 'Trop ensoleillé : risque de brûlures foliaires.'
        : 'Manque de lumière : privilégiez une fenêtre ou une lampe.',
  }
}
