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
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import type {
  PhotoRecord,
  Plant,
  PlantEvent,
  PotItem,
  RepottingPlan,
} from '../types/models'
import { blobToDataUrl, dataUrlToBlob } from '../utils/photos'
import { firebaseAuth, firestoreDb } from './client'

export type SyncState = 'local' | 'syncing' | 'synced' | 'error'

export interface CloudPhotoDoc {
  id: string
  mimeType: string
  dataUrl: string
  updatedAt: string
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

async function commitBatchedWrites(
  ops: Array<(batch: ReturnType<typeof writeBatch>) => void>,
): Promise<void> {
  const CHUNK_SIZE = 400
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const batch = writeBatch(firestoreDb)
    for (const op of ops.slice(i, i + CHUNK_SIZE)) {
      op(batch)
    }
    await batch.commit()
  }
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
  const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = []

  for (const plant of data.plants) {
    ops.push((b) =>
      b.set(userDoc(uid, 'plants', plant.id), stripUndefined(plant)),
    )
  }
  for (const ev of data.events) {
    ops.push((b) => b.set(userDoc(uid, 'events', ev.id), stripUndefined(ev)))
  }
  for (const item of data.potItems) {
    ops.push((b) =>
      b.set(userDoc(uid, 'potItems', item.id), stripUndefined(item)),
    )
  }
  for (const plan of data.repottings) {
    ops.push((b) =>
      b.set(userDoc(uid, 'repottings', plan.id), stripUndefined(plan)),
    )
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
      ops.push((b) => b.set(userDoc(uid, 'photos', photo.id), payload))
    }
  }

  if (typeof data.starterBannerDismissed === 'boolean') {
    ops.push((b) =>
      b.set(userDoc(uid, 'meta', 'starterBannerDismissed'), {
        key: 'starterBannerDismissed',
        value: data.starterBannerDismissed,
      }),
    )
  }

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
  },
): Promise<void> {
  const colNames = ['plants', 'events', 'potItems', 'repottings', 'photos']
  const deleteOps: Array<(batch: ReturnType<typeof writeBatch>) => void> = []

  for (const colName of colNames) {
    const snap = await getDocs(userCol(uid, colName))
    snap.forEach((docSnap) => {
      deleteOps.push((b) => b.delete(docSnap.ref))
    })
  }

  await commitBatchedWrites(deleteOps)
  await uploadFullSnapshotToCloud(uid, data)
}

export async function ensureCloudInitialized(
  uid: string,
  localData: {
    plants: Plant[]
    events: PlantEvent[]
    potItems: PotItem[]
    repottings: RepottingPlan[]
    photos: PhotoRecord[]
    starterBannerDismissed: boolean
  },
): Promise<'uploaded_local' | 'using_cloud'> {
  const existingPlants = await getDocs(userCol(uid, 'plants'))
  if (existingPlants.empty) {
    await uploadFullSnapshotToCloud(uid, localData)
    return 'uploaded_local'
  }
  return 'using_cloud'
}

export function subscribeToCloudData(
  uid: string,
  handlers: {
    onPlants: (plants: Plant[]) => void
    onEvents: (events: PlantEvent[]) => void
    onPotItems: (items: PotItem[]) => void
    onRepottings: (plans: RepottingPlan[]) => void
    onPhotos: (photos: PhotoRecord[]) => void
    onError: (err: Error) => void
  },
): Unsubscribe {
  const unsubs: Unsubscribe[] = []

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
        const list: PhotoRecord[] = []
        for (const d of snap.docs) {
          const raw = d.data() as CloudPhotoDoc
          try {
            const { blob, mimeType } = dataUrlToBlob(raw.dataUrl)
            list.push({
              id: raw.id,
              blob,
              mimeType: raw.mimeType || mimeType,
              updatedAt: raw.updatedAt,
            })
          } catch {
            // Skip malformed photo doc
          }
        }
        handlers.onPhotos(list)
      },
      handlers.onError,
    ),
  )

  return () => {
    for (const unsub of unsubs) unsub()
  }
}

// Single-record cloud mirrors
export async function cloudSavePlant(uid: string, plant: Plant): Promise<void> {
  await setDoc(userDoc(uid, 'plants', plant.id), stripUndefined(plant))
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
  batch.set(userDoc(uid, 'plants', plant.id), stripUndefined(plant))
  batch.set(userDoc(uid, 'events', event.id), stripUndefined(event))
  await batch.commit()
}

export async function cloudUndoPlantAndEvent(
  uid: string,
  plantBefore: Plant,
  addedEventId: string,
): Promise<void> {
  const batch = writeBatch(firestoreDb)
  batch.set(userDoc(uid, 'plants', plantBefore.id), stripUndefined(plantBefore))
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
  const batch = writeBatch(firestoreDb)
  batch.set(
    userDoc(uid, 'repottings', params.repotting.id),
    stripUndefined(params.repotting),
  )
  batch.set(
    userDoc(uid, 'plants', params.plant.id),
    stripUndefined(params.plant),
  )
  batch.set(
    userDoc(uid, 'events', params.repottingEvent.id),
    stripUndefined(params.repottingEvent),
  )
  for (const item of params.updatedPotItems) {
    batch.set(userDoc(uid, 'potItems', item.id), stripUndefined(item))
  }
  await batch.commit()
}
