import { getArtworkKeyForPlant, getCareGuideForPlant } from '../data/careGuides'
import type { ArtworkKey, Plant } from '../types/models'

const CLIMATE_STORAGE_KEY = 'mes-plantes:paris-climate:v1'
const CLIMATE_EVENT_NAME = 'mes-plantes:paris-climate-changed'

export type ParisSeason = 'winter' | 'spring' | 'summer' | 'autumn'
export type AmbientTempPreset = 'cool' | 'standard' | 'heated_dry' | 'heatwave'

export interface AmbientTempMeta {
  key: AmbientTempPreset
  label: string
  shortLabel: string
  tempRange: string
  hint: string
  factor: number
}

export const AMBIENT_TEMP_OPTIONS: AmbientTempMeta[] = [
  {
    key: 'cool',
    label: 'Appartement frais',
    shortLabel: '< 18 °C',
    tempRange: '< 18 °C',
    hint: 'Substrat long à sécher · espacez nettement les arrosages',
    factor: 1.25,
  },
  {
    key: 'standard',
    label: 'Tempéré (standard)',
    shortLabel: '19–22 °C',
    tempRange: '19–22 °C',
    hint: 'Conditions idéales en intérieur à Paris',
    factor: 1.0,
  },
  {
    key: 'heated_dry',
    label: 'Chauffé / Air sec',
    shortLabel: 'Radiateurs',
    tempRange: '21–24 °C',
    hint: 'Surface sèche vite près des radiateurs · vérifiez en profondeur',
    factor: 0.95,
  },
  {
    key: 'heatwave',
    label: 'Chaud / Canicule',
    shortLabel: '> 25 °C',
    tempRange: '> 25 °C',
    hint: 'Évaporation rapide (été parisien / sous les toits) · contrôlez plus souvent',
    factor: 0.72,
  },
]

export interface ParisSeasonMeta {
  key: ParisSeason
  label: string
  monthsLabel: string
  summary: string
}

const PARIS_SEASON_META: Record<ParisSeason, ParisSeasonMeta> = {
  winter: {
    key: 'winter',
    label: 'Hiver à Paris',
    monthsLabel: 'Nov. – Fév.',
    summary:
      'Jours courts (8–9 h) et radiateurs : la croissance ralentit, espacez les arrosages et vérifiez en profondeur.',
  },
  spring: {
    key: 'spring',
    label: 'Printemps à Paris',
    monthsLabel: 'Mars – Mai',
    summary:
      'Lumière en hausse et reprise de croissance : retour au rythme normal et reprise progressive de l’engrais.',
  },
  summer: {
    key: 'summer',
    label: 'Été à Paris',
    monthsLabel: 'Juin – Août',
    summary:
      'Journées longues et pics de chaleur : le terreau sèche plus vite, arrosez de préférence le matin ou le soir.',
  },
  autumn: {
    key: 'autumn',
    label: 'Automne à Paris',
    monthsLabel: 'Sept. – Oct.',
    summary:
      'Lumière qui baisse : espacez doucement les arrosages et mettez l’engrais en pause.',
  },
}

const CALCAIRE_SENSITIVE_SPECIES: ReadonlySet<ArtworkKey> = new Set([
  'calathea',
  'maranta',
  'fougere',
  'dracaena',
  'orchidee',
  'spathiphyllum',
  'anthurium',
])

const SUCCULENT_OR_BULB_SPECIES: ReadonlySet<ArtworkKey> = new Set([
  'zz',
  'cactus',
  'aloe',
  'kalanchoe',
])

const HUMIDITY_LOVING_SPECIES: ReadonlySet<ArtworkKey> = new Set([
  'calathea',
  'maranta',
  'fougere',
  'anthurium',
  'spathiphyllum',
  'orchidee',
])

export function getParisSeason(todayIso: string): ParisSeasonMeta {
  const month = Number.parseInt(todayIso.slice(5, 7), 10)
  if (month === 11 || month === 12 || month === 1 || month === 2) {
    return PARIS_SEASON_META.winter
  }
  if (month >= 3 && month <= 5) {
    return PARIS_SEASON_META.spring
  }
  if (month >= 6 && month <= 8) {
    return PARIS_SEASON_META.summer
  }
  return PARIS_SEASON_META.autumn
}

export function getAmbientTempMeta(preset: AmbientTempPreset): AmbientTempMeta {
  return (
    AMBIENT_TEMP_OPTIONS.find((opt) => opt.key === preset) ??
    AMBIENT_TEMP_OPTIONS[1]
  )
}

export function readAmbientTempPreset(): AmbientTempPreset {
  if (typeof window === 'undefined') return 'standard'
  try {
    const raw = window.localStorage.getItem(CLIMATE_STORAGE_KEY)
    if (
      raw === 'cool' ||
      raw === 'standard' ||
      raw === 'heated_dry' ||
      raw === 'heatwave'
    ) {
      return raw
    }
    return 'standard'
  } catch {
    return 'standard'
  }
}

export function writeAmbientTempPreset(preset: AmbientTempPreset): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CLIMATE_STORAGE_KEY, preset)
    window.dispatchEvent(new CustomEvent(CLIMATE_EVENT_NAME))
  } catch {
    // Ignore storage quota/private mode errors
  }
}

export function subscribeAmbientTempPreset(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onChange = () => listener()
  window.addEventListener(CLIMATE_EVENT_NAME, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CLIMATE_EVENT_NAME, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export interface SeasonalWateringAdvice {
  season: ParisSeasonMeta
  ambient: AmbientTempMeta
  baseDays: number
  recommendedDays: number
  shouldSuggestAdjust: boolean
  direction: 'longer' | 'shorter' | 'same'
  parisTip: string
  waterQualityTip: string
}

export function getSeasonalWateringAdvice(
  plant: Plant,
  todayIso: string,
  ambientPreset: AmbientTempPreset,
): SeasonalWateringAdvice {
  const season = getParisSeason(todayIso)
  const ambient = getAmbientTempMeta(ambientPreset)
  const artwork = getArtworkKeyForPlant(plant)
  const guide = getCareGuideForPlant(plant)

  const defaultBase =
    guide.waterLevel === 1 ? 14 : guide.waterLevel === 3 ? 5 : 7
  const baseDays =
    plant.checkIntervalDays != null && plant.checkIntervalDays > 0
      ? plant.checkIntervalDays
      : defaultBase

  const isSucculentLike = SUCCULENT_OR_BULB_SPECIES.has(artwork)
  const isHumidityLover = HUMIDITY_LOVING_SPECIES.has(artwork)
  const isCalcaireSensitive = CALCAIRE_SENSITIVE_SPECIES.has(artwork)

  let seasonFactor = 1.0
  if (season.key === 'winter') {
    seasonFactor = isSucculentLike ? 1.65 : isHumidityLover ? 1.25 : 1.4
  } else if (season.key === 'summer') {
    seasonFactor = isSucculentLike ? 0.85 : 0.78
  } else if (season.key === 'autumn') {
    seasonFactor = isSucculentLike ? 1.25 : 1.15
  }

  // Reference is the species/user base; apply both season and ambient temperature
  const referenceBase = defaultBase
  const rawRecommended = Math.round(referenceBase * seasonFactor * ambient.factor)
  const recommendedDays = Math.max(2, Math.min(35, rawRecommended))

  const diff = recommendedDays - baseDays
  const direction: SeasonalWateringAdvice['direction'] =
    diff >= 2 ? 'longer' : diff <= -2 ? 'shorter' : 'same'
  const shouldSuggestAdjust =
    plant.checkIntervalDays != null && Math.abs(diff) >= 2

  let parisTip = season.summary
  if (ambientPreset === 'heatwave') {
    parisTip = isSucculentLike
      ? 'Canicule à Paris (> 25 °C) : arrosez uniquement le soir et laissez toujours sécher entre deux apports.'
      : 'Canicule à Paris (> 25 °C) : contrôlez le terreau plus souvent, arrosez tôt le matin ou le soir, et éloignez des vitres plein sud.'
  } else if (ambientPreset === 'heated_dry' && isHumidityLover) {
    parisTip =
      'Radiateurs actifs : cette plante craint l’air sec (< 45 %). Éloignez-la du chauffage et utilisez un plateau de billes d’argile.'
  } else if (ambientPreset === 'cool') {
    parisTip =
      'Pièce fraîche (< 18 °C) : le terreau met beaucoup plus longtemps à sécher — divisez la quantité d’eau et attendez que le pot s’allège.'
  } else if (season.key === 'winter' && isSucculentLike) {
    parisTip =
      'Hiver à Paris : repos quasi complet pour cette espèce. Un léger arrosage toutes les 2 à 3 semaines suffit largement.'
  } else if (season.key === 'winter') {
    parisTip =
      'Hiver à Paris : avec le manque de lumière, le dessus sèche vite à cause du chauffage mais le fond reste humide — enfoncez le doigt sur 3–4 cm.'
  }

  const waterQualityTip = isCalcaireSensitive
    ? 'Eau de Paris assez calcaire : privilégiez une eau filtrée (carafe), de pluie ou reposée 24 h à température ambiante.'
    : 'Utilisez une eau à température ambiante (jamais glacée du robinet en hiver).'

  return {
    season,
    ambient,
    baseDays,
    recommendedDays,
    shouldSuggestAdjust,
    direction,
    parisTip,
    waterQualityTip,
  }
}
