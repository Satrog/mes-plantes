import type { PotItem, RepottingPlan } from '../types/models'
import { diffDays, formatShortDate } from './dates'

export type HerbierTileState = 'due' | 'week' | 'calm'

export function getHerbierTileStatus(
  nextCheckDate: string | null,
  today: string,
): {
  state: HerbierTileState
  pillLabel: string
  dotTitle: string
} {
  if (!nextCheckDate) {
    return {
      state: 'due',
      pillLabel: 'À vérifier',
      dotTitle: 'À vérifier',
    }
  }
  const delta = diffDays(today, nextCheckDate)
  if (delta < 0) {
    return {
      state: 'due',
      pillLabel: `À vérifier (${formatShortDate(nextCheckDate)})`,
      dotTitle: `À vérifier (prévu le ${formatShortDate(nextCheckDate)})`,
    }
  }
  if (delta === 0) {
    return {
      state: 'due',
      pillLabel: 'Aujourd’hui',
      dotTitle: 'À vérifier aujourd’hui',
    }
  }
  if (delta === 1) {
    return {
      state: 'week',
      pillLabel: 'Demain',
      dotTitle: 'Cette semaine · demain',
    }
  }
  if (delta <= 7) {
    return {
      state: 'week',
      pillLabel: `Dans ${delta} j`,
      dotTitle: `Cette semaine · dans ${delta} jours`,
    }
  }
  return {
    state: 'calm',
    pillLabel: formatShortDate(nextCheckDate),
    dotTitle: `Tranquille · le ${formatShortDate(nextCheckDate)}`,
  }
}

export type RepottingMaterialStatus =
  | { kind: 'missing'; missingCount: number }
  | { kind: 'complete' }
  | { kind: 'pending' }

export function getRepottingMaterialStatus(
  plan: RepottingPlan,
  potItems: PotItem[],
): RepottingMaterialStatus {
  const relevantMap = new Map<string, PotItem>()
  for (const item of potItems) {
    if (
      plan.linkedItemIds.includes(item.id) ||
      (item.plantId === plan.plantId && item.status !== 'used')
    ) {
      relevantMap.set(item.id, item)
    }
  }
  const relevantItems = Array.from(relevantMap.values())
  const missingCount = relevantItems
    .filter((i) => i.status === 'to_buy')
    .reduce((sum, i) => sum + i.quantity, 0)

  if (missingCount > 0) {
    return { kind: 'missing', missingCount }
  }
  const hasAvailable = relevantItems.some((i) => i.status === 'available')
  if (plan.status === 'ready' || hasAvailable) {
    return { kind: 'complete' }
  }
  return { kind: 'pending' }
}
