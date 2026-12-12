import { getCareGuideForPlant, type GaugeLevel } from '../data/careGuides'
import type { Plant } from '../types/models'
import { getLightSourceMeta, type RoomSpot } from './roomsStorage'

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

const LIGHT_AUDIT_IGNORED_KEY = 'mes-plantes:light-audit-ignored:v1'

export function readIgnoredLightPlantIds(): string[] {
  try {
    const raw = window.localStorage.getItem(LIGHT_AUDIT_IGNORED_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

export function writeIgnoredLightPlantIds(ids: string[]): void {
  try {
    window.localStorage.setItem(
      LIGHT_AUDIT_IGNORED_KEY,
      JSON.stringify(Array.from(new Set(ids))),
    )
  } catch {
    // ignore storage quota errors
  }
}

function inferLightLevelFromText(text: string): GaugeLevel | null {
  const norm = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  if (!norm.trim()) return null
  if (
    norm.includes('plein soleil') ||
    norm.includes('soleil direct') ||
    norm.includes('plein sud') ||
    norm.includes('fenetre sud')
  ) {
    return 3
  }
  if (
    norm.includes('mi-ombre') ||
    norm.includes('peu lumineux') ||
    norm.includes('peu de lumiere') ||
    norm.includes('sombre') ||
    norm.includes('couloir') ||
    norm.includes('fenetre nord') ||
    /\bombre\b/.test(norm)
  ) {
    return 1
  }
  if (
    norm.includes('indirecte') ||
    norm.includes('tamisee') ||
    norm.includes('lumiere douce') ||
    norm.includes('lampe')
  ) {
    return 2
  }
  return null
}

export interface LightMismatchEntry {
  plant: Plant
  severity: 'avoid' | 'caution'
  direction: 'too_dark' | 'too_bright'
  currentLabel: string
  idealLabel: string
  recommendation: string
}

export function findLightMismatches(
  plants: Plant[],
  roomSpots: RoomSpot[],
): LightMismatchEntry[] {
  const spotByName = new Map<string, RoomSpot>()
  for (const spot of roomSpots) {
    spotByName.set(spot.name.trim().toLowerCase(), spot)
  }

  const mismatches: LightMismatchEntry[] = []
  const sorted = [...plants]
    .filter((p) => !p.archived)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

  for (const plant of sorted) {
    const guide = getCareGuideForPlant(plant)
    const locKey = plant.location.trim().toLowerCase()
    const matchedSpot = locKey ? spotByName.get(locKey) ?? null : null

    let currentLevel: GaugeLevel | null = null
    let currentLabel = ''

    if (matchedSpot) {
      const meta = getLightSourceMeta(matchedSpot.lightSource)
      currentLevel = meta.lightLevel
      currentLabel = `${matchedSpot.name} (${meta.shortLabel})`
    } else {
      currentLevel = inferLightLevelFromText(`${plant.location} ${plant.lightNeeds}`)
      if (currentLevel !== null) {
        const opt = ROOM_LIGHT_OPTIONS.find((o) => o.level === currentLevel)
        currentLabel = plant.location.trim()
          ? `${plant.location.trim()} (${opt?.shortLabel ?? ''})`
          : (opt?.shortLabel ?? '')
      }
    }

    if (currentLevel === null) continue
    const diff = currentLevel - guide.lightLevel
    if (diff === 0) continue

    const severity: 'avoid' | 'caution' = Math.abs(diff) >= 2 ? 'avoid' : 'caution'
    const direction: 'too_dark' | 'too_bright' = diff < 0 ? 'too_dark' : 'too_bright'
    const idealOpt = ROOM_LIGHT_OPTIONS.find((o) => o.level === guide.lightLevel)
    const idealLabel = idealOpt?.shortLabel ?? guide.lightBadge

    // Suggest an existing configured room that matches the plant's ideal light
    const idealSpot = roomSpots.find(
      (s) =>
        s.id !== matchedSpot?.id &&
        getLightSourceMeta(s.lightSource).lightLevel === guide.lightLevel,
    )

    let recommendation: string
    if (idealSpot) {
      const idealSpotMeta = getLightSourceMeta(idealSpot.lightSource)
      recommendation = `Déplacez-la vers « ${idealSpot.name} » (${idealSpotMeta.shortLabel}).`
    } else if (direction === 'too_dark') {
      recommendation =
        guide.lightLevel === 3
          ? 'Manque de soleil : placez-la près d’une fenêtre très lumineuse ou plein sud.'
          : 'Manque de lumière : rapprochez-la d’une fenêtre douce ou sous une lampe LED.'
    } else {
      recommendation =
        'Lumière trop forte : reculez-la de 1–2 m de la vitre ou tamisez avec un voilage.'
    }

    mismatches.push({
      plant,
      severity,
      direction,
      currentLabel,
      idealLabel,
      recommendation,
    })
  }

  return mismatches.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'avoid' ? -1 : 1
    return a.plant.name.localeCompare(b.plant.name, 'fr')
  })
}
