import type {
  BackupPayload,
  ExportedPhoto,
  PhotoRecord,
  Plant,
  PlantEvent,
  PotItem,
  RepottingPlan,
} from '../types/models'
import { getTodayParis, isValidIsoDate } from './dates'
import { blobToDataUrl, dataUrlToBlob } from './photos'

export async function createBackupPayload(params: {
  plants: Plant[]
  events: PlantEvent[]
  potItems: PotItem[]
  repottings: RepottingPlan[]
  photos: PhotoRecord[]
}): Promise<BackupPayload> {
  const exportedPhotos: ExportedPhoto[] = []
  for (const photo of params.photos) {
    const dataUrl = await blobToDataUrl(photo.blob)
    exportedPhotos.push({
      id: photo.id,
      mimeType: photo.mimeType || photo.blob.type || 'image/jpeg',
      dataUrl,
      updatedAt: photo.updatedAt,
    })
  }

  return {
    app: 'mes-plantes',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    plants: params.plants,
    events: params.events,
    potItems: params.potItems,
    repottings: params.repottings,
    photos: exportedPhotos,
  }
}

export function downloadBackupFile(payload: BackupPayload): string {
  const filename = `mes-plantes-sauvegarde-${getTodayParis()}.json`
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return filename
}

export interface ValidatedBackup {
  exportedAt: string
  plants: Plant[]
  events: PlantEvent[]
  potItems: PotItem[]
  repottings: RepottingPlan[]
  photos: PhotoRecord[]
}

function isObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val)
}

function isNullableIsoDate(val: unknown): val is string | null {
  return val === null || val === undefined || isValidIsoDate(val)
}

export function parseAndValidateBackup(rawText: string): ValidatedBackup {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    throw new Error('Le fichier n’est pas un JSON valide.')
  }

  if (!isObject(parsed)) {
    throw new Error('Structure de sauvegarde invalide.')
  }
  if (parsed.app !== 'mes-plantes') {
    throw new Error(
      'Ce fichier ne semble pas être une sauvegarde « Mes plantes ».',
    )
  }
  if (parsed.schemaVersion !== 1) {
    throw new Error(
      `Version de sauvegarde non prise en charge (${String(parsed.schemaVersion)}).`,
    )
  }
  if (
    !Array.isArray(parsed.plants) ||
    !Array.isArray(parsed.events) ||
    !Array.isArray(parsed.potItems) ||
    !Array.isArray(parsed.repottings) ||
    !Array.isArray(parsed.photos)
  ) {
    throw new Error(
      'La sauvegarde est incomplète : certaines collections manquent.',
    )
  }

  const plants: Plant[] = parsed.plants.map((item, idx) => {
    if (!isObject(item) || typeof item.id !== 'string' || typeof item.name !== 'string') {
      throw new Error(`Fiche plante invalide à l’index ${idx}.`)
    }
    if (!isNullableIsoDate(item.nextCheckDate) || !isNullableIsoDate(item.lastWateredDate)) {
      throw new Error(`Date invalide pour la plante « ${item.name} ».`)
    }
    const mode = item.wateringMode === 'reservoir' ? 'reservoir' : 'classic'
    return {
      id: item.id,
      name: item.name,
      botanicalName: typeof item.botanicalName === 'string' ? item.botanicalName : '',
      photoId: typeof item.photoId === 'string' ? item.photoId : null,
      location: typeof item.location === 'string' ? item.location : '',
      lightNeeds: typeof item.lightNeeds === 'string' ? item.lightNeeds : '',
      wateringCriteria:
        typeof item.wateringCriteria === 'string' ? item.wateringCriteria : '',
      wateringMode: mode,
      checkIntervalDays:
        typeof item.checkIntervalDays === 'number' && item.checkIntervalDays > 0
          ? Math.round(item.checkIntervalDays)
          : null,
      potDiameterCm:
        typeof item.potDiameterCm === 'number' && item.potDiameterCm > 0
          ? item.potDiameterCm
          : null,
      notes: typeof item.notes === 'string' ? item.notes : '',
      nextCheckDate: item.nextCheckDate ?? null,
      lastWateredDate: item.lastWateredDate ?? null,
      lastReservoirFillDate: isValidIsoDate(item.lastReservoirFillDate)
        ? item.lastReservoirFillDate
        : null,
      lastCheckedDate: isValidIsoDate(item.lastCheckedDate)
        ? item.lastCheckedDate
        : null,
      archived: Boolean(item.archived),
      isStarterGuide: Boolean(item.isStarterGuide),
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      updatedAt:
        typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    }
  })

  const validEventTypes = new Set([
    'watered',
    'soil_humid',
    'reservoir_filled',
    'repotted',
  ])
  const events: PlantEvent[] = parsed.events.map((item, idx) => {
    if (
      !isObject(item) ||
      typeof item.id !== 'string' ||
      typeof item.plantId !== 'string' ||
      typeof item.type !== 'string' ||
      !validEventTypes.has(item.type) ||
      !isValidIsoDate(item.date)
    ) {
      throw new Error(`Événement invalide à l’index ${idx}.`)
    }
    return {
      id: item.id,
      plantId: item.plantId,
      type: item.type as PlantEvent['type'],
      date: item.date,
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      postponedDays:
        typeof item.postponedDays === 'number' ? item.postponedDays : undefined,
      nextCheckDateAfter: isValidIsoDate(item.nextCheckDateAfter)
        ? item.nextCheckDateAfter
        : undefined,
      note: typeof item.note === 'string' ? item.note : undefined,
      repottingPlanId:
        typeof item.repottingPlanId === 'string' ? item.repottingPlanId : undefined,
      newPotDiameterCm:
        typeof item.newPotDiameterCm === 'number' ? item.newPotDiameterCm : undefined,
    }
  })

  const validCategories = new Set(['grow_pot', 'cache_pot', 'saucer'])
  const validPotStatuses = new Set(['to_buy', 'available', 'used'])
  const potItems: PotItem[] = parsed.potItems.map((item, idx) => {
    if (
      !isObject(item) ||
      typeof item.id !== 'string' ||
      typeof item.category !== 'string' ||
      !validCategories.has(item.category) ||
      typeof item.status !== 'string' ||
      !validPotStatuses.has(item.status)
    ) {
      throw new Error(`Article d’inventaire invalide à l’index ${idx}.`)
    }
    return {
      id: item.id,
      category: item.category as PotItem['category'],
      diameterCm:
        typeof item.diameterCm === 'number' && item.diameterCm > 0
          ? item.diameterCm
          : null,
      quantity:
        typeof item.quantity === 'number' && item.quantity >= 1
          ? Math.round(item.quantity)
          : 1,
      status: item.status as PotItem['status'],
      plantId: typeof item.plantId === 'string' ? item.plantId : null,
      notes: typeof item.notes === 'string' ? item.notes : '',
      usedByRepottingId:
        typeof item.usedByRepottingId === 'string' ? item.usedByRepottingId : null,
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      updatedAt:
        typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    }
  })

  const validRepottingStatuses = new Set(['to_prepare', 'ready', 'done'])
  const repottings: RepottingPlan[] = parsed.repottings.map((item, idx) => {
    if (
      !isObject(item) ||
      typeof item.id !== 'string' ||
      typeof item.plantId !== 'string' ||
      typeof item.status !== 'string' ||
      !validRepottingStatuses.has(item.status)
    ) {
      throw new Error(`Rempotage invalide à l’index ${idx}.`)
    }
    return {
      id: item.id,
      plantId: item.plantId,
      currentPotInfo:
        typeof item.currentPotInfo === 'string' ? item.currentPotInfo : '',
      targetDiameterCm:
        typeof item.targetDiameterCm === 'number' && item.targetDiameterCm > 0
          ? item.targetDiameterCm
          : null,
      neededItemsNote:
        typeof item.neededItemsNote === 'string' ? item.neededItemsNote : '',
      linkedItemIds: Array.isArray(item.linkedItemIds)
        ? item.linkedItemIds.filter((x): x is string => typeof x === 'string')
        : [],
      plannedDate: isValidIsoDate(item.plannedDate) ? item.plannedDate : null,
      completedDate: isValidIsoDate(item.completedDate) ? item.completedDate : null,
      status: item.status as RepottingPlan['status'],
      notes: typeof item.notes === 'string' ? item.notes : '',
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      updatedAt:
        typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    }
  })

  const photos: PhotoRecord[] = parsed.photos.map((item, idx) => {
    if (
      !isObject(item) ||
      typeof item.id !== 'string' ||
      typeof item.dataUrl !== 'string'
    ) {
      throw new Error(`Photo invalide dans la sauvegarde (index ${idx}).`)
    }
    const { blob, mimeType } = dataUrlToBlob(item.dataUrl)
    return {
      id: item.id,
      blob,
      mimeType: typeof item.mimeType === 'string' ? item.mimeType : mimeType,
      updatedAt:
        typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    }
  })

  return {
    exportedAt:
      typeof parsed.exportedAt === 'string'
        ? parsed.exportedAt
        : new Date().toISOString(),
    plants,
    events,
    potItems,
    repottings,
    photos,
  }
}
