import {
  CARE_GUIDES,
  SPECIES_PRESETS,
  getArtworkKeyForPlant,
  type CareGuide,
} from '../data/careGuides'
import { getOriginForArtwork, type PlantOriginProfile } from '../data/plantOrigins'
import type { ArtworkKey, Plant } from '../types/models'

export type DiscoveryFilter = 'all' | 'easy' | 'low_light' | 'pet_friendly'

export interface PlantSuggestion {
  key: Exclude<ArtworkKey, 'generic'>
  label: string
  botanicalName: string
  guide: CareGuide
  origin: PlantOriginProfile
  reason: string
  score: number
  ownedCount: number
}

const SUGGESTIONS_CACHE_LIMIT = 96
const suggestionsCache = new Map<string, PlantSuggestion[]>()

export function getRecommendedSpecies(
  activePlants: Plant[],
  filter: DiscoveryFilter = 'all',
  includeOwned = false,
): PlantSuggestion[] {
  const ownedCounts = new Map<ArtworkKey, number>()
  let hasLowLightOwned = false
  let hasPetFriendlyOwned = false

  for (const p of activePlants) {
    if (p.archived) continue
    const key = getArtworkKeyForPlant(p)
    ownedCounts.set(key, (ownedCounts.get(key) ?? 0) + 1)
    if (key !== 'generic') {
      const ownedGuide = CARE_GUIDES[key]
      if (ownedGuide?.lightLevel === 1) hasLowLightOwned = true
      if (ownedGuide?.petFriendly) hasPetFriendlyOwned = true
    }
  }

  const signature = Array.from(ownedCounts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, count]) => `${k}:${count}`)
    .join(',')
  const cacheKey = `${filter}|${includeOwned ? '1' : '0'}|${signature}`
  const cached = suggestionsCache.get(cacheKey)
  if (cached) return cached

  const suggestions: PlantSuggestion[] = []

  for (const preset of SPECIES_PRESETS) {
    if (preset.key === 'generic') continue
    const ownedCount = ownedCounts.get(preset.key) ?? 0
    if (!includeOwned && ownedCount > 0) continue

    const guide = CARE_GUIDES[preset.key]
    if (!guide) continue
    const origin = getOriginForArtwork(preset.key)

    if (filter === 'easy' && guide.level !== 'Débutant') continue
    if (filter === 'low_light' && guide.lightLevel > 1) continue
    if (filter === 'pet_friendly' && !guide.petFriendly) continue

    let score = 50
    let reason = `Originaire de ${origin.regionTag} · ${guide.lightBadge}.`

    if (ownedCount > 0) {
      score -= 15
      reason = `Vous en avez déjà ${ownedCount} dans votre herbier — pratique pour ajouter un autre exemplaire dans une autre pièce.`
    } else {
      if (guide.level === 'Débutant') {
        score += 18
        reason =
          'Facile à vivre et indulgente — idéale pour étoffer votre herbier sans stress.'
      }
      if (guide.petFriendly && hasPetFriendlyOwned) {
        score += 14
        reason =
          '100 % Pet-friendly, parfaite pour compléter votre intérieur sans risque.'
      }
      if (guide.lightLevel === 1 && hasLowLightOwned) {
        score += 12
        reason =
          'Tolère très bien la mi-ombre — parfaite pour un coin plus calme.'
      } else if (guide.lightLevel === 2) {
        score += 10
        if (guide.level === 'Débutant') {
          reason =
            'S’épanouit en lumière indirecte et demande peu d’entretien.'
        }
      }
      if (guide.waterLevel === 1) {
        score += 8
        reason =
          'Très peu gourmande en eau : supporte facilement les oublis.'
      }
      if (
        preset.key === 'pothos' ||
        preset.key === 'monstera' ||
        preset.key === 'pilea'
      ) {
        score += 9
      }
    }

    suggestions.push({
      key: preset.key,
      label: preset.label,
      botanicalName: preset.botanicalHint,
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
