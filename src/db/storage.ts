import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { createStarterPlants } from '../data/starterPlants'
import type {
  PhotoRecord,
  Plant,
  PlantEvent,
  PotItem,
  RepottingPlan,
} from '../types/models'
import { createId } from '../utils/clipboard'

const DB_NAME = 'mes-plantes-db'
const DB_VERSION = 1

interface MesPlantesDB extends DBSchema {
  plants: {
    key: string
    value: Plant
  }
  events: {
    key: string
    value: PlantEvent
    indexes: { 'by-plantId': string }
  }
  photos: {
    key: string
    value: PhotoRecord
  }
  potItems: {
    key: string
    value: PotItem
  }
  repottings: {
    key: string
    value: RepottingPlan
  }
  meta: {
    key: string
    value: { key: string; value: unknown }
  }
}

let dbPromise: Promise<IDBPDatabase<MesPlantesDB>> | null = null

export function getDb(): Promise<IDBPDatabase<MesPlantesDB>> {
  if (!dbPromise) {
    dbPromise = openDB<MesPlantesDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('plants')) {
          db.createObjectStore('plants', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('events')) {
          const eventStore = db.createObjectStore('events', { keyPath: 'id' })
          eventStore.createIndex('by-plantId', 'plantId')
        }
        if (!db.objectStoreNames.contains('photos')) {
          db.createObjectStore('photos', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('potItems')) {
          db.createObjectStore('potItems', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('repottings')) {
          db.createObjectStore('repottings', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' })
        }
      },
    })
  }
  return dbPromise
}

export interface LoadedAppData {
  plants: Plant[]
  events: PlantEvent[]
  potItems: PotItem[]
  repottings: RepottingPlan[]
  photos: PhotoRecord[]
  starterBannerDismissed: boolean
}

export async function initializeAndLoadAll(): Promise<LoadedAppData> {
  const db = await getDb()
  const seeded = await db.get('meta', 'seeded')

  if (!seeded) {
    const existingPlants = await db.getAll('plants')
    const tx = db.transaction(['plants', 'meta'], 'readwrite')
    if (existingPlants.length === 0) {
      for (const plant of createStarterPlants()) {
        await tx.objectStore('plants').put(plant)
      }
    }
    await tx.objectStore('meta').put({ key: 'seeded', value: true })
    await tx.done
  }

  const [plants, events, potItems, repottings, photos, bannerMeta] =
    await Promise.all([
      db.getAll('plants'),
      db.getAll('events'),
      db.getAll('potItems'),
      db.getAll('repottings'),
      db.getAll('photos'),
      db.get('meta', 'starterBannerDismissed'),
    ])

  return {
    plants,
    events,
    potItems,
    repottings,
    photos,
    starterBannerDismissed: Boolean(bannerMeta?.value),
  }
}

export async function getMetaFlag<T = unknown>(key: string): Promise<T | undefined> {
  const db = await getDb()
  const record = await db.get('meta', key)
  return record?.value as T | undefined
}

export async function setMetaFlag(key: string, value: unknown): Promise<void> {
  const db = await getDb()
  await db.put('meta', { key, value })
}

export async function getSyncedUid(): Promise<string | null> {
  const value = await getMetaFlag<unknown>('syncedUid')
  return typeof value === 'string' && value.length > 0 ? value : null
}

export async function setSyncedUid(uid: string | null): Promise<void> {
  await setMetaFlag('syncedUid', uid)
}

export async function savePlant(plant: Plant): Promise<void> {
  const db = await getDb()
  await db.put('plants', plant)
}

export async function saveEvent(event: PlantEvent): Promise<void> {
  const db = await getDb()
  await db.put('events', event)
}

export async function deleteEventById(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('events', id)
}

export async function savePhoto(photo: PhotoRecord): Promise<void> {
  const db = await getDb()
  await db.put('photos', photo)
}

export async function deletePhotoById(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('photos', id)
}

export async function savePotItem(item: PotItem): Promise<void> {
  const db = await getDb()
  await db.put('potItems', item)
}

export async function deletePotItemById(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('potItems', id)
}

export async function saveRepotting(plan: RepottingPlan): Promise<void> {
  const db = await getDb()
  await db.put('repottings', plan)
}

export async function deleteRepottingById(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('repottings', id)
}

export async function savePlantAndEvent(
  plant: Plant,
  event: PlantEvent,
): Promise<void> {
  const db = await getDb()
  const tx = db.transaction(['plants', 'events'], 'readwrite')
  await tx.objectStore('plants').put(plant)
  await tx.objectStore('events').put(event)
  await tx.done
}

export async function undoPlantAndEvent(
  plantBefore: Plant,
  addedEventId: string,
): Promise<void> {
  const db = await getDb()
  const tx = db.transaction(['plants', 'events'], 'readwrite')
  await tx.objectStore('plants').put(plantBefore)
  await tx.objectStore('events').delete(addedEventId)
  await tx.done
}

export async function completeRepottingTransaction(params: {
  repotting: RepottingPlan
  plant: Plant
  repottingEvent: PlantEvent
  updatedPotItems: PotItem[]
}): Promise<void> {
  const db = await getDb()
  const tx = db.transaction(
    ['repottings', 'plants', 'events', 'potItems'],
    'readwrite',
  )
  await tx.objectStore('repottings').put(params.repotting)
  await tx.objectStore('plants').put(params.plant)
  await tx.objectStore('events').put(params.repottingEvent)
  for (const item of params.updatedPotItems) {
    await tx.objectStore('potItems').put(item)
  }
  await tx.done
}

export async function replaceAllData(data: {
  plants: Plant[]
  events: PlantEvent[]
  potItems: PotItem[]
  repottings: RepottingPlan[]
  photos: PhotoRecord[]
}): Promise<void> {
  const db = await getDb()
  const tx = db.transaction(
    ['plants', 'events', 'potItems', 'repottings', 'photos', 'meta'],
    'readwrite',
  )

  await Promise.all([
    tx.objectStore('plants').clear(),
    tx.objectStore('events').clear(),
    tx.objectStore('potItems').clear(),
    tx.objectStore('repottings').clear(),
    tx.objectStore('photos').clear(),
  ])

  for (const p of data.plants) await tx.objectStore('plants').put(p)
  for (const e of data.events) await tx.objectStore('events').put(e)
  for (const i of data.potItems) await tx.objectStore('potItems').put(i)
  for (const r of data.repottings) await tx.objectStore('repottings').put(r)
  for (const ph of data.photos) await tx.objectStore('photos').put(ph)
  await tx.objectStore('meta').put({ key: 'seeded', value: true })

  await tx.done
}

export async function replaceStoreItems<
  S extends 'plants' | 'events' | 'potItems' | 'repottings' | 'photos',
>(storeName: S, items: Array<MesPlantesDB[S]['value']>): Promise<void> {
  const db = await getDb()
  const tx = db.transaction(storeName, 'readwrite')
  await tx.objectStore(storeName).clear()
  for (const item of items) {
    await tx.objectStore(storeName).put(item)
  }
  await tx.done
}

/**
 * Recomputes lastWateredDate, lastReservoirFillDate, and lastCheckedDate
 * from the remaining events of a plant (after editing or deleting an event).
 */
export function recomputePlantDatesFromEvents(
  plant: Plant,
  allEventsForPlant: PlantEvent[],
): Plant {
  let lastWateredDate: string | null = null
  let lastReservoirFillDate: string | null = null
  let lastCheckedDate: string | null = null

  for (const ev of allEventsForPlant) {
    if (ev.type === 'watered') {
      if (!lastWateredDate || ev.date > lastWateredDate) {
        lastWateredDate = ev.date
      }
      if (!lastCheckedDate || ev.date > lastCheckedDate) {
        lastCheckedDate = ev.date
      }
    } else if (ev.type === 'reservoir_filled') {
      if (!lastReservoirFillDate || ev.date > lastReservoirFillDate) {
        lastReservoirFillDate = ev.date
      }
      if (!lastCheckedDate || ev.date > lastCheckedDate) {
        lastCheckedDate = ev.date
      }
    } else if (ev.type === 'soil_humid') {
      if (!lastCheckedDate || ev.date > lastCheckedDate) {
        lastCheckedDate = ev.date
      }
    }
  }

  return {
    ...plant,
    lastWateredDate,
    lastReservoirFillDate,
    lastCheckedDate,
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Selects only available pot inventory items explicitly linked to the repotting plan.
 */
export function selectConsumedPotItems(
  plan: RepottingPlan,
  potItems: PotItem[],
): PotItem[] {
  const linkedIds = new Set(plan.linkedItemIds)
  return potItems.filter(
    (item) => item.status === 'available' && linkedIds.has(item.id),
  )
}

export function applyRepottingCompletion(params: {
  plan: RepottingPlan
  plant: Plant
  potItems: PotItem[]
  completedDate: string
  targetDiameterCm: number | null
  nowIso?: string
  createPotId?: () => string
  createEventId?: () => string
}): {
  repotting: RepottingPlan
  plant: Plant
  repottingEvent: PlantEvent
  updatedPotItems: PotItem[]
  nextPotItems: PotItem[]
} {
  const {
    plan,
    plant,
    potItems,
    completedDate,
    targetDiameterCm,
    nowIso = new Date().toISOString(),
    createPotId = () => createId('pot'),
    createEventId = () => createId('ev'),
  } = params

  const repotting: RepottingPlan = {
    ...plan,
    status: 'done',
    completedDate,
    targetDiameterCm: targetDiameterCm ?? plan.targetDiameterCm,
    updatedAt: nowIso,
  }

  const updatedPlant: Plant = {
    ...plant,
    potDiameterCm:
      targetDiameterCm != null ? targetDiameterCm : plant.potDiameterCm,
    updatedAt: nowIso,
  }

  const repottingEvent: PlantEvent = {
    id: createEventId(),
    plantId: plant.id,
    type: 'repotted',
    date: completedDate,
    createdAt: nowIso,
    repottingPlanId: plan.id,
    newPotDiameterCm: targetDiameterCm,
    note: plan.notes || undefined,
  }

  const consumedIds = new Set(
    selectConsumedPotItems(plan, potItems).map((item) => item.id),
  )
  const updatedPotItems: PotItem[] = []
  let nextPotItems = [...potItems]

  for (const item of potItems) {
    if (!consumedIds.has(item.id)) continue

    if (item.quantity <= 1) {
      const consumed: PotItem = {
        ...item,
        status: 'used',
        usedByRepottingId: plan.id,
        updatedAt: nowIso,
      }
      updatedPotItems.push(consumed)
      nextPotItems = nextPotItems.map((i) =>
        i.id === consumed.id ? consumed : i,
      )
    } else {
      const remaining: PotItem = {
        ...item,
        quantity: item.quantity - 1,
        updatedAt: nowIso,
      }
      const usedCopy: PotItem = {
        ...item,
        id: createPotId(),
        quantity: 1,
        status: 'used',
        usedByRepottingId: plan.id,
        createdAt: nowIso,
        updatedAt: nowIso,
      }
      updatedPotItems.push(remaining, usedCopy)
      nextPotItems = nextPotItems.map((i) =>
        i.id === remaining.id ? remaining : i,
      )
      nextPotItems.unshift(usedCopy)
    }
  }

  return {
    repotting,
    plant: updatedPlant,
    repottingEvent,
    updatedPotItems,
    nextPotItems,
  }
}
