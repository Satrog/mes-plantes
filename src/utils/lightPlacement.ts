import { getCareGuideForPlant, type GaugeLevel } from '../data/careGuides'
import type { Plant } from '../types/models'

export interface RoomLightOption {
  level: GaugeLevel
  label: string
  shortLabel: string
  hint: string
}

export const ROOM_LIGHT_OPTIONS: RoomLightOption[] = [
  {
    level: 1,
    label: 'Coin peu lumineux',
    shortLabel: 'Mi-ombre',
    hint: 'Couloir, fenêtre Nord, > 2 m d’une fenêtre',
  },
  {
    level: 2,
    label: 'Lumière douce indirecte',
    shortLabel: 'Indirecte',
    hint: '1–2 m d’une fenêtre Est/Ouest ou derrière un voilage',
  },
  {
    level: 3,
    label: 'Très lumineux / soleil',
    shortLabel: 'Plein soleil',
    hint: 'Bord de fenêtre Sud, baie vitrée très ensoleillée',
  },
]

export interface PlacementEntry {
  plant: Plant
  lightBadge: string
  tip: string
}

export interface PlacementGroups {
  ideal: PlacementEntry[]
  caution: PlacementEntry[]
  avoid: PlacementEntry[]
}

export function evaluateLightPlacement(
  plants: Plant[],
  roomLight: GaugeLevel,
): PlacementGroups {
  const ideal: PlacementEntry[] = []
  const caution: PlacementEntry[] = []
  const avoid: PlacementEntry[] = []

  const sorted = [...plants]
    .filter((p) => !p.archived)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

  for (const plant of sorted) {
    const guide = getCareGuideForPlant(plant)
    const diff = roomLight - guide.lightLevel

    if (diff === 0) {
      ideal.push({
        plant,
        lightBadge: guide.lightBadge,
        tip: guide.lightBadge,
      })
    } else if (diff === 1) {
      caution.push({
        plant,
        lightBadge: guide.lightBadge,
        tip:
          roomLight === 3
            ? 'Tamisez le soleil direct (voilage) pour éviter les brûlures.'
            : 'Très bien ici tant qu’il n’y a pas de soleil brûlant.',
      })
    } else if (diff === -1) {
      caution.push({
        plant,
        lightBadge: guide.lightBadge,
        tip: 'Toléré, mais rapprochez d’une fenêtre si la croissance ralentit.',
      })
    } else if (diff >= 2) {
      avoid.push({
        plant,
        lightBadge: guide.lightBadge,
        tip: 'Trop fort : risque de feuilles brûlées ou décolorées.',
      })
    } else {
      avoid.push({
        plant,
        lightBadge: guide.lightBadge,
        tip: 'Trop sombre : étiolement et terreau qui sèche trop lentement.',
      })
    }
  }

  return { ideal, caution, avoid }
}
