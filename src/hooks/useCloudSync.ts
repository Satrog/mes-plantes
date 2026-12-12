import type { User } from 'firebase/auth'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  replaceAllData,
  replaceStoreItems,
  setMetaFlag,
  setSyncedUid,
} from '../db/storage'
import type {
  CloudConflictStrategy,
  CloudConflictSummary,
  CloudInitStatus,
  CloudSnapshot,
  SyncState,
} from '../firebase/cloudSync'
import { loadCloudSync } from '../firebase/lazyCloudSync'
import type {
  PhotoRecord,
  Plant,
  PlantEvent,
  PotItem,
  RepottingPlan,
} from '../types/models'
import {
  readCuttings,
  subscribeCuttings,
  writeCuttings,
  type CuttingRecord,
} from '../utils/cuttingsStorage'
import {
  readNicknames,
  subscribeNicknames,
  writeNicknames,
  type PlantNicknamesMap,
} from '../utils/nicknamesStorage'
import {
  readRoomSpots,
  subscribeRoomSpots,
  writeRoomSpots,
  type RoomSpot,
} from '../utils/roomsStorage'
import {
  applyRemoteWeeklySyncPayload,
  readWeeklySyncPayload,
  subscribeWeeklyChecklist,
  type WeeklySyncPayload,
} from '../data/careRoutines'
import {
  readWishlist,
  subscribeWishlist,
  writeWishlist,
  type WishlistSpeciesKey,
} from '../utils/wishlistStorage'

export type LocalSyncData = CloudSnapshot

export interface UseCloudSyncParams {
  loading: boolean
  localData: LocalSyncData
  photos: PhotoRecord[]
  onApplyCloudPlants: (plants: Plant[]) => void
  onApplyCloudEvents: (events: PlantEvent[]) => void
  onApplyCloudPotItems: (items: PotItem[]) => void
  onApplyCloudRepottings: (plans: RepottingPlan[]) => void
  onApplyCloudPhotos: (photos: PhotoRecord[]) => void
  onApplyCloudStarterBannerDismissed: (dismissed: boolean) => void
  onApplyFullLocalState: (data: LocalSyncData) => void
  onConflictDetected?: () => void
  onNotify: (message: string) => void
}

export interface UseCloudSyncResult {
  isOffline: boolean
  cloudUser: User | null
  syncState: SyncState
  syncError: string | null
  cloudInitStatus: CloudInitStatus | null
  conflictSummary: CloudConflictSummary | null
  resolvingConflict: boolean
  photoUrls: Record<string, string>
  mirrorCloud: (fn: (uid: string) => Promise<void>) => void
  handleSyncNow: () => Promise<void>
  resolveCloudConflict: (strategy: CloudConflictStrategy) => Promise<void>
}

interface PhotoUrlCacheEntry {
  updatedAt: string
  size: number
  url: string
}

export function useCloudSync({
  loading,
  localData,
  photos,
  onApplyCloudPlants,
  onApplyCloudEvents,
  onApplyCloudPotItems,
  onApplyCloudRepottings,
  onApplyCloudPhotos,
  onApplyCloudStarterBannerDismissed,
  onApplyFullLocalState,
  onConflictDetected,
  onNotify,
}: UseCloudSyncParams): UseCloudSyncResult {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )
  const [cloudUser, setCloudUser] = useState<User | null>(null)
  const [syncState, setSyncState] = useState<SyncState>('local')
  const [syncError, setSyncError] = useState<string | null>(null)
  const [cloudInitStatus, setCloudInitStatus] =
    useState<CloudInitStatus | null>(null)
  const [conflictSummary, setConflictSummary] =
    useState<CloudConflictSummary | null>(null)
  const [resolvingConflict, setResolvingConflict] = useState(false)
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({})

  const latestLocalRef = useRef<LocalSyncData>(localData)
  const pendingCloudSnapshotRef = useRef<CloudSnapshot | null>(null)
  const activeUidRef = useRef<string | null>(null)
  const urlCacheRef = useRef<Map<string, PhotoUrlCacheEntry>>(new Map())
  const applyingRemoteAuxRef = useRef(false)
  const receivedRemoteAuxRef = useRef<{
    rooms: boolean
    cuttings: boolean
    wishlist: boolean
    nicknames: boolean
    weekly: boolean
  }>({
    rooms: false,
    cuttings: false,
    wishlist: false,
    nicknames: false,
    weekly: false,
  })

  const callbacksRef = useRef({
    onApplyCloudPlants,
    onApplyCloudEvents,
    onApplyCloudPotItems,
    onApplyCloudRepottings,
    onApplyCloudPhotos,
    onApplyCloudStarterBannerDismissed,
    onApplyFullLocalState,
    onConflictDetected,
    onNotify,
  })

  useEffect(() => {
    latestLocalRef.current = localData
  }, [localData])

  useEffect(() => {
    activeUidRef.current = cloudUser?.uid ?? null
  }, [cloudUser])

  useEffect(() => {
    callbacksRef.current = {
      onApplyCloudPlants,
      onApplyCloudEvents,
      onApplyCloudPotItems,
      onApplyCloudRepottings,
      onApplyCloudPhotos,
      onApplyCloudStarterBannerDismissed,
      onApplyFullLocalState,
      onConflictDetected,
      onNotify,
    }
  })

  // Observe online/offline and Firebase Auth (lazy-loaded after initial render)
  useEffect(() => {
    let mounted = true
    let unsubAuth: (() => void) | null = null

    void loadCloudSync()
      .then((cs) => {
        if (!mounted) return
        unsubAuth = cs.observeAuth((user) => {
          if (!mounted) return
          activeUidRef.current = user?.uid ?? null
          setCloudUser(user)
          if (!user) {
            pendingCloudSnapshotRef.current = null
            setSyncState('local')
            setSyncError(null)
            setCloudInitStatus(null)
            setConflictSummary(null)
          }
        })
      })
      .catch(() => {
        // Non-fatal if offline before first SW precache
      })

    const onOnline = () => setIsOffline(false)
    const onOffline = () => setIsOffline(true)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    return () => {
      mounted = false
      unsubAuth?.()
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  // Step 1: Non-destructive cloud initialization check
  useEffect(() => {
    if (loading || !cloudUser) return

    let cancelled = false
    const targetUid = cloudUser.uid

    const initCloud = async () => {
      setSyncState('syncing')
      setSyncError(null)
      setCloudInitStatus(null)
      setConflictSummary(null)
      pendingCloudSnapshotRef.current = null

      try {
        const cs = await loadCloudSync()
        const result = await cs.ensureCloudInitialized(
          targetUid,
          () => latestLocalRef.current,
        )
        if (cancelled || activeUidRef.current !== targetUid) return

        if (result.status === 'conflict') {
          pendingCloudSnapshotRef.current = result.cloudSnapshot
          setConflictSummary(result.summary)
          setCloudInitStatus('conflict')
          setSyncState('syncing')
          callbacksRef.current.onConflictDetected?.()
        } else {
          setCloudInitStatus(result.status)
        }
      } catch (err) {
        if (cancelled) return
        setSyncState('error')
        setSyncError(
          err instanceof Error
            ? err.message
            : 'Erreur lors de la synchronisation cloud.',
        )
      }
    }

    void initCloud()

    return () => {
      cancelled = true
    }
  }, [loading, cloudUser])

  // Step 2: Subscribe to Firestore real-time updates only when no unresolved conflict exists
  useEffect(() => {
    if (
      loading ||
      !cloudUser ||
      (cloudInitStatus !== 'created_from_local' &&
        cloudInitStatus !== 'using_cloud')
    ) {
      return
    }

    let cancelled = false
    let unsubCloud: (() => void) | null = null

    void loadCloudSync()
      .then((cs) => {
        if (cancelled) return
        unsubCloud = cs.subscribeToCloudData(cloudUser.uid, {
          onPlants: (cloudPlants) => {
            if (cancelled) return
            callbacksRef.current.onApplyCloudPlants(cloudPlants)
            setSyncState('synced')
            void replaceStoreItems('plants', cloudPlants).catch(() => {})
          },
          onEvents: (cloudEvents) => {
            if (cancelled) return
            callbacksRef.current.onApplyCloudEvents(cloudEvents)
            void replaceStoreItems('events', cloudEvents).catch(() => {})
          },
          onPotItems: (cloudItems) => {
            if (cancelled) return
            callbacksRef.current.onApplyCloudPotItems(cloudItems)
            void replaceStoreItems('potItems', cloudItems).catch(() => {})
          },
          onRepottings: (cloudPlans) => {
            if (cancelled) return
            callbacksRef.current.onApplyCloudRepottings(cloudPlans)
            void replaceStoreItems('repottings', cloudPlans).catch(() => {})
          },
          onPhotos: (cloudPhotos) => {
            if (cancelled) return
            callbacksRef.current.onApplyCloudPhotos(cloudPhotos)
            void replaceStoreItems('photos', cloudPhotos).catch(() => {})
          },
          onStarterBannerDismissed: (dismissed) => {
            if (cancelled) return
            callbacksRef.current.onApplyCloudStarterBannerDismissed(dismissed)
            void setMetaFlag('starterBannerDismissed', dismissed).catch(() => {})
          },
          onAuxiliaryState: ({
            roomsJson,
            cuttingsJson,
            wishlistJson,
            nicknamesJson,
            weeklyJson,
          }) => {
            if (cancelled) return
            applyingRemoteAuxRef.current = true
            try {
              if (roomsJson !== undefined) {
                receivedRemoteAuxRef.current.rooms = true
                const current = JSON.stringify(readRoomSpots())
                if (roomsJson !== current) {
                  const parsed = JSON.parse(roomsJson) as RoomSpot[]
                  if (Array.isArray(parsed)) writeRoomSpots(parsed)
                }
              }
              if (cuttingsJson !== undefined) {
                receivedRemoteAuxRef.current.cuttings = true
                const current = JSON.stringify(readCuttings())
                if (cuttingsJson !== current) {
                  const parsed = JSON.parse(cuttingsJson) as CuttingRecord[]
                  if (Array.isArray(parsed)) writeCuttings(parsed)
                }
              }
              if (wishlistJson !== undefined) {
                receivedRemoteAuxRef.current.wishlist = true
                const current = JSON.stringify(readWishlist())
                if (wishlistJson !== current) {
                  const parsed = JSON.parse(wishlistJson) as WishlistSpeciesKey[]
                  if (Array.isArray(parsed)) writeWishlist(parsed)
                }
              }
              if (nicknamesJson !== undefined) {
                receivedRemoteAuxRef.current.nicknames = true
                const current = JSON.stringify(readNicknames())
                if (nicknamesJson !== current) {
                  const parsed = JSON.parse(nicknamesJson) as PlantNicknamesMap
                  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    writeNicknames(parsed)
                  }
                }
              }
              if (weeklyJson !== undefined) {
                receivedRemoteAuxRef.current.weekly = true
                const current = JSON.stringify(readWeeklySyncPayload())
                if (weeklyJson !== current) {
                  const parsed = JSON.parse(weeklyJson) as WeeklySyncPayload
                  if (
                    parsed &&
                    typeof parsed === 'object' &&
                    typeof parsed.weekKey === 'string' &&
                    Array.isArray(parsed.ids)
                  ) {
                    applyRemoteWeeklySyncPayload(parsed)
                  }
                }
              }
            } catch {
              // Ignore malformed remote JSON
            } finally {
              applyingRemoteAuxRef.current = false
            }
          },
          onError: (err) => {
            if (cancelled) return
            setSyncState('error')
            setSyncError(err.message)
          },
        })
      })
      .catch((err) => {
        if (cancelled) return
        setSyncState('error')
        setSyncError(
          err instanceof Error
            ? err.message
            : 'Erreur lors de la connexion Firestore.',
        )
      })

    return () => {
      cancelled = true
      unsubCloud?.()
    }
  }, [loading, cloudUser, cloudInitStatus])

  // Mirror local rooms, cuttings, wishlist, nicknames & weekly checklist edits to Firestore when signed in
  useEffect(() => {
    if (
      loading ||
      !cloudUser ||
      (cloudInitStatus !== 'created_from_local' &&
        cloudInitStatus !== 'using_cloud')
    ) {
      return
    }
    const uid = cloudUser.uid
    receivedRemoteAuxRef.current = {
      rooms: false,
      cuttings: false,
      wishlist: false,
      nicknames: false,
      weekly: false,
    }

    const pushAux = (
      prefix: 'rooms' | 'cuttings' | 'wishlist' | 'nicknames' | 'weekly',
      json: string,
    ) => {
      if (applyingRemoteAuxRef.current) return
      void loadCloudSync()
        .then((cs) => cs.cloudSaveChunkedMetaJson(uid, prefix, json))
        .catch(() => {})
    }

    const unsubRooms = subscribeRoomSpots(() => {
      pushAux('rooms', JSON.stringify(readRoomSpots()))
    })
    const unsubCuttings = subscribeCuttings(() => {
      pushAux('cuttings', JSON.stringify(readCuttings()))
    })
    const unsubWishlist = subscribeWishlist(() => {
      pushAux('wishlist', JSON.stringify(readWishlist()))
    })
    const unsubNicknames = subscribeNicknames(() => {
      pushAux('nicknames', JSON.stringify(readNicknames()))
    })
    const unsubWeekly = subscribeWeeklyChecklist(() => {
      pushAux('weekly', JSON.stringify(readWeeklySyncPayload()))
    })

    // Upload existing local auxiliary data once if cloud had none yet
    const seedTimer = window.setTimeout(() => {
      if (!receivedRemoteAuxRef.current.rooms) {
        const localRooms = readRoomSpots()
        if (localRooms.length > 0) {
          pushAux('rooms', JSON.stringify(localRooms))
        }
      }
      if (!receivedRemoteAuxRef.current.cuttings) {
        const localCuttings = readCuttings()
        if (localCuttings.length > 0) {
          pushAux('cuttings', JSON.stringify(localCuttings))
        }
      }
      if (!receivedRemoteAuxRef.current.wishlist) {
        const localWishlist = readWishlist()
        if (localWishlist.length > 0) {
          pushAux('wishlist', JSON.stringify(localWishlist))
        }
      }
      if (!receivedRemoteAuxRef.current.nicknames) {
        const localNicknames = readNicknames()
        if (Object.keys(localNicknames).length > 0) {
          pushAux('nicknames', JSON.stringify(localNicknames))
        }
      }
      if (!receivedRemoteAuxRef.current.weekly) {
        const localWeekly = readWeeklySyncPayload()
        if (localWeekly.ids.length > 0) {
          pushAux('weekly', JSON.stringify(localWeekly))
        }
      }
    }, 900)

    return () => {
      window.clearTimeout(seedTimer)
      unsubRooms()
      unsubCuttings()
      unsubWishlist()
      unsubNicknames()
      unsubWeekly()
    }
  }, [loading, cloudUser, cloudInitStatus])

  // Incremental photo ObjectURL caching
  useEffect(() => {
    let cancelled = false
    const cache = urlCacheRef.current
    const activeIds = new Set(photos.map((photo) => photo.id))

    for (const [id, entry] of cache.entries()) {
      if (!activeIds.has(id)) {
        URL.revokeObjectURL(entry.url)
        cache.delete(id)
      }
    }

    const nextUrls: Record<string, string> = {}
    for (const photo of photos) {
      const existing = cache.get(photo.id)
      if (
        existing &&
        existing.updatedAt === photo.updatedAt &&
        existing.size === photo.blob.size
      ) {
        nextUrls[photo.id] = existing.url
      } else {
        if (existing) {
          URL.revokeObjectURL(existing.url)
        }
        const url = URL.createObjectURL(photo.blob)
        cache.set(photo.id, {
          updatedAt: photo.updatedAt,
          size: photo.blob.size,
          url,
        })
        nextUrls[photo.id] = url
      }
    }

    queueMicrotask(() => {
      if (!cancelled) {
        setPhotoUrls((prev) => {
          const prevKeys = Object.keys(prev)
          const nextKeys = Object.keys(nextUrls)
          if (
            prevKeys.length === nextKeys.length &&
            nextKeys.every((key) => prev[key] === nextUrls[key])
          ) {
            return prev
          }
          return nextUrls
        })
      }
    })

    return () => {
      cancelled = true
    }
  }, [photos])

  useEffect(() => {
    const cache = urlCacheRef.current
    return () => {
      for (const entry of cache.values()) {
        URL.revokeObjectURL(entry.url)
      }
      cache.clear()
    }
  }, [])

  const mirrorCloud = useCallback(
    (fn: (uid: string) => Promise<void>) => {
      if (
        !cloudUser ||
        (cloudInitStatus !== 'created_from_local' &&
          cloudInitStatus !== 'using_cloud')
      ) {
        return
      }
      const targetUid = cloudUser.uid
      void fn(targetUid).catch((err) => {
        if (activeUidRef.current !== targetUid) return
        const message =
          err instanceof Error ? err.message : 'Erreur de synchronisation.'
        setSyncState('error')
        setSyncError(message)
        callbacksRef.current.onNotify(message)
      })
    },
    [cloudUser, cloudInitStatus],
  )

  const handleSyncNow = useCallback(async () => {
    const targetUid = cloudUser?.uid ?? null
    if (!targetUid) return
    if (cloudInitStatus === 'conflict') {
      callbacksRef.current.onNotify(
        'Choisissez d’abord comment résoudre le conflit cloud.',
      )
      return
    }
    setSyncState('syncing')
    setSyncError(null)
    try {
      const cs = await loadCloudSync()
      await cs.replaceCloudData(targetUid, latestLocalRef.current)
      if (activeUidRef.current !== targetUid) return
      await setSyncedUid(targetUid)
      if (activeUidRef.current !== targetUid) return
      setSyncState('synced')
      callbacksRef.current.onNotify('Données envoyées dans le cloud Firebase.')
    } catch (err) {
      if (activeUidRef.current !== targetUid) return
      setSyncState('error')
      setSyncError(
        err instanceof Error ? err.message : 'Échec de l’envoi vers le cloud.',
      )
    }
  }, [cloudUser, cloudInitStatus])

  const resolveCloudConflict = useCallback(
    async (strategy: CloudConflictStrategy) => {
      const targetUid = cloudUser?.uid ?? null
      if (!targetUid || resolvingConflict) return
      setResolvingConflict(true)
      setSyncError(null)
      setSyncState('syncing')

      try {
        const cs = await loadCloudSync()
        const cloudSnapshot =
          pendingCloudSnapshotRef.current ??
          (await cs.fetchCloudSnapshot(targetUid))
        if (activeUidRef.current !== targetUid) return

        const localSnapshot = latestLocalRef.current

        let resolvedData: LocalSyncData
        if (strategy === 'merge') {
          resolvedData = cs.mergeSnapshots(localSnapshot, cloudSnapshot)
          await replaceAllData(resolvedData)
          if (activeUidRef.current !== targetUid) return
          await setMetaFlag(
            'starterBannerDismissed',
            resolvedData.starterBannerDismissed,
          )
          if (activeUidRef.current !== targetUid) return
          await cs.replaceCloudData(targetUid, resolvedData)
        } else if (strategy === 'use_cloud') {
          resolvedData = cloudSnapshot
          await replaceAllData(cloudSnapshot)
          if (activeUidRef.current !== targetUid) return
          await setMetaFlag(
            'starterBannerDismissed',
            cloudSnapshot.starterBannerDismissed,
          )
        } else {
          resolvedData = localSnapshot
          await cs.replaceCloudData(targetUid, localSnapshot)
        }

        if (activeUidRef.current !== targetUid) return
        await setSyncedUid(targetUid)
        if (activeUidRef.current !== targetUid) return

        callbacksRef.current.onApplyFullLocalState(resolvedData)
        pendingCloudSnapshotRef.current = null
        setConflictSummary(null)
        setCloudInitStatus('using_cloud')
        setSyncState('synced')

        const label =
          strategy === 'merge'
            ? 'Données locales et cloud fusionnées.'
            : strategy === 'use_cloud'
              ? 'Données du cloud appliquées sur cet appareil.'
              : 'Données de cet appareil envoyées vers le cloud.'
        callbacksRef.current.onNotify(label)
      } catch (err) {
        if (activeUidRef.current !== targetUid) return
        const message =
          err instanceof Error
            ? err.message
            : 'Impossible de résoudre le conflit de synchronisation.'
        setSyncState('error')
        setSyncError(message)
        callbacksRef.current.onNotify(message)
      } finally {
        setResolvingConflict(false)
      }
    },
    [cloudUser, resolvingConflict],
  )

  return {
    isOffline,
    cloudUser,
    syncState,
    syncError,
    cloudInitStatus,
    conflictSummary,
    resolvingConflict,
    photoUrls,
    mirrorCloud,
    handleSyncNow,
    resolveCloudConflict,
  }
}
