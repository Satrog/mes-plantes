import {
  CARE_GUIDES,
  getArtworkKeyForPlant,
  type CareGuide,
} from '../data/careGuides'
import {
  INDOOR_PLANT_CATALOG,
  type IndoorCatalogEntry,
  type IndoorPlantStyle,
} from '../data/indoorCatalog'
import {
  getOriginForArtwork,
  type PlantOriginProfile,
} from '../data/plantOrigins'
import type { ArtworkKey, Plant } from '../types/models'

export type DiscoveryFilter =
  | 'all'
  | 'easy'
  | 'low_light'
  | 'pet_friendly'
  | 'retombante'
  | 'graphique'
  | 'structurante'
  | 'succulente'
  | 'fleurie'

export interface PlantSuggestion {
  key: string
  artworkKey: Exclude<ArtworkKey, 'generic'>
  label: string
  botanicalName: string
  style: IndoorPlantStyle
  checkIntervalDays: number
  guide: CareGuide
  origin: PlantOriginProfile
  reason: string
  score: number
  ownedCount: number
}

const SUGGESTIONS_CACHE_LIMIT = 96
const suggestionsCache = new Map<string, PlantSuggestion[]>()

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function countOwnedForEntry(
  entry: IndoorCatalogEntry,
  normalizedPlants: { text: string; artwork: ArtworkKey }[],
): number {
  let count = 0
  const normalizedKeywords = entry.matchKeywords.map(normalizeText)
  const isBaseArtworkEntry = entry.id === entry.artworkKey

  for (const p of normalizedPlants) {
    const keywordMatch = normalizedKeywords.some(
      (kw) => kw.length >= 2 && p.text.includes(kw),
    )
    if (keywordMatch) {
      count += 1
    } else if (isBaseArtworkEntry && p.artwork === entry.artworkKey) {
      count += 1
    }
  }
  return count
}

export function getRecommendedSpecies(
  activePlants: Plant[],
  filter: DiscoveryFilter = 'all',
  includeOwned = false,
): PlantSuggestion[] {
  const normalizedPlants: { text: string; artwork: ArtworkKey }[] = []
  let hasLowLightOwned = false
  let hasPetFriendlyOwned = false

  for (const p of activePlants) {
    if (p.archived) continue
    const artwork = getArtworkKeyForPlant(p)
    const text = normalizeText(`${p.name} ${p.botanicalName}`)
    normalizedPlants.push({ text, artwork })
    if (artwork !== 'generic') {
      const ownedGuide = CARE_GUIDES[artwork]
      if (ownedGuide?.lightLevel === 1) hasLowLightOwned = true
      if (ownedGuide?.petFriendly) hasPetFriendlyOwned = true
    }
  }

  const signature = normalizedPlants
    .map((p) => `${p.artwork}:${p.text}`)
    .sort()
    .join('|')
  const cacheKey = `${filter}|${includeOwned ? '1' : '0'}|${signature}`
  const cached = suggestionsCache.get(cacheKey)
  if (cached) return cached

  const suggestions: PlantSuggestion[] = []

  for (const entry of INDOOR_PLANT_CATALOG) {
    const ownedCount = countOwnedForEntry(entry, normalizedPlants)
    if (!includeOwned && ownedCount > 0) continue

    if (filter === 'easy' && entry.level !== 'Débutant') continue
    if (filter === 'low_light' && entry.lightLevel > 1) continue
    if (filter === 'pet_friendly' && !entry.petFriendly) continue
    if (
      (filter === 'retombante' ||
        filter === 'graphique' ||
        filter === 'structurante' ||
        filter === 'succulente' ||
        filter === 'fleurie') &&
      entry.style !== filter
    ) {
      continue
    }

    const baseGuide = CARE_GUIDES[entry.artworkKey]
    const guide: CareGuide = {
      ...baseGuide,
      artwork: entry.artworkKey,
      level: entry.level,
      lightLevel: entry.lightLevel,
      lightBadge: entry.lightBadge,
      waterLevel: entry.waterLevel,
      wateringPace: entry.wateringPace,
      soilDryCue: entry.soilDryCue,
      petFriendly: entry.petFriendly,
      safetyBadge: entry.petFriendly
        ? 'safe'
        : baseGuide.safetyBadge === 'spines'
          ? 'spines'
          : 'toxic',
      toxicityLabel: entry.petFriendly
        ? 'Non toxique (Pet-friendly)'
        : 'Toxique si ingérée (animaux)',
    }

    const baseOrigin = getOriginForArtwork(entry.artworkKey)
    const origin: PlantOriginProfile = {
      ...baseOrigin,
      regionTag: entry.regionTag,
      vibeTag: entry.vibeTag,
    }

    let score = 50
    let reason = entry.pitch

    if (ownedCount > 0) {
      score -= 18
      reason = `Vous en avez déjà ${ownedCount} dans votre herbier — pratique pour ajouter un autre exemplaire dans une autre pièce.`
    } else {
      if (entry.level === 'Débutant') score += 16
      if (entry.petFriendly && hasPetFriendlyOwned) score += 12
      if (entry.lightLevel === 1 && hasLowLightOwned) score += 10
      else if (entry.lightLevel === 2) score += 8
      if (entry.waterLevel === 1) score += 6
      if (
        entry.id === 'pothos' ||
        entry.id === 'monstera' ||
        entry.id === 'pilea' ||
        entry.id === 'sansevieria' ||
        entry.id === 'scindapsus-pictus' ||
        entry.id === 'chlorophytum' ||
        entry.id === 'strelitzia-nicolai'
      ) {
        score += 9
      }
    }

    suggestions.push({
      key: entry.id,
      artworkKey: entry.artworkKey,
      label: entry.label,
      botanicalName: entry.botanicalName,
      style: entry.style,
      checkIntervalDays: entry.checkIntervalDays,
      guide,
      origin,
      reason,
      score,
      ownedCount,
    })
  }

  suggestions.sort(
    (a, b) => b.score - a.score || a.label.localeCompare(b.label, 'fr'),
  )

  if (suggestionsCache.size >= SUGGESTIONS_CACHE_LIMIT) {
    const oldestKey = suggestionsCache.keys().next().value
    if (oldestKey !== undefined) suggestionsCache.delete(oldestKey)
  }
  suggestionsCache.set(cacheKey, suggestions)

  return suggestions
}
