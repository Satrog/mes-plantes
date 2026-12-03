import type { User } from 'firebase/auth'
import {
  CalendarCheck2,
  Cloud,
  Leaf,
  Package,
  SlidersHorizontal,
  WifiOff,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  EventEditModal,
  FirstCheckDateModal,
  PostponeCheckModal,
} from './components/ActionModals'
import { PlantDetailModal } from './components/PlantDetailModal'
import { PlantFormModal, type PlantFormValues } from './components/PlantFormModal'
import { PlantsView } from './components/PlantsView'
import { PotsView } from './components/PotsView'
import { SettingsModal } from './components/SettingsModal'
import { TodayView } from './components/TodayView'
import {
  completeRepottingTransaction,
  deleteEventById,
  deletePhotoById,
  deletePotItemById,
  deleteRepottingById,
  initializeAndLoadAll,
  recomputePlantDatesFromEvents,
  replaceAllData,
  replaceStoreItems,
  saveEvent,
  savePhoto,
  savePlant,
  savePlantAndEvent,
  savePotItem,
  saveRepotting,
  setMetaFlag,
  undoPlantAndEvent,
} from './db/storage'
import {
  cloudCompleteRepotting,
  cloudDeleteEvent,
  cloudDeletePhoto,
  cloudDeletePotItem,
  cloudDeleteRepotting,
  cloudSaveEvent,
  cloudSavePhoto,
  cloudSavePlant,
  cloudSavePlantAndEvent,
  cloudSavePotItem,
  cloudSaveRepotting,
  cloudUndoPlantAndEvent,
  ensureCloudInitialized,
  observeAuth,
  replaceCloudData,
  subscribeToCloudData,
  uploadFullSnapshotToCloud,
  type SyncState,
} from './firebase/cloudSync'
import type {
  ActiveTab,
  PhotoRecord,
  Plant,
  PlantEvent,
  PotCategory,
  PotItem,
  RepottingPlan,
  RepottingStatus,
  UndoSnapshot,
} from './types/models'
import {
  createBackupPayload,
  downloadBackupFile,
  type ValidatedBackup,
} from './utils/backup'
import { createId } from './utils/clipboard'
import {
  addDays,
  formatCommitHourMinute,
  formatCommitShortDateTime,
  formatHeaderDateParis,
  formatShortDate,
  getTodayParis,
} from './utils/dates'

interface ToastState {
  id: number
  message: string
  undo?: UndoSnapshot
}

export function App() {
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<ActiveTab>('today')
  const [isOffline, setIsOffline] = useState(!navigator.onLine)

  const [plants, setPlants] = useState<Plant[]>([])
  const [events, setEvents] = useState<PlantEvent[]>([])
  const [potItems, setPotItems] = useState<PotItem[]>([])
  const [repottings, setRepottings] = useState<RepottingPlan[]>([])
  const [photos, setPhotos] = useState<PhotoRecord[]>([])
  const [starterBannerDismissed, setStarterBannerDismissed] = useState(false)

  // Firebase Cloud Sync state
  const [cloudUser, setCloudUser] = useState<User | null>(null)
  const [syncState, setSyncState] = useState<SyncState>('local')
  const [syncError, setSyncError] = useState<string | null>(null)

  const latestLocalRef = useRef({
    plants,
    events,
    potItems,
    repottings,
    photos,
    starterBannerDismissed,
  })
  useEffect(() => {
    latestLocalRef.current = {
      plants,
      events,
      potItems,
      repottings,
      photos,
      starterBannerDismissed,
    }
  }, [plants, events, potItems, repottings, photos, starterBannerDismissed])

  // Modals & sheets
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(null)
  const [editingPlant, setEditingPlant] = useState<Plant | null>(null)
  const [showPlantForm, setShowPlantForm] = useState(false)
  const [firstCheckModal, setFirstCheckModal] = useState<{
    plant: Plant
    actionType: 'watered' | 'reservoir_filled'
  } | null>(null)
  const [postponePlant, setPostponePlant] = useState<Plant | null>(null)
  const [editingEvent, setEditingEvent] = useState<PlantEvent | null>(null)
  const [showSettings, setShowSettings] = useState(false)

  // Toast with optional Undo
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = (message: string, undo?: UndoSnapshot) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current)
    }
    const id = Date.now()
    setToast({ id, message, undo })
    toastTimerRef.current = window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, undo ? 8000 : 3500)
  }

  // Load IndexedDB on startup + observe online/offline and Firebase Auth
  useEffect(() => {
    let mounted = true
    initializeAndLoadAll()
      .then((data) => {
        if (!mounted) return
        setPlants(data.plants)
        setEvents(data.events)
        setPotItems(data.potItems)
        setRepottings(data.repottings)
        setPhotos(data.photos)
        setStarterBannerDismissed(data.starterBannerDismissed)
        setLoading(false)
      })
      .catch((err) => {
        if (!mounted) return
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Impossible de charger les données locales.',
        )
        setLoading(false)
      })

    const unsubAuth = observeAuth((user) => {
      if (!mounted) return
      setCloudUser(user)
      if (!user) {
        setSyncState('local')
        setSyncError(null)
      }
    })

    const onOnline = () => setIsOffline(false)
    const onOffline = () => setIsOffline(true)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    return () => {
      mounted = false
      unsubAuth()
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  // Subscribe to Firestore real-time updates once local DB is loaded and user is signed in
  useEffect(() => {
    if (loading || !cloudUser) return

    let cancelled = false
    let unsubCloud: (() => void) | null = null

    const startSync = async () => {
      setSyncState('syncing')
      setSyncError(null)
      try {
        await ensureCloudInitialized(cloudUser.uid, latestLocalRef.current)
        if (cancelled) return

        unsubCloud = subscribeToCloudData(cloudUser.uid, {
          onPlants: (cloudPlants) => {
            if (cancelled) return
            setPlants(cloudPlants)
            setSyncState('synced')
            void replaceStoreItems('plants', cloudPlants)
          },
          onEvents: (cloudEvents) => {
            if (cancelled) return
            setEvents(cloudEvents)
            void replaceStoreItems('events', cloudEvents)
          },
          onPotItems: (cloudItems) => {
            if (cancelled) return
            setPotItems(cloudItems)
            void replaceStoreItems('potItems', cloudItems)
          },
          onRepottings: (cloudPlans) => {
            if (cancelled) return
            setRepottings(cloudPlans)
            void replaceStoreItems('repottings', cloudPlans)
          },
          onPhotos: (cloudPhotos) => {
            if (cancelled) return
            setPhotos(cloudPhotos)
            void replaceStoreItems('photos', cloudPhotos)
          },
          onError: (err) => {
            if (cancelled) return
            setSyncState('error')
            setSyncError(err.message)
          },
        })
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

    void startSync()

    return () => {
      cancelled = true
      if (unsubCloud) unsubCloud()
    }
  }, [loading, cloudUser])

  const mirrorCloud = (fn: (uid: string) => Promise<void>) => {
    if (!cloudUser) return
    void fn(cloudUser.uid).catch((err) => {
      setSyncState('error')
      setSyncError(
        err instanceof Error ? err.message : 'Erreur de synchronisation.',
      )
    })
  }

  // Build and clean up Object URLs for IndexedDB photo Blobs
  const photoUrls = useMemo(() => {
    const map: Record<string, string> = {}
    for (const photo of photos) {
      map[photo.id] = URL.createObjectURL(photo.blob)
    }
    return map
  }, [photos])

  useEffect(() => {
    return () => {
      for (const url of Object.values(photoUrls)) {
        URL.revokeObjectURL(url)
      }
    }
  }, [photoUrls])

  const today = getTodayParis()
  const dueCount = useMemo(
    () =>
      plants.filter(
        (p) => !p.archived && (!p.nextCheckDate || p.nextCheckDate <= today),
      ).length,
    [plants, today],
  )

  const selectedPlant = useMemo(
    () => plants.find((p) => p.id === selectedPlantId) ?? null,
    [plants, selectedPlantId],
  )

  const handleDismissStarterBanner = () => {
    setStarterBannerDismissed(true)
    void setMetaFlag('starterBannerDismissed', true)
  }

  // Record watering or reservoir fill
  const commitCheckAction = async (params: {
    plant: Plant
    actionType: 'watered' | 'reservoir_filled'
    date: string
    nextCheckDate: string
    saveIntervalDays: number | null
  }) => {
    const { plant, actionType, date, nextCheckDate, saveIntervalDays } = params
    const nowIso = new Date().toISOString()

    const updatedPlant: Plant = {
      ...plant,
      lastWateredDate:
        actionType === 'watered' ? date : plant.lastWateredDate,
      lastReservoirFillDate:
        actionType === 'reservoir_filled' ? date : plant.lastReservoirFillDate,
      lastCheckedDate: date,
      nextCheckDate,
      checkIntervalDays:
        saveIntervalDays !== null ? saveIntervalDays : plant.checkIntervalDays,
      updatedAt: nowIso,
    }

    const newEvent: PlantEvent = {
      id: createId('ev'),
      plantId: plant.id,
      type: actionType,
      date,
      createdAt: nowIso,
      nextCheckDateAfter: nextCheckDate,
    }

    await savePlantAndEvent(updatedPlant, newEvent)
    setPlants((prev) =>
      prev.map((p) => (p.id === plant.id ? updatedPlant : p)),
    )
    setEvents((prev) => [newEvent, ...prev])
    mirrorCloud((uid) => cloudSavePlantAndEvent(uid, updatedPlant, newEvent))

    const label =
      actionType === 'reservoir_filled'
        ? `Réserve remplie pour ${plant.name} · vérif. le ${formatShortDate(nextCheckDate)}`
        : `Arrosage enregistré pour ${plant.name} · vérif. le ${formatShortDate(nextCheckDate)}`

    showToast(label, {
      label,
      plantBefore: plant,
      addedEventId: newEvent.id,
    })
  }

  const handleWatered = (plant: Plant) => {
    if (plant.checkIntervalDays != null) {
      const nextDate = addDays(today, plant.checkIntervalDays)
      void commitCheckAction({
        plant,
        actionType: 'watered',
        date: today,
        nextCheckDate: nextDate,
        saveIntervalDays: null,
      })
    } else {
      setFirstCheckModal({ plant, actionType: 'watered' })
    }
  }

  const handleReservoirFilled = (plant: Plant) => {
    if (plant.checkIntervalDays != null) {
      const nextDate = addDays(today, plant.checkIntervalDays)
      void commitCheckAction({
        plant,
        actionType: 'reservoir_filled',
        date: today,
        nextCheckDate: nextDate,
        saveIntervalDays: null,
      })
    } else {
      setFirstCheckModal({ plant, actionType: 'reservoir_filled' })
    }
  }

  const handleConfirmPostpone = async (
    plant: Plant,
    params: { days: number; nextCheckDate: string },
  ) => {
    const nowIso = new Date().toISOString()
    const updatedPlant: Plant = {
      ...plant,
      lastCheckedDate: today,
      nextCheckDate: params.nextCheckDate,
      updatedAt: nowIso,
    }

    const newEvent: PlantEvent = {
      id: createId('ev'),
      plantId: plant.id,
      type: 'soil_humid',
      date: today,
      createdAt: nowIso,
      postponedDays: params.days,
      nextCheckDateAfter: params.nextCheckDate,
    }

    await savePlantAndEvent(updatedPlant, newEvent)
    setPlants((prev) =>
      prev.map((p) => (p.id === plant.id ? updatedPlant : p)),
    )
    setEvents((prev) => [newEvent, ...prev])
    setPostponePlant(null)
    mirrorCloud((uid) => cloudSavePlantAndEvent(uid, updatedPlant, newEvent))

    const label = `Vérification reportée au ${formatShortDate(params.nextCheckDate)} pour ${plant.name}`
    showToast(label, {
      label,
      plantBefore: plant,
      addedEventId: newEvent.id,
    })
  }

  const handleUndo = async () => {
    if (!toast?.undo) return
    const { plantBefore, addedEventId } = toast.undo
    await undoPlantAndEvent(plantBefore, addedEventId)
    setPlants((prev) =>
      prev.map((p) => (p.id === plantBefore.id ? plantBefore : p)),
    )
    setEvents((prev) => prev.filter((e) => e.id !== addedEventId))
    mirrorCloud((uid) =>
      cloudUndoPlantAndEvent(uid, plantBefore, addedEventId),
    )
    showToast('Action annulée.')
  }

  // Save plant form (add or edit)
  const handleSavePlantForm = async (values: PlantFormValues) => {
    const nowIso = new Date().toISOString()
    let nextPhotoId = editingPlant?.photoId ?? null

    if (values.photoChange.kind === 'remove' && nextPhotoId) {
      await deletePhotoById(nextPhotoId)
      const removedId = nextPhotoId
      setPhotos((prev) => prev.filter((p) => p.id !== removedId))
      mirrorCloud((uid) => cloudDeletePhoto(uid, removedId))
      nextPhotoId = null
    } else if (values.photoChange.kind === 'replace') {
      const oldPhotoId = nextPhotoId
      const newPhoto: PhotoRecord = {
        id: createId('photo'),
        blob: values.photoChange.blob,
        mimeType: values.photoChange.mimeType,
        updatedAt: nowIso,
      }
      await savePhoto(newPhoto)
      if (oldPhotoId) {
        await deletePhotoById(oldPhotoId)
      }
      setPhotos((prev) => [
        ...prev.filter((p) => p.id !== oldPhotoId),
        newPhoto,
      ])
      mirrorCloud(async (uid) => {
        await cloudSavePhoto(uid, newPhoto)
        if (oldPhotoId) await cloudDeletePhoto(uid, oldPhotoId)
      })
      nextPhotoId = newPhoto.id
    }

    if (editingPlant) {
      const updated: Plant = {
        ...editingPlant,
        name: values.name,
        botanicalName: values.botanicalName,
        location: values.location,
        lightNeeds: values.lightNeeds,
        wateringCriteria: values.wateringCriteria,
        wateringMode: values.wateringMode,
        checkIntervalDays: values.checkIntervalDays,
        potDiameterCm: values.potDiameterCm,
        notes: values.notes,
        photoId: nextPhotoId,
        updatedAt: nowIso,
      }
      await savePlant(updated)
      setPlants((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      mirrorCloud((uid) => cloudSavePlant(uid, updated))
      showToast(`Fiche « ${updated.name} » mise à jour.`)
    } else {
      const created: Plant = {
        id: createId('plant'),
        name: values.name,
        botanicalName: values.botanicalName,
        photoId: nextPhotoId,
        location: values.location,
        lightNeeds: values.lightNeeds,
        wateringCriteria: values.wateringCriteria,
        wateringMode: values.wateringMode,
        checkIntervalDays: values.checkIntervalDays,
        potDiameterCm: values.potDiameterCm,
        notes: values.notes,
        nextCheckDate: null,
        lastWateredDate: null,
        lastReservoirFillDate: null,
        lastCheckedDate: null,
        archived: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      }
      await savePlant(created)
      setPlants((prev) => [...prev, created])
      mirrorCloud((uid) => cloudSavePlant(uid, created))
      showToast(`Plante « ${created.name} » ajoutée.`)
    }
  }

  const handleToggleArchive = async (plant: Plant) => {
    const updated: Plant = {
      ...plant,
      archived: !plant.archived,
      updatedAt: new Date().toISOString(),
    }
    await savePlant(updated)
    setPlants((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    mirrorCloud((uid) => cloudSavePlant(uid, updated))
    setSelectedPlantId(null)
    showToast(
      updated.archived
        ? `« ${updated.name} » archivée.`
        : `« ${updated.name} » restaurée.`,
    )
  }

  // Event history edit / delete / manual add
  const handleSaveEditedEvent = async (updatedEvent: PlantEvent) => {
    const nextEvents = events.map((e) =>
      e.id === updatedEvent.id ? updatedEvent : e,
    )
    await saveEvent(updatedEvent)
    setEvents(nextEvents)

    const plant = plants.find((p) => p.id === updatedEvent.plantId)
    if (plant) {
      const recomputed = recomputePlantDatesFromEvents(
        plant,
        nextEvents.filter((e) => e.plantId === plant.id),
      )
      await savePlant(recomputed)
      setPlants((prev) =>
        prev.map((p) => (p.id === recomputed.id ? recomputed : p)),
      )
      mirrorCloud((uid) => cloudSavePlantAndEvent(uid, recomputed, updatedEvent))
    } else {
      mirrorCloud((uid) => cloudSaveEvent(uid, updatedEvent))
    }
    setEditingEvent(null)
    showToast('Événement corrigé.')
  }

  const handleDeleteEvent = async (eventId: string) => {
    const target = events.find((e) => e.id === eventId)
    if (!target) return
    const nextEvents = events.filter((e) => e.id !== eventId)
    await deleteEventById(eventId)
    setEvents(nextEvents)

    const plant = plants.find((p) => p.id === target.plantId)
    if (plant) {
      const recomputed = recomputePlantDatesFromEvents(
        plant,
        nextEvents.filter((e) => e.plantId === plant.id),
      )
      await savePlant(recomputed)
      setPlants((prev) =>
        prev.map((p) => (p.id === recomputed.id ? recomputed : p)),
      )
      mirrorCloud((uid) => cloudUndoPlantAndEvent(uid, recomputed, eventId))
    } else {
      mirrorCloud((uid) => cloudDeleteEvent(uid, eventId))
    }
    setEditingEvent(null)
    showToast('Événement supprimé.')
  }

  const handleAddManualEvent = async (
    plant: Plant,
    payload: { type: PlantEvent['type']; date: string; note: string },
  ) => {
    const newEvent: PlantEvent = {
      id: createId('ev'),
      plantId: plant.id,
      type: payload.type,
      date: payload.date,
      note: payload.note || undefined,
      createdAt: new Date().toISOString(),
    }
    const nextEvents = [newEvent, ...events]
    const recomputed = recomputePlantDatesFromEvents(
      plant,
      nextEvents.filter((e) => e.plantId === plant.id),
    )
    await savePlantAndEvent(recomputed, newEvent)
    setEvents(nextEvents)
    setPlants((prev) =>
      prev.map((p) => (p.id === recomputed.id ? recomputed : p)),
    )
    mirrorCloud((uid) => cloudSavePlantAndEvent(uid, recomputed, newEvent))
    showToast('Événement ajouté à l’historique.')
  }

  // Pots inventory handlers
  const handleSavePotItem = async (
    existingId: string | null,
    values: {
      category: PotCategory
      diameterCm: number | null
      quantity: number
      status: PotItem['status']
      plantId: string | null
      notes: string
    },
  ) => {
    const nowIso = new Date().toISOString()
    if (existingId) {
      const existing = potItems.find((i) => i.id === existingId)
      if (!existing) return
      const updated: PotItem = {
        ...existing,
        ...values,
        updatedAt: nowIso,
      }
      await savePotItem(updated)
      setPotItems((prev) =>
        prev.map((i) => (i.id === updated.id ? updated : i)),
      )
      mirrorCloud((uid) => cloudSavePotItem(uid, updated))
      showToast('Article mis à jour.')
    } else {
      const created: PotItem = {
        id: createId('pot'),
        ...values,
        createdAt: nowIso,
        updatedAt: nowIso,
      }
      await savePotItem(created)
      setPotItems((prev) => [created, ...prev])
      mirrorCloud((uid) => cloudSavePotItem(uid, created))
      showToast('Article ajouté à l’inventaire.')
    }
  }

  const handleDeletePotItem = async (id: string) => {
    await deletePotItemById(id)
    setPotItems((prev) => prev.filter((i) => i.id !== id))
    mirrorCloud((uid) => cloudDeletePotItem(uid, id))
    showToast('Article supprimé.')
  }

  const handleMarkPotAvailable = async (item: PotItem) => {
    const updated: PotItem = {
      ...item,
      status: 'available',
      updatedAt: new Date().toISOString(),
    }
    await savePotItem(updated)
    setPotItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
    mirrorCloud((uid) => cloudSavePotItem(uid, updated))
    showToast('Article passé en disponible.')
  }

  // Repotting handlers
  const handleSaveRepotting = async (
    existingId: string | null,
    values: {
      plantId: string
      currentPotInfo: string
      targetDiameterCm: number | null
      neededItemsNote: string
      linkedItemIds: string[]
      plannedDate: string | null
      status: RepottingStatus
      notes: string
    },
  ) => {
    const nowIso = new Date().toISOString()
    if (existingId) {
      const existing = repottings.find((r) => r.id === existingId)
      if (!existing) return
      const updated: RepottingPlan = {
        ...existing,
        ...values,
        updatedAt: nowIso,
      }
      await saveRepotting(updated)
      setRepottings((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)),
      )
      mirrorCloud((uid) => cloudSaveRepotting(uid, updated))
      showToast('Rempotage mis à jour.')
    } else {
      const created: RepottingPlan = {
        id: createId('repot'),
        ...values,
        completedDate: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      }
      await saveRepotting(created)
      setRepottings((prev) => [created, ...prev])
      mirrorCloud((uid) => cloudSaveRepotting(uid, created))
      showToast('Rempotage préparé.')
    }
  }

  const handleDeleteRepotting = async (id: string) => {
    await deleteRepottingById(id)
    setRepottings((prev) => prev.filter((r) => r.id !== id))
    mirrorCloud((uid) => cloudDeleteRepotting(uid, id))
    showToast('Rempotage supprimé.')
  }

  const handleChangeRepottingStatus = async (
    plan: RepottingPlan,
    status: 'to_prepare' | 'ready',
  ) => {
    const updated: RepottingPlan = {
      ...plan,
      status,
      updatedAt: new Date().toISOString(),
    }
    await saveRepotting(updated)
    setRepottings((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
    mirrorCloud((uid) => cloudSaveRepotting(uid, updated))
  }

  const handleCompleteRepotting = async (
    plan: RepottingPlan,
    params: { completedDate: string; targetDiameterCm: number | null },
  ) => {
    const plant = plants.find((p) => p.id === plan.plantId)
    if (!plant) return
    const nowIso = new Date().toISOString()

    const updatedPlan: RepottingPlan = {
      ...plan,
      status: 'done',
      completedDate: params.completedDate,
      targetDiameterCm: params.targetDiameterCm ?? plan.targetDiameterCm,
      updatedAt: nowIso,
    }

    const updatedPlant: Plant = {
      ...plant,
      potDiameterCm:
        params.targetDiameterCm != null
          ? params.targetDiameterCm
          : plant.potDiameterCm,
      updatedAt: nowIso,
    }

    const repottingEvent: PlantEvent = {
      id: createId('ev'),
      plantId: plant.id,
      type: 'repotted',
      date: params.completedDate,
      createdAt: nowIso,
      repottingPlanId: plan.id,
      newPotDiameterCm: params.targetDiameterCm,
      note: plan.notes || undefined,
    }

    const itemsToPut: PotItem[] = []
    let nextPotItems = [...potItems]

    for (const item of potItems) {
      const shouldConsume =
        item.status === 'available' &&
        (plan.linkedItemIds.includes(item.id) || item.plantId === plan.plantId)

      if (!shouldConsume) continue

      if (item.quantity <= 1) {
        const consumed: PotItem = {
          ...item,
          status: 'used',
          usedByRepottingId: plan.id,
          updatedAt: nowIso,
        }
        itemsToPut.push(consumed)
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
          id: createId('pot'),
          quantity: 1,
          status: 'used',
          usedByRepottingId: plan.id,
          createdAt: nowIso,
          updatedAt: nowIso,
        }
        itemsToPut.push(remaining, usedCopy)
        nextPotItems = nextPotItems.map((i) =>
          i.id === remaining.id ? remaining : i,
        )
        nextPotItems.unshift(usedCopy)
      }
    }

    const txPayload = {
      repotting: updatedPlan,
      plant: updatedPlant,
      repottingEvent,
      updatedPotItems: itemsToPut,
    }

    await completeRepottingTransaction(txPayload)

    setRepottings((prev) =>
      prev.map((r) => (r.id === updatedPlan.id ? updatedPlan : r)),
    )
    setPlants((prev) =>
      prev.map((p) => (p.id === updatedPlant.id ? updatedPlant : p)),
    )
    setEvents((prev) => [repottingEvent, ...prev])
    setPotItems(nextPotItems)
    mirrorCloud((uid) => cloudCompleteRepotting(uid, txPayload))

    showToast(
      `Rempotage de ${plant.name} enregistré${params.targetDiameterCm ? ` (pot Ø ${params.targetDiameterCm} cm)` : ''}.`,
    )
  }

  // Manual full upload & Export / Import
  const handleSyncNow = async () => {
    if (!cloudUser) return
    setSyncState('syncing')
    setSyncError(null)
    try {
      await uploadFullSnapshotToCloud(cloudUser.uid, latestLocalRef.current)
      setSyncState('synced')
      showToast('Données envoyées dans le cloud Firebase.')
    } catch (err) {
      setSyncState('error')
      setSyncError(
        err instanceof Error ? err.message : 'Échec de l’envoi vers le cloud.',
      )
    }
  }

  const handleExportBackup = async () => {
    const payload = await createBackupPayload({
      plants,
      events,
      potItems,
      repottings,
      photos,
    })
    const filename = downloadBackupFile(payload)
    showToast(`Sauvegarde exportée (${filename}).`)
  }

  const handleConfirmImport = async (backup: ValidatedBackup) => {
    const data = {
      plants: backup.plants,
      events: backup.events,
      potItems: backup.potItems,
      repottings: backup.repottings,
      photos: backup.photos,
    }
    await replaceAllData(data)
    setPlants(backup.plants)
    setEvents(backup.events)
    setPotItems(backup.potItems)
    setRepottings(backup.repottings)
    setPhotos(backup.photos)
    setSelectedPlantId(null)
    if (cloudUser) {
      await replaceCloudData(cloudUser.uid, data)
    }
    showToast('Sauvegarde restaurée avec succès.')
  }

  const headerTitle =
    activeTab === 'today'
      ? 'Mes plantes'
      : activeTab === 'plants'
        ? 'Mes plantes'
        : 'Pots et rempotages'

  const commitTimeShort = formatCommitHourMinute(__APP_COMMIT_DATE__)
  const commitDateTimeLabel = formatCommitShortDateTime(__APP_COMMIT_DATE__)

  const headerSubtitle =
    activeTab === 'today'
      ? `${formatHeaderDateParis()}${commitTimeShort ? ` · MàJ ${commitTimeShort}` : ''}`
      : activeTab === 'plants'
        ? `${plants.filter((p) => !p.archived).length} plantes actives${commitTimeShort ? ` · MàJ ${commitTimeShort}` : ''}`
        : `Inventaire, achats et rempotages${commitTimeShort ? ` · MàJ ${commitTimeShort}` : ''}`

  const showStarterBanner =
    !starterBannerDismissed &&
    plants.some((p) => p.isStarterGuide) &&
    events.length === 0

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-row">
            <div className="app-header-titles">
              <h1 className="app-brand">{headerTitle}</h1>
              <p className="app-subtitle">{headerSubtitle}</p>
            </div>

            <nav className="desktop-nav" aria-label="Navigation principale (ordinateur)">
              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'today' ? 'active' : ''}`}
                aria-current={activeTab === 'today' ? 'page' : undefined}
                onClick={() => setActiveTab('today')}
              >
                <CalendarCheck2 size={17} />
                <span>Aujourd’hui</span>
                {dueCount > 0 ? (
                  <span className="desktop-nav-badge">{dueCount}</span>
                ) : null}
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'plants' ? 'active' : ''}`}
                aria-current={activeTab === 'plants' ? 'page' : undefined}
                onClick={() => setActiveTab('plants')}
              >
                <Leaf size={17} />
                <span>Plantes</span>
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'pots' ? 'active' : ''}`}
                aria-current={activeTab === 'pots' ? 'page' : undefined}
                onClick={() => setActiveTab('pots')}
              >
                <Package size={17} />
                <span>Pots</span>
              </button>
            </nav>

            <div className="header-actions">
              {isOffline ? (
                <span className="offline-pill" title="Mode hors ligne actif">
                  <WifiOff size={13} />
                  Hors ligne
                </span>
              ) : cloudUser ? (
                <button
                  type="button"
                  className="chip chip-green"
                  style={{ cursor: 'pointer', minHeight: 34 }}
                  onClick={() => setShowSettings(true)}
                  title="Synchronisation cloud active"
                >
                  <Cloud size={13} />
                  {syncState === 'syncing' ? 'Synchro…' : 'Cloud'}
                </button>
              ) : null}
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowSettings(true)}
                aria-label="Synchro, sauvegarde et aide iPhone"
              >
                <SlidersHorizontal size={19} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        {loading ? (
          <div className="empty-state">
            <p>Chargement de vos plantes…</p>
          </div>
        ) : loadError ? (
          <div className="alert-error">{loadError}</div>
        ) : (
          <>
            {activeTab === 'today' ? (
              <TodayView
                plants={plants}
                photoUrls={photoUrls}
                showStarterBanner={showStarterBanner}
                onDismissStarterBanner={handleDismissStarterBanner}
                onSelectPlant={(plant) => setSelectedPlantId(plant.id)}
                onWatered={handleWatered}
                onSoilHumid={(plant) => setPostponePlant(plant)}
                onReservoirFilled={handleReservoirFilled}
              />
            ) : null}

            {activeTab === 'plants' ? (
              <PlantsView
                plants={plants}
                photoUrls={photoUrls}
                onSelectPlant={(plant) => setSelectedPlantId(plant.id)}
                onAddPlant={() => {
                  setEditingPlant(null)
                  setShowPlantForm(true)
                }}
                onNotify={(msg) => showToast(msg)}
              />
            ) : null}

            {activeTab === 'pots' ? (
              <PotsView
                plants={plants}
                potItems={potItems}
                repottings={repottings}
                onSavePotItem={(id, vals) => void handleSavePotItem(id, vals)}
                onDeletePotItem={(id) => void handleDeletePotItem(id)}
                onMarkPotAvailable={(item) => void handleMarkPotAvailable(item)}
                onSaveRepotting={(id, vals) => void handleSaveRepotting(id, vals)}
                onDeleteRepotting={(id) => void handleDeleteRepotting(id)}
                onChangeRepottingStatus={(plan, st) =>
                  void handleChangeRepottingStatus(plan, st)
                }
                onCompleteRepotting={(plan, p) =>
                  void handleCompleteRepotting(plan, p)
                }
                onNotify={(msg) => showToast(msg)}
              />
            ) : null}

            {commitDateTimeLabel ? (
              <footer className="commit-footer">
                Dernier commit : {commitDateTimeLabel}
                {__APP_COMMIT_SHA__ ? ` (${__APP_COMMIT_SHA__})` : ''}
              </footer>
            ) : null}
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Navigation principale">
        <button
          type="button"
          className={`nav-item ${activeTab === 'today' ? 'active' : ''}`}
          aria-current={activeTab === 'today' ? 'page' : undefined}
          onClick={() => setActiveTab('today')}
        >
          <span className="nav-icon-wrap">
            <CalendarCheck2 size={21} />
            {dueCount > 0 ? <span className="nav-badge">{dueCount}</span> : null}
          </span>
          <span>Aujourd’hui</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'plants' ? 'active' : ''}`}
          aria-current={activeTab === 'plants' ? 'page' : undefined}
          onClick={() => setActiveTab('plants')}
        >
          <span className="nav-icon-wrap">
            <Leaf size={21} />
          </span>
          <span>Plantes</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'pots' ? 'active' : ''}`}
          aria-current={activeTab === 'pots' ? 'page' : undefined}
          onClick={() => setActiveTab('pots')}
        >
          <span className="nav-icon-wrap">
            <Package size={21} />
          </span>
          <span>Pots</span>
        </button>
      </nav>

      {toast ? (
        <div className="toast-container" role="status" aria-live="polite">
          <div className="toast">
            <span>{toast.message}</span>
            {toast.undo ? (
              <button
                type="button"
                className="toast-undo"
                onClick={() => void handleUndo()}
              >
                Annuler
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <PlantDetailModal
        plant={selectedPlant}
        photoUrl={
          selectedPlant?.photoId
            ? photoUrls[selectedPlant.photoId] ?? null
            : null
        }
        events={events}
        onClose={() => setSelectedPlantId(null)}
        onEdit={(plant) => {
          setEditingPlant(plant)
          setShowPlantForm(true)
        }}
        onToggleArchive={(plant) => void handleToggleArchive(plant)}
        onWatered={handleWatered}
        onSoilHumid={(plant) => setPostponePlant(plant)}
        onReservoirFilled={handleReservoirFilled}
        onEditEvent={(ev) => setEditingEvent(ev)}
        onAddManualEvent={(plant, payload) =>
          void handleAddManualEvent(plant, payload)
        }
      />

      <PlantFormModal
        open={showPlantForm}
        plant={editingPlant}
        existingPhotoUrl={
          editingPlant?.photoId ? photoUrls[editingPlant.photoId] ?? null : null
        }
        onClose={() => setShowPlantForm(false)}
        onSubmit={handleSavePlantForm}
      />

      <FirstCheckDateModal
        plant={firstCheckModal?.plant ?? null}
        actionType={firstCheckModal?.actionType ?? 'watered'}
        onClose={() => setFirstCheckModal(null)}
        onConfirm={(params) => {
          if (!firstCheckModal) return
          const target = firstCheckModal
          setFirstCheckModal(null)
          void commitCheckAction({
            plant: target.plant,
            actionType: target.actionType,
            ...params,
          })
        }}
      />

      <PostponeCheckModal
        plant={postponePlant}
        onClose={() => setPostponePlant(null)}
        onConfirm={(params) => {
          if (postponePlant) {
            void handleConfirmPostpone(postponePlant, params)
          }
        }}
      />

      <EventEditModal
        event={editingEvent}
        plantName={
          editingEvent
            ? plants.find((p) => p.id === editingEvent.plantId)?.name ?? ''
            : ''
        }
        onClose={() => setEditingEvent(null)}
        onSave={(updated) => void handleSaveEditedEvent(updated)}
        onDelete={(eventId) => void handleDeleteEvent(eventId)}
      />

      <SettingsModal
        open={showSettings}
        isOffline={isOffline}
        cloudUser={cloudUser}
        syncState={syncState}
        syncError={syncError}
        counts={{
          plants: plants.length,
          events: events.length,
          photos: photos.length,
          potItems: potItems.length,
          repottings: repottings.length,
        }}
        onClose={() => setShowSettings(false)}
        onSyncNow={handleSyncNow}
        onExport={handleExportBackup}
        onConfirmImport={handleConfirmImport}
      />
    </div>
  )
}

export default App
