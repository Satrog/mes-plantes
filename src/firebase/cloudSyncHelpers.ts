import { createStarterPlants } from '../data/starterPlants'
import type {
  PhotoRecord,
  Plant,
  PlantEvent,
  PotItem,
  RepottingPlan,
} from '../types/models'

export type CloudInitStatus = 'created_from_local' | 'using_cloud' | 'conflict'

export type CloudConflictStrategy = 'merge' | 'use_cloud' | 'use_local'
export type CloudConflictResolution = CloudConflictStrategy

export interface CloudConflictSummary {
  localCount: number
  cloudCount: number
  localPlantNames: string[]
  cloudPlantNames: string[]
}

export interface CloudSnapshot {
  plants: Plant[]
  events: PlantEvent[]
  potItems: PotItem[]
  repottings: RepottingPlan[]
  photos: PhotoRecord[]
  starterBannerDismissed: boolean
}

export type CloudInitResult =
  | { status: 'created_from_local' }
  | { status: 'using_cloud' }
  | {
      status: 'conflict'
      summary: CloudConflictSummary
      cloudSnapshot: CloudSnapshot
    }

const starterTemplatesById = new Map(
  createStarterPlants().map((plant) => [plant.id, plant]),
)

export function isUnmodifiedStarterPlant(plant: Plant): boolean {
  if (!plant.isStarterGuide) return false
  const template = starterTemplatesById.get(plant.id)
  if (!template) return false

  return (
    plant.name === template.name &&
    plant.botanicalName === template.botanicalName &&
    plant.photoId === null &&
    (plant.illustrationKey ?? template.illustrationKey ?? null) ===
      (template.illustrationKey ?? null) &&
    plant.location === template.location &&
    plant.lightNeeds === template.lightNeeds &&
    plant.wateringCriteria === template.wateringCriteria &&
    plant.wateringMode === template.wateringMode &&
    plant.checkIntervalDays === template.checkIntervalDays &&
    plant.potDiameterCm === template.potDiameterCm &&
    plant.notes === template.notes &&
    plant.nextCheckDate === template.nextCheckDate &&
    plant.lastWateredDate === template.lastWateredDate &&
    plant.lastReservoirFillDate === template.lastReservoirFillDate &&
    plant.lastCheckedDate === template.lastCheckedDate &&
    plant.archived === false
  )
}

export function hasCustomLocalData(localData: CloudSnapshot): boolean {
  if (
    localData.events.length > 0 ||
    localData.potItems.length > 0 ||
    localData.repottings.length > 0 ||
    localData.photos.length > 0
  ) {
    return true
  }
  return localData.plants.some((plant) => !isUnmodifiedStarterPlant(plant))
}

export function isCloudSnapshotEmpty(snapshot: CloudSnapshot): boolean {
  return (
    snapshot.plants.length === 0 &&
    snapshot.events.length === 0 &&
    snapshot.potItems.length === 0 &&
    snapshot.repottings.length === 0 &&
    snapshot.photos.length === 0
  )
}

export function determineCloudInitAction(params: {
  uid: string
  lastSyncedUid: string | null
  localData: CloudSnapshot
  cloudSnapshot: CloudSnapshot | null
}): CloudInitResult {
  const { uid, lastSyncedUid, localData, cloudSnapshot } = params

  if (lastSyncedUid === uid) {
    return { status: 'using_cloud' }
  }

  if (!cloudSnapshot || isCloudSnapshotEmpty(cloudSnapshot)) {
    return { status: 'created_from_local' }
  }

  if (!hasCustomLocalData(localData)) {
    return { status: 'using_cloud' }
  }

  return {
    status: 'conflict',
    summary: {
      localCount: localData.plants.length,
      cloudCount: cloudSnapshot.plants.length,
      localPlantNames: localData.plants.map((p) => p.name),
      cloudPlantNames: cloudSnapshot.plants.map((p) => p.name),
    },
    cloudSnapshot,
  }
}

export function compareIsoTimestamp(a: string, b: string): number {
  const parsedA = Date.parse(a)
  const parsedB = Date.parse(b)
  const validA = !Number.isNaN(parsedA)
  const validB = !Number.isNaN(parsedB)

  if (validA && validB) {
    if (parsedA > parsedB) return 1
    if (parsedA < parsedB) return -1
    return 0
  }
  if (validA && !validB) return 1
  if (!validA && validB) return -1
  if (a > b) return 1
  if (a < b) return -1
  return 0
}

export function withPreservedCreatedAt<T extends { createdAt: string }>(
  item: T,
  existingCreatedAt: string | undefined,
): T {
  if (typeof existingCreatedAt === 'string' && existingCreatedAt.length > 0) {
    return item.createdAt === existingCreatedAt
      ? item
      : { ...item, createdAt: existingCreatedAt }
  }
  return item
}

function mergeById<T extends { id: string }>(
  localItems: T[],
  cloudItems: T[],
  pickPreferred: (localItem: T, cloudItem: T) => T,
): T[] {
  const merged = new Map<string, T>()
  for (const item of cloudItems) {
    merged.set(item.id, item)
  }
  for (const localItem of localItems) {
    const cloudItem = merged.get(localItem.id)
    if (!cloudItem) {
      merged.set(localItem.id, localItem)
    } else {
      merged.set(localItem.id, pickPreferred(localItem, cloudItem))
    }
  }
  return Array.from(merged.values())
}

export function mergeSnapshots(
  local: CloudSnapshot,
  cloud: CloudSnapshot,
): CloudSnapshot {
  const plants = mergeById(local.plants, cloud.plants, (localPlant, cloudPlant) => {
    const localUntouched = isUnmodifiedStarterPlant(localPlant)
    const cloudUntouched = isUnmodifiedStarterPlant(cloudPlant)
    if (localUntouched && !cloudUntouched) {
      return cloudPlant
    }
    if (!localUntouched && cloudUntouched) {
      return withPreservedCreatedAt(localPlant, cloudPlant.createdAt)
    }
    return compareIsoTimestamp(localPlant.updatedAt, cloudPlant.updatedAt) >= 0
      ? withPreservedCreatedAt(localPlant, cloudPlant.createdAt)
      : cloudPlant
  })

  const events = mergeById(local.events, cloud.events, (localEv, cloudEv) =>
    compareIsoTimestamp(localEv.createdAt, cloudEv.createdAt) >= 0
      ? withPreservedCreatedAt(localEv, cloudEv.createdAt)
      : cloudEv,
  )

  const potItems = mergeById(local.potItems, cloud.potItems, (localItem, cloudItem) =>
    compareIsoTimestamp(localItem.updatedAt, cloudItem.updatedAt) >= 0
      ? withPreservedCreatedAt(localItem, cloudItem.createdAt)
      : cloudItem,
  )

  const repottings = mergeById(
    local.repottings,
    cloud.repottings,
    (localPlan, cloudPlan) =>
      compareIsoTimestamp(localPlan.updatedAt, cloudPlan.updatedAt) >= 0
        ? withPreservedCreatedAt(localPlan, cloudPlan.createdAt)
        : cloudPlan,
  )

  const photos = mergeById(local.photos, cloud.photos, (localPhoto, cloudPhoto) =>
    compareIsoTimestamp(localPhoto.updatedAt, cloudPhoto.updatedAt) >= 0
      ? localPhoto
      : cloudPhoto,
  )

  return {
    plants,
    events,
    potItems,
    repottings,
    photos,
    starterBannerDismissed:
      local.starterBannerDismissed || cloud.starterBannerDismissed,
  }
}

export const DEFAULT_MAX_BATCH_OPS = 400
export const DEFAULT_MAX_BATCH_BYTES = 4 * 1024 * 1024 // 4 MiB

const textEncoder = new TextEncoder()

export function estimateDocBytes(payload: unknown): number {
  if (payload === null || payload === undefined) return 128
  return textEncoder.encode(JSON.stringify(payload)).byteLength + 128
}

export function chunkBatchedOps<T>(
  items: Array<{ op: T; estimatedBytes: number }>,
  limits?: { maxOps?: number; maxBytes?: number },
): T[][] {
  const maxOps = limits?.maxOps ?? DEFAULT_MAX_BATCH_OPS
  const maxBytes = limits?.maxBytes ?? DEFAULT_MAX_BATCH_BYTES

  const chunks: T[][] = []
  let currentChunk: T[] = []
  let currentBytes = 0

  for (const item of items) {
    const wouldExceedOps = currentChunk.length >= maxOps
    const wouldExceedBytes =
      currentChunk.length > 0 && currentBytes + item.estimatedBytes > maxBytes

    if (wouldExceedOps || wouldExceedBytes) {
      chunks.push(currentChunk)
      currentChunk = []
      currentBytes = 0
    }

    currentChunk.push(item.op)
    currentBytes += item.estimatedBytes
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk)
  }

  return chunks
}
