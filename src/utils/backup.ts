import {
  isArtworkKey,
  type ArtworkKey,
  type BackupPayload,
  type ExportedPhoto,
  type PhotoRecord,
  type Plant,
  type PlantEvent,
  type PotItem,
  type RepottingPlan,
} from '../types/models'
import { getTodayParis, isValidIsoDate } from './dates'
import {
  ALLOWED_RASTER_MIME_TYPES,
  blobToDataUrl,
  dataUrlToBlob,
  normalizeMimeType,
} from './photos'

export const MAX_BACKUP_LINKED_ITEMS = 50
export const MAX_BACKUP_PHOTO_DATA_URL_LENGTH = 840_000

const CLOUD_SAFE_DATA_URL_REGEX =
  /^data:image\/(jpeg|jpg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/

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
    const rawMime = photo.mimeType || photo.blob.type || 'image/jpeg'
    exportedPhotos.push({
      id: photo.id,
      mimeType: normalizeMimeType(rawMime) || 'image/jpeg',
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

function requireStringInRange(
  val: unknown,
  minLen: number,
  maxLen: number,
  errorMessage: string,
): string {
  if (typeof val !== 'string' || val.length < minLen || val.length > maxLen) {
    throw new Error(errorMessage)
  }
  return val
}

function optionalStringMax(
  val: unknown,
  maxLen: number,
  errorMessage: string,
): string {
  if (val === undefined || val === null) return ''
  if (typeof val !== 'string' || val.length > maxLen) {
    throw new Error(errorMessage)
  }
  return val
}

function optionalNullableId(
  val: unknown,
  maxLen: number,
  errorMessage: string,
): string | null {
  if (val === undefined || val === null) return null
  if (typeof val !== 'string' || val.length === 0 || val.length > maxLen) {
    throw new Error(errorMessage)
  }
  return val
}

function optionalBoundedInt(
  val: unknown,
  min: number,
  max: number,
  errorMessage: string,
): number | null {
  if (val === undefined || val === null) return null
  if (
    typeof val !== 'number' ||
    !Number.isFinite(val) ||
    !Number.isInteger(val) ||
    val < min ||
    val > max
  ) {
    throw new Error(errorMessage)
  }
  return val
}

function optionalBoundedNumber(
  val: unknown,
  min: number,
  max: number,
  errorMessage: string,
): number | null {
  if (val === undefined || val === null) return null
  if (typeof val !== 'number' || !Number.isFinite(val) || val < min || val > max) {
    throw new Error(errorMessage)
  }
  return val
}

function parseTimestampOrNow(val: unknown, fallbackNow: string): string {
  if (typeof val === 'string' && val.trim().length >= 1 && val.length <= 40) {
    return val
  }
  return fallbackNow
}

function parseIllustrationKey(
  val: unknown,
  plantName: string,
): ArtworkKey | null | undefined {
  if (val === undefined) return undefined
  if (val === null) return null
  if (typeof val !== 'string') {
    throw new Error(`Clé d’illustration invalide pour la plante « ${plantName} ».`)
  }
  const trimmed = val.trim()
  if (trimmed.length > 40) {
    throw new Error(`Clé d’illustration trop longue pour la plante « ${plantName} ».`)
  }
  if (trimmed.length === 0) return null
  return isArtworkKey(trimmed) ? trimmed : null
}

export function parseAndValidateBackup(rawText: string): ValidatedBackup {
  const nowIso = new Date().toISOString()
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

  // Parse photos first so we can clear orphan photoId references on plants
  const photos: PhotoRecord[] = parsed.photos.map((item, idx) => {
    if (
      !isObject(item) ||
      typeof item.id !== 'string' ||
      typeof item.dataUrl !== 'string'
    ) {
      throw new Error(`Photo invalide dans la sauvegarde (index ${idx}).`)
    }
    const id = requireStringInRange(
      item.id,
      1,
      120,
      `Identifiant photo invalide (index ${idx}).`,
    )
    if (item.dataUrl.length > MAX_BACKUP_PHOTO_DATA_URL_LENGTH) {
      throw new Error(`Photo « ${id} » trop volumineuse dans la sauvegarde.`)
    }
    let normalizedExplicitMime: string | null = null
    if (item.mimeType !== undefined && item.mimeType !== null) {
      if (typeof item.mimeType !== 'string' || item.mimeType.length > 60) {
        throw new Error(`Type MIME invalide pour la photo « ${id} ».`)
      }
      const normalizedMime = normalizeMimeType(item.mimeType)
      if (normalizedMime.includes('svg')) {
        throw new Error(
          `Type de photo non autorisé pour « ${id} » (SVG interdit).`,
        )
      }
      if (!ALLOWED_RASTER_MIME_TYPES.has(normalizedMime)) {
        throw new Error(
          `Type de photo non autorisé pour « ${id} » (format non pris en charge).`,
        )
      }
      normalizedExplicitMime = normalizedMime
    }
    const commaIdx = item.dataUrl.indexOf(',')
    const normalizedDataUrl =
      commaIdx > 0
        ? `${item.dataUrl.slice(0, commaIdx).toLowerCase()}${item.dataUrl.slice(commaIdx)}`
        : item.dataUrl
    const { blob, mimeType } = dataUrlToBlob(normalizedDataUrl)
    if (!CLOUD_SAFE_DATA_URL_REGEX.test(normalizedDataUrl)) {
      throw new Error(`Format de photo encodée invalide pour « ${id} ».`)
    }
    return {
      id,
      blob,
      mimeType: normalizedExplicitMime ?? mimeType,
      updatedAt: parseTimestampOrNow(item.updatedAt, nowIso),
    }
  })

  const validPhotoIds = new Set(photos.map((p) => p.id))

  const plants: Plant[] = parsed.plants.map((item, idx) => {
    if (!isObject(item) || typeof item.id !== 'string' || typeof item.name !== 'string') {
      throw new Error(`Fiche plante invalide à l’index ${idx}.`)
    }
    const id = requireStringInRange(
      item.id,
      1,
      120,
      `Identifiant plante invalide à l’index ${idx}.`,
    )
    const trimmedName = item.name.trim()
    if (trimmedName.length < 1 || trimmedName.length > 120) {
      throw new Error(
        `Le nom de la plante à l’index ${idx} doit contenir entre 1 et 120 caractères.`,
      )
    }

    if (
      !isNullableIsoDate(item.nextCheckDate) ||
      !isNullableIsoDate(item.lastWateredDate) ||
      !isNullableIsoDate(item.lastReservoirFillDate) ||
      !isNullableIsoDate(item.lastCheckedDate)
    ) {
      throw new Error(`Date invalide pour la plante « ${trimmedName} ».`)
    }

    const rawPhotoId = optionalNullableId(
      item.photoId,
      120,
      `Identifiant photo invalide pour la plante « ${trimmedName} ».`,
    )
    const photoId = rawPhotoId && validPhotoIds.has(rawPhotoId) ? rawPhotoId : null
    const illustrationKey = parseIllustrationKey(item.illustrationKey, trimmedName)

    const mode = item.wateringMode === 'reservoir' ? 'reservoir' : 'classic'
    const rawNickname = optionalStringMax(
      item.nickname,
      80,
      `Surnom trop long pour « ${trimmedName} » (max 80).`,
    )
    const plant: Plant = {
      id,
      name: trimmedName,
      ...(rawNickname ? { nickname: rawNickname } : {}),
      botanicalName: optionalStringMax(
        item.botanicalName,
        120,
        `Nom botanique trop long pour « ${trimmedName} » (max 120).`,
      ),
      photoId,
      location: optionalStringMax(
        item.location,
        120,
        `Emplacement trop long pour « ${trimmedName} » (max 120).`,
      ),
      lightNeeds: optionalStringMax(
        item.lightNeeds,
        120,
        `Besoin en lumière trop long pour « ${trimmedName} » (max 120).`,
      ),
      wateringCriteria: optionalStringMax(
        item.wateringCriteria,
        240,
        `Critère d’arrosage trop long pour « ${trimmedName} » (max 240).`,
      ),
      wateringMode: mode,
      checkIntervalDays: optionalBoundedInt(
        item.checkIntervalDays,
        1,
        365,
        `Fréquence invalide pour « ${trimmedName} » (1 à 365 jours).`,
      ),
      potDiameterCm: optionalBoundedNumber(
        item.potDiameterCm,
        1,
        200,
        `Diamètre de pot invalide pour « ${trimmedName} » (1 à 200 cm).`,
      ),
      notes: optionalStringMax(
        item.notes,
        2000,
        `Notes trop longues pour « ${trimmedName} » (max 2000).`,
      ),
      nextCheckDate: item.nextCheckDate ?? null,
      lastWateredDate: item.lastWateredDate ?? null,
      lastReservoirFillDate: item.lastReservoirFillDate ?? null,
      lastCheckedDate: item.lastCheckedDate ?? null,
      archived: Boolean(item.archived),
      isStarterGuide: Boolean(item.isStarterGuide),
      createdAt: parseTimestampOrNow(item.createdAt, nowIso),
      updatedAt: parseTimestampOrNow(item.updatedAt, nowIso),
    }
    if (illustrationKey !== undefined) {
      plant.illustrationKey = illustrationKey
    }
    return plant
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
    const id = requireStringInRange(
      item.id,
      1,
      120,
      `Identifiant événement invalide à l’index ${idx}.`,
    )
    const plantId = requireStringInRange(
      item.plantId,
      1,
      120,
      `Identifiant plante invalide sur l’événement à l’index ${idx}.`,
    )
    if (!isNullableIsoDate(item.nextCheckDateAfter)) {
      throw new Error(`Date suivante invalide sur l’événement à l’index ${idx}.`)
    }
    const postponedDays = optionalBoundedInt(
      item.postponedDays,
      1,
      365,
      `Report en jours invalide sur l’événement à l’index ${idx} (1 à 365).`,
    )
    const newPotDiameterCm = optionalBoundedNumber(
      item.newPotDiameterCm,
      1,
      200,
      `Diamètre de pot invalide sur l’événement à l’index ${idx} (1 à 200 cm).`,
    )
    const note =
      item.note === undefined || item.note === null
        ? undefined
        : optionalStringMax(
            item.note,
            1000,
            `Note d’événement trop longue à l’index ${idx} (max 1000).`,
          )
    const repottingPlanId =
      optionalNullableId(
        item.repottingPlanId,
        120,
        `Identifiant rempotage invalide sur l’événement à l’index ${idx}.`,
      ) ?? undefined

    return {
      id,
      plantId,
      type: item.type as PlantEvent['type'],
      date: item.date,
      createdAt: parseTimestampOrNow(item.createdAt, nowIso),
      postponedDays: postponedDays ?? undefined,
      nextCheckDateAfter: item.nextCheckDateAfter ?? undefined,
      note,
      repottingPlanId,
      newPotDiameterCm: newPotDiameterCm ?? undefined,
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
    const id = requireStringInRange(
      item.id,
      1,
      120,
      `Identifiant article invalide à l’index ${idx}.`,
    )
    const quantity =
      item.quantity === undefined
        ? 1
        : optionalBoundedInt(
            item.quantity,
            1,
            999,
            `Quantité invalide pour l’article à l’index ${idx} (1 à 999).`,
          )
    if (quantity === null) {
      throw new Error(`Quantité manquante pour l’article à l’index ${idx}.`)
    }

    return {
      id,
      category: item.category as PotItem['category'],
      diameterCm: optionalBoundedNumber(
        item.diameterCm,
        1,
        200,
        `Diamètre invalide pour l’article à l’index ${idx} (1 à 200 cm).`,
      ),
      quantity,
      status: item.status as PotItem['status'],
      plantId: optionalNullableId(
        item.plantId,
        120,
        `Identifiant plante invalide pour l’article à l’index ${idx}.`,
      ),
      notes: optionalStringMax(
        item.notes,
        1000,
        `Notes trop longues pour l’article à l’index ${idx} (max 1000).`,
      ),
      usedByRepottingId: optionalNullableId(
        item.usedByRepottingId,
        120,
        `Identifiant rempotage invalide pour l’article à l’index ${idx}.`,
      ),
      createdAt: parseTimestampOrNow(item.createdAt, nowIso),
      updatedAt: parseTimestampOrNow(item.updatedAt, nowIso),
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
    const id = requireStringInRange(
      item.id,
      1,
      120,
      `Identifiant rempotage invalide à l’index ${idx}.`,
    )
    const plantId = requireStringInRange(
      item.plantId,
      1,
      120,
      `Identifiant plante invalide sur le rempotage à l’index ${idx}.`,
    )
    if (
      !isNullableIsoDate(item.plannedDate) ||
      !isNullableIsoDate(item.completedDate)
    ) {
      throw new Error(`Date invalide sur le rempotage à l’index ${idx}.`)
    }

    let linkedItemIds: string[] = []
    if (item.linkedItemIds !== undefined) {
      if (
        !Array.isArray(item.linkedItemIds) ||
        item.linkedItemIds.length > MAX_BACKUP_LINKED_ITEMS
      ) {
        throw new Error(
          `Liste d’articles liés invalide sur le rempotage à l’index ${idx} (max ${MAX_BACKUP_LINKED_ITEMS}).`,
        )
      }
      linkedItemIds = item.linkedItemIds.map((linkedId) =>
        requireStringInRange(
          linkedId,
          1,
          120,
          `Identifiant d’article lié invalide sur le rempotage à l’index ${idx}.`,
        ),
      )
    }

    return {
      id,
      plantId,
      currentPotInfo: optionalStringMax(
        item.currentPotInfo,
        120,
        `Info pot actuel trop longue sur le rempotage à l’index ${idx} (max 120).`,
      ),
      targetDiameterCm: optionalBoundedNumber(
        item.targetDiameterCm,
        1,
        200,
        `Diamètre cible invalide sur le rempotage à l’index ${idx} (1 à 200 cm).`,
      ),
      neededItemsNote: optionalStringMax(
        item.neededItemsNote,
        500,
        `Besoins trop longs sur le rempotage à l’index ${idx} (max 500).`,
      ),
      linkedItemIds,
      plannedDate: item.plannedDate ?? null,
      completedDate: item.completedDate ?? null,
      status: item.status as RepottingPlan['status'],
      notes: optionalStringMax(
        item.notes,
        2000,
        `Notes trop longues sur le rempotage à l’index ${idx} (max 2000).`,
      ),
      createdAt: parseTimestampOrNow(item.createdAt, nowIso),
      updatedAt: parseTimestampOrNow(item.updatedAt, nowIso),
    }
  })

  return {
    exportedAt: parseTimestampOrNow(parsed.exportedAt, nowIso),
    plants,
    events,
    potItems,
    repottings,
    photos,
  }
}
