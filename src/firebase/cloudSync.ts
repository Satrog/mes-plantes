import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
  type DocumentReference,
  type Unsubscribe,
} from 'firebase/firestore'
import { getSyncedUid, setSyncedUid } from '../db/storage'
import type {
  PhotoRecord,
  Plant,
  PlantEvent,
  PotItem,
  RepottingPlan,
} from '../types/models'
import { blobToDataUrl, dataUrlToBlob } from '../utils/photos'
import { firebaseAuth, firestoreDb } from './client'
import {
  chunkBatchedOps,
  determineCloudInitAction,
  estimateDocBytes,
  withPreservedCreatedAt,
  type CloudInitResult,
  type CloudSnapshot,
} from './cloudSyncHelpers'

export {
  chunkBatchedOps,
  compareIsoTimestamp,
  determineCloudInitAction,
  estimateDocBytes,
  hasCustomLocalData,
  isCloudSnapshotEmpty,
  isUnmodifiedStarterPlant,
  mergeSnapshots,
  withPreservedCreatedAt,
  type CloudConflictResolution,
  type CloudConflictStrategy,
  type CloudConflictSummary,
  type CloudInitResult,
  type CloudInitStatus,
  type CloudSnapshot,
} from './cloudSyncHelpers'

export type SyncState = 'local' | 'syncing' | 'synced' | 'error'

export interface CloudPhotoDoc {
  id: string
  mimeType: string
  dataUrl: string
  updatedAt: string
}

interface BatchOpItem {
  op: (batch: ReturnType<typeof writeBatch>) => void
  estimatedBytes: number
}

function userCol(uid: string, name: string) {
  return collection(firestoreDb, 'users', uid, name)
}

function userDoc(uid: string, colName: string, docId: string) {
  return doc(firestoreDb, 'users', uid, colName, docId)
}

function stripUndefined<T extends object>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v
    }
  }
  return out
}

/**
 * Sanitizes a Plant document before writing to Firestore so it always passes
 * the deployed strict `firestore.rules` allowlist (including deployments prior
 * to `illustrationKey` being added to `hasOnlyAllowedFields`).
 */
export function toCloudPlantPayload(plant: Plant): Record<string, unknown> {
  const { illustrationKey: _omittedIll, nickname: _omittedNick, ...rest } = plant
  void _omittedIll
  void _omittedNick
  return stripUndefined({
    ...rest,
    name: (rest.name || 'Plante').slice(0, 120),
    botanicalName: (rest.botanicalName ?? '').slice(0, 160),
    location: (rest.location ?? '').slice(0, 160),
    lightNeeds: (rest.lightNeeds ?? '').slice(0, 300),
    wateringCriteria: (rest.wateringCriteria ?? '').slice(0, 500),
    notes: (rest.notes ?? '').slice(0, 2000),
  })
}

export function observeAuth(callback: (user: User | null) => void): Unsubscribe {
  void getRedirectResult(firebaseAuth).catch(() => {
    // Redirect errors are handled when user initiates sign-in again
  })
  return onAuthStateChanged(firebaseAuth, callback)
}

export async function signInWithGoogle(): Promise<void> {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  try {
    await signInWithPopup(firebaseAuth, provider)
  } catch (err) {
    const code = (err as { code?: string })?.code
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(firebaseAuth, provider)
      return
    }
    throw err
  }
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<void> {
  await signInWithEmailAndPassword(firebaseAuth, email.trim(), password)
}

export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<void> {
  await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password)
}

export async function signOutCloud(): Promise<void> {
  await signOut(firebaseAuth)
  await setSyncedUid(null).catch(() => {
    // Best-effort clear of local syncedUid marker
  })
}

export function formatFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? ''
  switch (code) {
    case 'auth/invalid-email':
      return 'Adresse e-mail invalide.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou mot de passe incorrect.'
    case 'auth/email-already-in-use':
      return 'Un compte existe déjà avec cette adresse e-mail. Essayez « Se connecter ».'
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.'
    case 'auth/popup-closed-by-user':
      return 'Fenêtre de connexion fermée avant la fin.'
    case 'auth/unauthorized-domain':
      return 'Ce domaine n’est pas encore autorisé dans Firebase Authentication (Settings → Authorized domains).'
    case 'auth/network-request-failed':
      return 'Connexion réseau impossible. Réessayez une fois en ligne.'
    default:
      return err instanceof Error
        ? err.message
        : 'Impossible de se connecter à Firebase.'
  }
}

async function commitBatchedWrites(items: BatchOpItem[]): Promise<void> {
  const chunks = chunkBatchedOps(items)
  for (const chunk of chunks) {
    const batch = writeBatch(firestoreDb)
    for (const op of chunk) {
      op(batch)
    }
    await batch.commit()
  }
}

type CreatedAtColName = 'plants' | 'events' | 'potItems' | 'repottings'
type ExistingCreatedAtByCol = Partial<
  Record<CreatedAtColName, Map<string, string>>
>

async function buildSnapshotSetOps(
  uid: string,
  data: {
    plants: Plant[]
    events: PlantEvent[]
    potItems: PotItem[]
    repottings: RepottingPlan[]
    photos: PhotoRecord[]
    starterBannerDismissed?: boolean
  },
  existingCreatedAtByCol?: ExistingCreatedAtByCol,
): Promise<{
  ops: BatchOpItem[]
  idsByCollection: Record<string, Set<string>>
}> {
  const ops: BatchOpItem[] = []
  const idsByCollection: Record<string, Set<string>> = {
    plants: new Set(),
    events: new Set(),
    potItems: new Set(),
    repottings: new Set(),
    photos: new Set(),
  }

  for (const plant of data.plants) {
    const normalizedPlant = withPreservedCreatedAt(
      plant,
      existingCreatedAtByCol?.plants?.get(plant.id),
    )
    const payload = toCloudPlantPayload(normalizedPlant)
    idsByCollection.plants.add(plant.id)
    ops.push({
      op: (b) => b.set(userDoc(uid, 'plants', plant.id), payload),
      estimatedBytes: estimateDocBytes(payload),
    })
  }
  for (const ev of data.events) {
    const normalizedEv = withPreservedCreatedAt(
      ev,
      existingCreatedAtByCol?.events?.get(ev.id),
    )
    const payload = stripUndefined(normalizedEv)
    idsByCollection.events.add(ev.id)
    ops.push({
      op: (b) => b.set(userDoc(uid, 'events', ev.id), payload),
      estimatedBytes: estimateDocBytes(payload),
    })
  }
  for (const item of data.potItems) {
    const normalizedItem = withPreservedCreatedAt(
      item,
      existingCreatedAtByCol?.potItems?.get(item.id),
    )
    const payload = stripUndefined(normalizedItem)
    idsByCollection.potItems.add(item.id)
    ops.push({
      op: (b) => b.set(userDoc(uid, 'potItems', item.id), payload),
      estimatedBytes: estimateDocBytes(payload),
    })
  }
  for (const plan of data.repottings) {
    const normalizedPlan = withPreservedCreatedAt(
      plan,
      existingCreatedAtByCol?.repottings?.get(plan.id),
    )
    const payload = stripUndefined(normalizedPlan)
    idsByCollection.repottings.add(plan.id)
    ops.push({
      op: (b) => b.set(userDoc(uid, 'repottings', plan.id), payload),
      estimatedBytes: estimateDocBytes(payload),
    })
  }

  for (const photo of data.photos) {
    const dataUrl = await blobToDataUrl(photo.blob)
    if (dataUrl.length <= 840_000) {
      const payload: CloudPhotoDoc = {
        id: photo.id,
        mimeType: photo.mimeType || photo.blob.type || 'image/jpeg',
        dataUrl,
        updatedAt: photo.updatedAt,
      }
      idsByCollection.photos.add(photo.id)
      ops.push({
        op: (b) => b.set(userDoc(uid, 'photos', photo.id), payload),
        estimatedBytes: estimateDocBytes(payload),
      })
    }
  }

  if (typeof data.starterBannerDismissed === 'boolean') {
    const metaPayload = {
      key: 'starterBannerDismissed',
      value: data.starterBannerDismissed,
    }
    ops.push({
      op: (b) =>
        b.set(userDoc(uid, 'meta', 'starterBannerDismissed'), metaPayload),
      estimatedBytes: estimateDocBytes(metaPayload),
    })
  }

  return { ops, idsByCollection }
}

export async function uploadFullSnapshotToCloud(
  uid: string,
  data: {
    plants: Plant[]
    events: PlantEvent[]
    potItems: PotItem[]
    repottings: RepottingPlan[]
    photos: PhotoRecord[]
    starterBannerDismissed?: boolean
  },
): Promise<void> {
  const { ops } = await buildSnapshotSetOps(uid, data)
  await commitBatchedWrites(ops)
}

export async function replaceCloudData(
  uid: string,
  data: {
    plants: Plant[]
    events: PlantEvent[]
    potItems: PotItem[]
    repottings: RepottingPlan[]
    photos: PhotoRecord[]
    starterBannerDismissed?: boolean
  },
): Promise<void> {
  const colNames = ['plants', 'events', 'potItems', 'repottings', 'photos'] as const
  const existingSnaps = await Promise.all(
    colNames.map((colName) => getDocs(userCol(uid, colName))),
  )

  const existingCreatedAtByCol: ExistingCreatedAtByCol = {
    plants: new Map(),
    events: new Map(),
    potItems: new Map(),
    repottings: new Map(),
  }

  colNames.forEach((colName, idx) => {
    if (colName === 'photos') return
    const createdAtMap = existingCreatedAtByCol[colName]!
    existingSnaps[idx].forEach((docSnap) => {
      const rawCreatedAt = docSnap.data()?.createdAt
      if (typeof rawCreatedAt === 'string' && rawCreatedAt.length > 0) {
        createdAtMap.set(docSnap.id, rawCreatedAt)
      }
    })
  })

  const { ops: setOps, idsByCollection } = await buildSnapshotSetOps(
    uid,
    data,
    existingCreatedAtByCol,
  )

  const obsoleteRefs: DocumentReference[] = []
  colNames.forEach((colName, idx) => {
    const nextIds = idsByCollection[colName]
    existingSnaps[idx].forEach((docSnap) => {
      if (!nextIds.has(docSnap.id)) {
        obsoleteRefs.push(docSnap.ref)
      }
    })
  })

  // Write all new/updated docs first so a mid-way failure never wipes the cloud
  await commitBatchedWrites(setOps)

  if (obsoleteRefs.length > 0) {
    const deleteOps: BatchOpItem[] = obsoleteRefs.map((ref) => ({
      op: (b) => b.delete(ref),
      estimatedBytes: 128,
    }))
    await commitBatchedWrites(deleteOps)
  }
}

export async function fetchCloudSnapshot(uid: string): Promise<CloudSnapshot> {
  const [
    plantsSnap,
    eventsSnap,
    potItemsSnap,
    repottingsSnap,
    photosSnap,
    bannerSnap,
  ] = await Promise.all([
    getDocs(userCol(uid, 'plants')),
    getDocs(userCol(uid, 'events')),
    getDocs(userCol(uid, 'potItems')),
    getDocs(userCol(uid, 'repottings')),
    getDocs(userCol(uid, 'photos')),
    getDoc(userDoc(uid, 'meta', 'starterBannerDismissed')),
  ])

  const photos: PhotoRecord[] = []
  for (const docSnap of photosSnap.docs) {
    const raw = docSnap.data() as CloudPhotoDoc
    try {
      const { blob, mimeType } = dataUrlToBlob(raw.dataUrl)
      photos.push({
        id: raw.id,
        blob,
        mimeType: raw.mimeType || mimeType,
        updatedAt: raw.updatedAt,
      })
    } catch {
      // Skip malformed/disallowed photo doc
    }
  }

  return {
    plants: plantsSnap.docs.map((d) => d.data() as Plant),
    events: eventsSnap.docs.map((d) => d.data() as PlantEvent),
    potItems: potItemsSnap.docs.map((d) => d.data() as PotItem),
    repottings: repottingsSnap.docs.map((d) => d.data() as RepottingPlan),
    photos,
    starterBannerDismissed: bannerSnap.exists()
      ? Boolean(bannerSnap.data()?.value)
      : false,
  }
}

export async function ensureCloudInitialized(
  uid: string,
  localDataOrGetter: CloudSnapshot | (() => CloudSnapshot),
): Promise<CloudInitResult> {
  const lastSyncedUid = await getSyncedUid()
  if (lastSyncedUid === uid) {
    return { status: 'using_cloud' }
  }

  const cloudSnapshot = await fetchCloudSnapshot(uid)
  const localData =
    typeof localDataOrGetter === 'function'
      ? localDataOrGetter()
      : localDataOrGetter
  const decision = determineCloudInitAction({
    uid,
    lastSyncedUid,
    localData,
    cloudSnapshot,
  })

  if (decision.status === 'created_from_local') {
    await uploadFullSnapshotToCloud(uid, localData)
    await setSyncedUid(uid)
    return { status: 'created_from_local' }
  }

  if (decision.status === 'using_cloud') {
    await setSyncedUid(uid)
    return { status: 'using_cloud' }
  }

  return decision
}

export function subscribeToCloudData(
  uid: string,
  handlers: {
    onPlants: (plants: Plant[]) => void
    onEvents: (events: PlantEvent[]) => void
    onPotItems: (items: PotItem[]) => void
    onRepottings: (plans: RepottingPlan[]) => void
    onPhotos: (photos: PhotoRecord[]) => void
    onStarterBannerDismissed?: (dismissed: boolean) => void
    onAuxiliaryState?: (aux: {
      roomsJson?: string
      cuttingsJson?: string
      wishlistJson?: string
      nicknamesJson?: string
      weeklyJson?: string
    }) => void
    onError: (err: Error) => void
  },
): Unsubscribe {
  const unsubs: Unsubscribe[] = []
  const photoCache = new Map<
    string,
    { updatedAt: string; dataUrlLength: number; record: PhotoRecord }
  >()

  unsubs.push(
    onSnapshot(
      userCol(uid, 'plants'),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as Plant)
        handlers.onPlants(items)
      },
      handlers.onError,
    ),
  )

  unsubs.push(
    onSnapshot(
      userCol(uid, 'events'),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as PlantEvent)
        handlers.onEvents(items)
      },
      handlers.onError,
    ),
  )

  unsubs.push(
    onSnapshot(
      userCol(uid, 'potItems'),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as PotItem)
        handlers.onPotItems(items)
      },
      handlers.onError,
    ),
  )

  unsubs.push(
    onSnapshot(
      userCol(uid, 'repottings'),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as RepottingPlan)
        handlers.onRepottings(items)
      },
      handlers.onError,
    ),
  )

  unsubs.push(
    onSnapshot(
      userCol(uid, 'photos'),
      (snap) => {
        const activeIds = new Set<string>()
        const list: PhotoRecord[] = []

        for (const d of snap.docs) {
          const raw = d.data() as CloudPhotoDoc
          activeIds.add(raw.id)
          const dataUrlLength =
            typeof raw.dataUrl === 'string' ? raw.dataUrl.length : 0
          const cached = photoCache.get(raw.id)

          if (
            cached &&
            cached.updatedAt === raw.updatedAt &&
            cached.dataUrlLength === dataUrlLength
          ) {
            list.push(cached.record)
            continue
          }

          try {
            const { blob, mimeType } = dataUrlToBlob(raw.dataUrl)
            const record: PhotoRecord = {
              id: raw.id,
              blob,
              mimeType: raw.mimeType || mimeType,
              updatedAt: raw.updatedAt,
            }
            photoCache.set(raw.id, {
              updatedAt: raw.updatedAt,
              dataUrlLength,
              record,
            })
            list.push(record)
          } catch {
            photoCache.delete(raw.id)
          }
        }

        for (const cachedId of photoCache.keys()) {
          if (!activeIds.has(cachedId)) {
            photoCache.delete(cachedId)
          }
        }

        handlers.onPhotos(list)
      },
      handlers.onError,
    ),
  )

  unsubs.push(
    onSnapshot(
      userCol(uid, 'meta'),
      (snap) => {
        const metaMap = new Map<string, unknown>()
        for (const d of snap.docs) {
          const data = d.data() as { key?: string; value?: unknown }
          metaMap.set(d.id, data?.value)
        }
        if (metaMap.has('starterBannerDismissed')) {
          handlers.onStarterBannerDismissed?.(
            Boolean(metaMap.get('starterBannerDismissed')),
          )
        }
        const roomsJson = parseChunkedMetaJson(metaMap, 'rooms')
        const cuttingsJson = parseChunkedMetaJson(metaMap, 'cuttings')
        const wishlistJson = parseChunkedMetaJson(metaMap, 'wishlist')
        const nicknamesJson = parseChunkedMetaJson(metaMap, 'nicknames')
        const weeklyJson = parseChunkedMetaJson(metaMap, 'weekly')
        if (
          roomsJson !== undefined ||
          cuttingsJson !== undefined ||
          wishlistJson !== undefined ||
          nicknamesJson !== undefined ||
          weeklyJson !== undefined
        ) {
          handlers.onAuxiliaryState?.({
            roomsJson,
            cuttingsJson,
            wishlistJson,
            nicknamesJson,
            weeklyJson,
          })
        }
      },
      handlers.onError,
    ),
  )

  return () => {
    for (const unsub of unsubs) unsub()
  }
}

const META_CHUNK_SIZE = 440

export function parseChunkedMetaJson(
  metaMap: Map<string, unknown>,
  prefix: string,
): string | undefined {
  const countRaw = metaMap.get(`${prefix}_count`)
  if (typeof countRaw !== 'number' || !Number.isInteger(countRaw) || countRaw < 0) {
    return undefined
  }
  if (countRaw === 0) return '[]'
  const parts: string[] = []
  for (let i = 0; i < countRaw; i += 1) {
    const chunk = metaMap.get(`${prefix}_${i}`)
    if (typeof chunk !== 'string') return undefined
    parts.push(chunk)
  }
  return parts.join('')
}

export async function cloudSaveChunkedMetaJson(
  uid: string,
  prefix: string,
  jsonString: string,
): Promise<void> {
  const chunks: string[] = []
  for (let i = 0; i < jsonString.length; i += META_CHUNK_SIZE) {
    chunks.push(jsonString.slice(i, i + META_CHUNK_SIZE))
  }
  const batch = writeBatch(firestoreDb)
  const countKey = `${prefix}_count`
  batch.set(userDoc(uid, 'meta', countKey), {
    key: countKey,
    value: chunks.length,
  })
  chunks.forEach((chunk, index) => {
    const chunkKey = `${prefix}_${index}`
    batch.set(userDoc(uid, 'meta', chunkKey), {
      key: chunkKey,
      value: chunk,
    })
  })
  await batch.commit()
}

export async function cloudSetMetaFlag(
  uid: string,
  key: string,
  value: boolean | string | number,
): Promise<void> {
  await setDoc(userDoc(uid, 'meta', key), { key, value })
}

export async function cloudSetStarterBannerDismissed(
  uid: string,
  dismissed: boolean,
): Promise<void> {
  await cloudSetMetaFlag(uid, 'starterBannerDismissed', dismissed)
}

// Single-record cloud mirrors
export async function cloudSavePlant(uid: string, plant: Plant): Promise<void> {
  await setDoc(userDoc(uid, 'plants', plant.id), toCloudPlantPayload(plant))
}

export async function cloudSaveEvent(
  uid: string,
  event: PlantEvent,
): Promise<void> {
  await setDoc(userDoc(uid, 'events', event.id), stripUndefined(event))
}

export async function cloudDeleteEvent(
  uid: string,
  eventId: string,
): Promise<void> {
  await deleteDoc(userDoc(uid, 'events', eventId))
}

export async function cloudSavePlantAndEvent(
  uid: string,
  plant: Plant,
  event: PlantEvent,
): Promise<void> {
  const batch = writeBatch(firestoreDb)
  batch.set(userDoc(uid, 'plants', plant.id), toCloudPlantPayload(plant))
  batch.set(userDoc(uid, 'events', event.id), stripUndefined(event))
  await batch.commit()
}

export async function cloudUndoPlantAndEvent(
  uid: string,
  plantBefore: Plant,
  addedEventId: string,
): Promise<void> {
  const batch = writeBatch(firestoreDb)
  batch.set(
    userDoc(uid, 'plants', plantBefore.id),
    toCloudPlantPayload(plantBefore),
  )
  batch.delete(userDoc(uid, 'events', addedEventId))
  await batch.commit()
}

export async function cloudSavePhoto(
  uid: string,
  photo: PhotoRecord,
): Promise<void> {
  const dataUrl = await blobToDataUrl(photo.blob)
  if (dataUrl.length > 840_000) {
    throw new Error('La photo est trop volumineuse pour la synchronisation cloud.')
  }
  const payload: CloudPhotoDoc = {
    id: photo.id,
    mimeType: photo.mimeType || photo.blob.type || 'image/jpeg',
    dataUrl,
    updatedAt: photo.updatedAt,
  }
  await setDoc(userDoc(uid, 'photos', photo.id), payload)
}

export async function cloudDeletePhoto(
  uid: string,
  photoId: string,
): Promise<void> {
  await deleteDoc(userDoc(uid, 'photos', photoId))
}

export async function cloudSavePotItem(
  uid: string,
  item: PotItem,
): Promise<void> {
  await setDoc(userDoc(uid, 'potItems', item.id), stripUndefined(item))
}

export async function cloudDeletePotItem(
  uid: string,
  itemId: string,
): Promise<void> {
  await deleteDoc(userDoc(uid, 'potItems', itemId))
}

export async function cloudSaveRepotting(
  uid: string,
  plan: RepottingPlan,
): Promise<void> {
  await setDoc(userDoc(uid, 'repottings', plan.id), stripUndefined(plan))
}

export async function cloudDeleteRepotting(
  uid: string,
  planId: string,
): Promise<void> {
  await deleteDoc(userDoc(uid, 'repottings', planId))
}

export async function cloudCompleteRepotting(
  uid: string,
  params: {
    repotting: RepottingPlan
    plant: Plant
    repottingEvent: PlantEvent
    updatedPotItems: PotItem[]
  },
): Promise<void> {
  const ops: BatchOpItem[] = []
  const repottingPayload = stripUndefined(params.repotting)
  ops.push({
    op: (b) => b.set(userDoc(uid, 'repottings', params.repotting.id), repottingPayload),
    estimatedBytes: estimateDocBytes(repottingPayload),
  })

  const plantPayload = toCloudPlantPayload(params.plant)
  ops.push({
    op: (b) => b.set(userDoc(uid, 'plants', params.plant.id), plantPayload),
    estimatedBytes: estimateDocBytes(plantPayload),
  })

  const eventPayload = stripUndefined(params.repottingEvent)
  ops.push({
    op: (b) => b.set(userDoc(uid, 'events', params.repottingEvent.id), eventPayload),
    estimatedBytes: estimateDocBytes(eventPayload),
  })

  for (const item of params.updatedPotItems) {
    const itemPayload = stripUndefined(item)
    ops.push({
      op: (b) => b.set(userDoc(uid, 'potItems', item.id), itemPayload),
      estimatedBytes: estimateDocBytes(itemPayload),
    })
  }

  await commitBatchedWrites(ops)
}
