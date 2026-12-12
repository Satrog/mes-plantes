import type { Plant } from '../types/models'
import { getTodayParis } from '../utils/dates'
import { getCareGuideForPlant } from './careGuides'

export type SeasonMode = 'growth' | 'rest'

export interface SeasonInfo {
  mode: SeasonMode
  label: string
  shortLabel: string
  summary: string
}

export interface RoutineItem {
  id: string
  title: string
  hint: string
}

export const WEEKLY_STORAGE_PREFIX = 'mes-plantes-weekly-'

/**
 * Determines growth season (March–October) vs winter rest (November–February)
 * from a YYYY-MM-DD date string (Europe/Paris).
 */
export function getSeasonMode(todayIso = getTodayParis()): SeasonInfo {
  const parts = todayIso.split('-')
  const month = Number(parts[1] ?? '1')
  const isGrowth = month >= 3 && month <= 10

  if (isGrowth) {
    return {
      mode: 'growth',
      label: 'Croissance (mars–oct.)',
      shortLabel: 'Croissance',
      summary: 'Arrosages plus suivis, engrais doux et rempotages au printemps.',
    }
  }

  return {
    mode: 'rest',
    label: 'Repos (nov.–fév.)',
    shortLabel: 'Repos hivernal',
    summary: 'Espacez les arrosages, stoppez l’engrais et rapprochez du jour.',
  }
}

/**
 * Returns ISO-8601 week identifier formatted as YYYY-Www (e.g. 2026-W14).
 */
export function getIsoWeekKey(todayIso = getTodayParis()): string {
  const [yearNum, monthNum, dayNum] = todayIso.split('-').map(Number)
  const date = new Date(
    Date.UTC(yearNum || 2026, (monthNum || 1) - 1, dayNum || 1),
  )
  const isoDay = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - isoDay)
  const isoYear = date.getUTCFullYear()
  const yearStart = new Date(Date.UTC(isoYear, 0, 1))
  const weekNo = Math.ceil(
    ((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  )
  return `${isoYear}-W${String(weekNo).padStart(2, '0')}`
}

export function getWeeklyStorageKey(todayIso = getTodayParis()): string {
  return `${WEEKLY_STORAGE_PREFIX}${getIsoWeekKey(todayIso)}`
}

export function loadWeeklyCompletedIds(todayIso = getTodayParis()): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const raw = window.localStorage.getItem(getWeeklyStorageKey(todayIso))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    return []
  }
}

const WEEKLY_EVENT = 'mes-plantes:weekly-changed'

export function subscribeWeeklyChecklist(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const handler = () => listener()
  window.addEventListener(WEEKLY_EVENT, handler)
  return () => window.removeEventListener(WEEKLY_EVENT, handler)
}

export function saveWeeklyCompletedIds(
  ids: string[],
  todayIso = getTodayParis(),
): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    const unique = Array.from(new Set(ids))
    window.localStorage.setItem(
      getWeeklyStorageKey(todayIso),
      JSON.stringify(unique),
    )
    window.dispatchEvent(new Event(WEEKLY_EVENT))
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export interface WeeklySyncPayload {
  weekKey: string
  ids: string[]
}

export function readWeeklySyncPayload(
  todayIso = getTodayParis(),
): WeeklySyncPayload {
  return {
    weekKey: getIsoWeekKey(todayIso),
    ids: loadWeeklyCompletedIds(todayIso),
  }
}

export function applyRemoteWeeklySyncPayload(
  payload: WeeklySyncPayload,
  todayIso = getTodayParis(),
): void {
  if (!payload || typeof payload.weekKey !== 'string' || !Array.isArray(payload.ids)) {
    return
  }
  if (payload.weekKey !== getIsoWeekKey(todayIso)) return
  const cleanIds = payload.ids.filter((id): id is string => typeof id === 'string')
  saveWeeklyCompletedIds(cleanIds, todayIso)
}

export function toggleWeeklyTaskId(
  taskId: string,
  currentIds: string[],
  todayIso = getTodayParis(),
): string[] {
  const exists = currentIds.includes(taskId)
  const next = exists
    ? currentIds.filter((id) => id !== taskId)
    : [...currentIds, taskId]
  saveWeeklyCompletedIds(next, todayIso)
  return next
}

interface CollectionTraits {
  hasTropicalHighHumidity: boolean
  hasReservoir: boolean
  hasSucculents: boolean
}

function analyzeCollection(plants: Plant[]): CollectionTraits {
  const active = plants.filter((p) => !p.archived)
  let hasTropicalHighHumidity = false
  let hasReservoir = false
  let hasSucculents = false

  for (const plant of active) {
    if (plant.wateringMode === 'reservoir') {
      hasReservoir = true
    }
    const guide = getCareGuideForPlant(plant)
    if (guide.humidityLevel === 3) {
      hasTropicalHighHumidity = true
    }
    if (
      guide.artwork === 'cactus' ||
      guide.artwork === 'aloe' ||
      guide.artwork === 'kalanchoe' ||
      guide.artwork === 'zz'
    ) {
      hasSucculents = true
    }
  }

  return { hasTropicalHighHumidity, hasReservoir, hasSucculents }
}

export function getDailyRoutineItems(plants: Plant[]): RoutineItem[] {
  const { hasReservoir } = analyzeCollection(plants)
  return [
    {
      id: 'daily-finger',
      title: 'Tester le terreau au doigt',
      hint: 'Uniquement sur les plantes « À vérifier » du jour.',
    },
    {
      id: 'daily-drain',
      title: 'Vider les soucoupes après 15 min',
      hint: 'Jamais d’eau stagnante au fond du cache-pot.',
    },
    hasReservoir
      ? {
          id: 'daily-reservoir',
          title: 'Contrôler le niveau des pots à réserve',
          hint: 'Ne remplir que lorsque le témoin est bas.',
        }
      : {
          id: 'daily-posture',
          title: 'Observer la posture des feuilles',
          hint: 'Feuilles légèrement abaissées = signal naturel de soif.',
        },
  ]
}

export function getWeeklyRoutineItems(plants: Plant[]): RoutineItem[] {
  const { hasTropicalHighHumidity } = analyzeCollection(plants)
  const items: RoutineItem[] = [
    {
      id: 'weekly-rotate',
      title: 'Tourner les pots d’un quart de tour',
      hint: 'Équilibre la croissance vers la fenêtre.',
    },
    {
      id: 'weekly-inspect',
      title: 'Inspecter le revers des feuilles',
      hint: 'Repérer tôt cochenilles, thrips ou araignées rouges.',
    },
    {
      id: 'weekly-dust',
      title: 'Dépoussiérer les feuilles lisses',
      hint: 'Chiffon doux humide (éviter le feuillage duveteux).',
    },
    {
      id: 'weekly-cleanup',
      title: 'Retirer feuilles jaunes et fleurs fanées',
      hint: 'Limite moucherons et moisissure de surface.',
    },
  ]

  if (hasTropicalHighHumidity) {
    items.push({
      id: 'weekly-humidity',
      title: 'Choyer l’humidité et l’eau des tropicales',
      hint: 'Eau filtrée, regroupement de pots ou billes humides.',
    })
  }

  return items
}

export function getSeasonalRoutineItems(
  plants: Plant[],
  todayIso = getTodayParis(),
): RoutineItem[] {
  const season = getSeasonMode(todayIso)
  const { hasSucculents } = analyzeCollection(plants)

  if (season.mode === 'growth') {
    return [
      {
        id: 'season-fertilizer',
        title: 'Engrais doux sur terreau déjà humide',
        hint: hasSucculents
          ? '1×/mois sur plantes vertes, très rarement sur grasses/cactus.'
          : '1×/mois (demi-dose pour tropicales sensibles).',
      },
      {
        id: 'season-repot',
        title: 'Rempoter si racines à l’étroit (+2 à 4 cm)',
        hint: 'Idéal du printemps à la fin d’été.',
      },
      {
        id: 'season-sun',
        title: 'Filtrer le soleil brûlant de midi',
        hint: 'Un voilage protège les feuillages délicats au Sud.',
      },
    ]
  }

  return [
    {
      id: 'season-pause-fertilizer',
      title: 'Mettre l’engrais en pause',
      hint: 'Reprise uniquement au retour des beaux jours en mars.',
    },
    {
      id: 'season-space-watering',
      title: 'Espacer nettement les arrosages',
      hint: hasSucculents
        ? 'Quasi sec pour cactus, aloès, kalanchoé et ZZ.'
        : 'Le terreau sèche beaucoup plus lentement en hiver.',
    },
    {
      id: 'season-winter-light',
      title: 'Maximiser la lumière, fuir les radiateurs',
      hint: 'Rapprochez des fenêtres sans coller aux vitres glacées.',
    },
  ]
}
