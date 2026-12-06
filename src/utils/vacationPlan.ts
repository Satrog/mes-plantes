import { getCareGuideForPlant } from '../data/careGuides'
import type { Plant } from '../types/models'
import { addDays, diffDays, formatShortDate } from './dates'

export interface VacationPlantItem {
  plant: Plant
  effectiveIntervalDays: number
  estimatedCheckDates: string[]
  tip: string
}

export interface VacationPlan {
  startDate: string
  endDate: string
  durationDays: number
  waterBeforeLeaving: VacationPlantItem[]
  needsSitter: VacationPlantItem[]
  autonomous: VacationPlantItem[]
  checklist: string[]
}

function getEffectiveIntervalDays(plant: Plant): number {
  if (plant.checkIntervalDays != null && plant.checkIntervalDays > 0) {
    return plant.checkIntervalDays
  }
  const guide = getCareGuideForPlant(plant)
  if (guide.waterLevel === 1) return 14
  if (guide.waterLevel === 3) return 4
  return 7
}

function computeTripCheckDates(
  plant: Plant,
  startDate: string,
  endDate: string,
  effectiveIntervalDays: number,
): string[] {
  const dates: string[] = []
  let cursor =
    plant.nextCheckDate && plant.nextCheckDate > startDate
      ? plant.nextCheckDate
      : addDays(startDate, effectiveIntervalDays)

  let guard = 0
  while (cursor < endDate && guard < 12) {
    if (cursor > startDate) {
      dates.push(cursor)
    }
    cursor = addDays(cursor, effectiveIntervalDays)
    guard += 1
  }
  return dates
}

/**
 * Classifies active plants for an upcoming trip:
 * - waterBeforeLeaving: due before/at departure or needs a top-up before leaving
 * - needsSitter: will require at least one check/watering during the absence
 * - autonomous: comfortably holds across the full period without intervention
 */
export function buildVacationPlan(
  plants: Plant[],
  startDate: string,
  endDate: string,
  today: string,
): VacationPlan {
  const safeStart = startDate >= today ? startDate : today
  const rawDuration = diffDays(safeStart, endDate)
  const durationDays = Math.max(1, rawDuration)
  const safeEnd = rawDuration >= 1 ? endDate : addDays(safeStart, 1)

  const activePlants = plants
    .filter((p) => !p.archived)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

  const waterBeforeLeaving: VacationPlantItem[] = []
  const needsSitter: VacationPlantItem[] = []
  const autonomous: VacationPlantItem[] = []

  let hasReservoir = false
  let hasHumidityLover = false

  for (const plant of activePlants) {
    const guide = getCareGuideForPlant(plant)
    const effectiveIntervalDays = getEffectiveIntervalDays(plant)
    if (plant.wateringMode === 'reservoir') hasReservoir = true
    if (guide.humidityLevel === 3) hasHumidityLover = true

    const tripChecks = computeTripCheckDates(
      plant,
      safeStart,
      safeEnd,
      effectiveIntervalDays,
    )

    const dueBeforeDeparture =
      !plant.nextCheckDate || plant.nextCheckDate <= safeStart

    if (dueBeforeDeparture) {
      waterBeforeLeaving.push({
        plant,
        effectiveIntervalDays,
        estimatedCheckDates: tripChecks,
        tip:
          plant.wateringMode === 'reservoir'
            ? 'Faire le plein de la réserve juste avant le départ.'
            : plant.wateringCriteria || guide.soilDryCue,
      })
    }

    const requiresMidTripCare =
      tripChecks.length > 0 &&
      (durationDays >= effectiveIntervalDays ||
        (guide.waterLevel === 3 && durationDays >= 5))

    if (requiresMidTripCare) {
      needsSitter.push({
        plant,
        effectiveIntervalDays,
        estimatedCheckDates: tripChecks,
        tip:
          plant.wateringMode === 'reservoir'
            ? 'Vérifier le niveau d’eau de la réserve.'
            : `Vérifier le terreau (${plant.wateringCriteria || guide.soilDryCue}).`,
      })
    } else if (!dueBeforeDeparture) {
      autonomous.push({
        plant,
        effectiveIntervalDays,
        estimatedCheckDates: [],
        tip:
          guide.waterLevel === 1
            ? 'Tolère très bien la sécheresse — ne pas arroser.'
            : `Rythme estimé ~${effectiveIntervalDays} j : tient sans souci.`,
      })
    } else {
      autonomous.push({
        plant,
        effectiveIntervalDays,
        estimatedCheckDates: [],
        tip: 'Une fois vérifiée avant le départ, elle tiendra jusqu’au retour.',
      })
    }
  }

  const checklist: string[] = [
    'Éloigner légèrement les plantes des fenêtres plein sud pour ralentir l’évaporation.',
    'Vider l’eau stagnante des soucoupes et cache-pots après l’arrosage de départ.',
  ]
  if (hasReservoir) {
    checklist.push('Remplir les pots à réserve d’eau au niveau maximal.')
  }
  if (hasHumidityLover) {
    checklist.push(
      'Regrouper les plantes tropicales ensemble pour créer un micro-climat humide.',
    )
  }
  if (needsSitter.length > 0) {
    checklist.push(
      `Partager la fiche « Garde de plantes » pour les ${needsSitter.length} plante${needsSitter.length > 1 ? 's' : ''} à surveiller.`,
    )
  }

  return {
    startDate: safeStart,
    endDate: safeEnd,
    durationDays,
    waterBeforeLeaving,
    needsSitter,
    autonomous,
    checklist,
  }
}

export function formatSitterBrief(plan: VacationPlan): string {
  const lines: string[] = [
    `🌿 GARDE DE PLANTES (${formatShortDate(plan.startDate)} → ${formatShortDate(plan.endDate)} · ${plan.durationDays} j)`,
    'Règle d’or : toujours toucher le terreau avant d’arroser. En cas de doute, mieux vaut trop sec que trop humide.',
    '',
  ]

  if (plan.needsSitter.length > 0) {
    lines.push(`💧 À SURVEILLER PENDANT L’ABSENCE (${plan.needsSitter.length}) :`)
    for (const item of plan.needsSitter) {
      const room = item.plant.location.trim() || 'Emplacement à repérer'
      const datesText = item.estimatedCheckDates
        .slice(0, 3)
        .map((d) => formatShortDate(d))
        .join(', ')
      lines.push(
        `- ${item.plant.name} (${room}) · Vers le ${datesText} — ${item.tip}`,
      )
    }
    lines.push('')
  } else {
    lines.push(
      '✨ Aucune plante n’a besoin d’arrosage pendant cette absence si le départ est préparé.',
      '',
    )
  }

  if (plan.autonomous.length > 0) {
    lines.push(`😌 AUTONOMES — NE PAS ARROSER (${plan.autonomous.length}) :`)
    for (const item of plan.autonomous) {
      const room = item.plant.location.trim()
      lines.push(`- ${item.plant.name}${room ? ` (${room})` : ''}`)
    }
  }

  return lines.join('\n').trim()
}
