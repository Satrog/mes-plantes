import type { PlantEvent } from '../types/models'
import { diffDays, getTodayParis } from './dates'

const PARIS_TIMEZONE = 'Europe/Paris'

export function getParisHour(date = new Date()): number {
  const parts = new Intl.DateTimeFormat('fr-FR', {
    timeZone: PARIS_TIMEZONE,
    hour: 'numeric',
    hour12: false,
  }).formatToParts(date)
  const raw = Number(parts.find((p) => p.type === 'hour')?.value ?? '12')
  return Number.isFinite(raw) ? raw % 24 : 12
}

export function getSeasonLabelFr(isoDate = getTodayParis()): string {
  const month = Number(isoDate.slice(5, 7))
  if (month >= 3 && month <= 5) return 'Printemps'
  if (month >= 6 && month <= 8) return 'Été'
  if (month >= 9 && month <= 11) return 'Automne'
  return 'Hiver'
}

export function getTimeGreetingFr(hour = getParisHour()): string {
  if (hour >= 5 && hour < 12) return 'Bon matin'
  if (hour >= 12 && hour < 18) return 'Bel après-midi'
  if (hour >= 18 && hour < 22) return 'Douce soirée'
  return 'Nuit paisible'
}

export function getTodayKicker(
  date = new Date(),
  isoDate = getTodayParis(),
): string {
  return `${getTimeGreetingFr(getParisHour(date))} · ${getSeasonLabelFr(isoDate)}`
}

const ALL_CLEAR_MESSAGES = [
  'Tout respire : vos plantes sont tranquilles pour le moment.',
  'Tournée bouclée, feuillage serein. Profitez de votre jungle !',
  'Vos terreaux sont à jour — rien à arroser aujourd’hui.',
  'Journée paisible côté plantes. Vos prochains repères sont prêts.',
]

export function getAllClearMessage(isoDate = getTodayParis()): string {
  const dayNum = Number(isoDate.slice(8, 10)) || 1
  return ALL_CLEAR_MESSAGES[dayNum % ALL_CLEAR_MESSAGES.length]
}

export interface CareActivitySummary {
  todayCount: number
  last7DaysCount: number
}

export function summarizeRecentCare(
  events: PlantEvent[],
  today = getTodayParis(),
): CareActivitySummary {
  let todayCount = 0
  let last7DaysCount = 0

  for (const ev of events) {
    if (!ev.date) continue
    const daysAgo = diffDays(ev.date, today)
    if (daysAgo === 0) {
      todayCount += 1
      last7DaysCount += 1
    } else if (daysAgo > 0 && daysAgo < 7) {
      last7DaysCount += 1
    }
  }

  return { todayCount, last7DaysCount }
}

/**
 * If a plant has at least 2 recent `soil_humid` events among its last 3 events
 * (excluding repotting), suggest gently extending its checkIntervalDays by +2 days.
 */
export function getHumidIntervalSuggestion(
  plant: Pick<import('../types/models').Plant, 'id' | 'checkIntervalDays'>,
  events: PlantEvent[],
): number | null {
  if (!plant.checkIntervalDays || plant.checkIntervalDays >= 365) return null

  const recentCheckEvents = events
    .filter(
      (ev) =>
        ev.plantId === plant.id &&
        (ev.type === 'watered' ||
          ev.type === 'soil_humid' ||
          ev.type === 'reservoir_filled'),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3)

  if (recentCheckEvents.length < 2) return null

  const humidCount = recentCheckEvents.filter(
    (ev) => ev.type === 'soil_humid',
  ).length
  if (humidCount < 2) return null

  return Math.min(365, plant.checkIntervalDays + 2)
}
