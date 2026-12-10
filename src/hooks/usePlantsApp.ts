import type { User } from 'firebase/auth'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { PlantFormValues } from '../components/PlantFormModal'
import {
  applyRepottingCompletion,
  completeRepottingTransaction,
  deleteEventById,
  deletePhotoById,
  deletePotItemById,
  deleteRepottingById,
  initializeAndLoadAll,
  recomputePlantDatesFromEvents,
  replaceAllData,
  saveEvent,
  savePhoto,
  savePlant,
  savePlantAndEvent,
  savePotItem,
  saveRepotting,
  setMetaFlag,
  undoPlantAndEvent,
} from '../db/storage'
import type { CloudInitStatus } from '../firebase/cloudSync'
import { loadCloudSync, type CloudSyncModule } from '../firebase/lazyCloudSync'
import { setPlantNickname } from '../utils/nicknamesStorage'

function makeLazyCloudFn<K extends keyof CloudSyncModule>(
  key: K,
): CloudSyncModule[K] {
  return (async (...args: unknown[]) => {
    const mod = await loadCloudSync()
    return (mod[key] as (...a: unknown[]) => unknown)(...args)
  }) as CloudSyncModule[K]
}

const cloudCompleteRepotting = makeLazyCloudFn('cloudCompleteRepotting')
const cloudDeleteEvent = makeLazyCloudFn('cloudDeleteEvent')
const cloudDeletePhoto = makeLazyCloudFn('cloudDeletePhoto')
const cloudDeletePotItem = makeLazyCloudFn('cloudDeletePotItem')
const cloudDeleteRepotting = makeLazyCloudFn('cloudDeleteRepotting')
const cloudSaveEvent = makeLazyCloudFn('cloudSaveEvent')
const cloudSavePhoto = makeLazyCloudFn('cloudSavePhoto')
const cloudSavePlant = makeLazyCloudFn('cloudSavePlant')
const cloudSavePlantAndEvent = makeLazyCloudFn('cloudSavePlantAndEvent')
const cloudSavePotItem = makeLazyCloudFn('cloudSavePotItem')
const cloudSaveRepotting = makeLazyCloudFn('cloudSaveRepotting')
const cloudSetStarterBannerDismissed = makeLazyCloudFn(
  'cloudSetStarterBannerDismissed',
)
const cloudUndoPlantAndEvent = makeLazyCloudFn('cloudUndoPlantAndEvent')
const replaceCloudData = makeLazyCloudFn('replaceCloudData')
import type {
  PhotoRecord,
  Plant,
  PlantEvent,
  PotCategory,
  PotItem,
  RepottingPlan,
  RepottingStatus,
  UndoSnapshot,
} from '../types/models'
import {
  createBackupPayload,
  downloadBackupFile,
  type ValidatedBackup,
} from '../utils/backup'
import { createId } from '../utils/clipboard'
import { addDays, formatShortDate, getTodayParis } from '../utils/dates'
import type { LocalSyncData } from './useCloudSync'

export interface UsePlantsAppParams {
  showToast: (message: string, undo?: UndoSnapshot) => void
  mirrorCloud: (fn: (uid: string) => Promise<void>) => void
  onCloseSelectedPlant?: () => void
  onClosePostponePlant?: () => void
  onCloseEditingEvent?: () => void
}

export function usePlantsApp({
  showToast,
  mirrorCloud,
  onCloseSelectedPlant,
  onClosePostponePlant,
  onCloseEditingEvent,
}: UsePlantsAppParams) {
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [plants, setPlants] = useState<Plant[]>([])
  const [events, setEvents] = useState<PlantEvent[]>([])
  const [potItems, setPotItems] = useState<PotItem[]>([])
  const [repottings, setRepottings] = useState<RepottingPlan[]>([])
  const [photos, setPhotos] = useState<PhotoRecord[]>([])
  const [starterBannerDismissed, setStarterBannerDismissed] = useState(false)
  const [today, setToday] = useState(() => getTodayParis())

  // Load IndexedDB on startup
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

    return () => {
      mounted = false
    }
  }, [])

  // Refresh Paris calendar day when app returns to foreground
  useEffect(() => {
    const refreshToday = () => {
      if (
        typeof document === 'undefined' ||
        document.visibilityState === 'visible'
      ) {
        const current = getTodayParis()
        setToday((prev) => (prev === current ? prev : current))
      }
    }
    document.addEventListener('visibilitychange', refreshToday)
    window.addEventListener('focus', refreshToday)
    return () => {
      document.removeEventListener('visibilitychange', refreshToday)
      window.removeEventListener('focus', refreshToday)
    }
  }, [])

  const localData: LocalSyncData = useMemo(
    () => ({
      plants,
      events,
      potItems,
      repottings,
      photos,
      starterBannerDismissed,
    }),
    [plants, events, potItems, repottings, photos, starterBannerDismissed],
  )

  const dueCount = useMemo(
    () =>
      plants.filter(
        (p) => !p.archived && (!p.nextCheckDate || p.nextCheckDate <= today),
      ).length,
    [plants, today],
  )

  const applyFullLocalState = useCallback((data: LocalSyncData) => {
    setPlants(data.plants)
    setEvents(data.events)
    setPotItems(data.potItems)
    setRepottings(data.repottings)
    setPhotos(data.photos)
    setStarterBannerDismissed(data.starterBannerDismissed)
  }, [])

  const handleDismissStarterBanner = useCallback(() => {
    setStarterBannerDismissed(true)
    void setMetaFlag('starterBannerDismissed', true).catch(() => {
      // Non-fatal local meta error
    })
    mirrorCloud((uid) => cloudSetStarterBannerDismissed(uid, true))
  }, [mirrorCloud])

  const commitCheckAction = useCallback(
    async (params: {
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

      try {
        await savePlantAndEvent(updatedPlant, newEvent)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible d’enregistrer cette vérification.',
        )
        return
      }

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
    },
    [mirrorCloud, showToast],
  )

  const handleConfirmPostpone = useCallback(
    async (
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

      try {
        await savePlantAndEvent(updatedPlant, newEvent)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible d’enregistrer le report.',
        )
        return
      }

      setPlants((prev) =>
        prev.map((p) => (p.id === plant.id ? updatedPlant : p)),
      )
      setEvents((prev) => [newEvent, ...prev])
      onClosePostponePlant?.()
      mirrorCloud((uid) => cloudSavePlantAndEvent(uid, updatedPlant, newEvent))

      const label = `Vérification reportée au ${formatShortDate(params.nextCheckDate)} pour ${plant.name}`
      showToast(label, {
        label,
        plantBefore: plant,
        addedEventId: newEvent.id,
      })
    },
    [mirrorCloud, onClosePostponePlant, showToast, today],
  )

  const handleUndo = useCallback(
    async (undoSnapshot: UndoSnapshot) => {
      const { plantBefore, addedEventId } = undoSnapshot
      try {
        await undoPlantAndEvent(plantBefore, addedEventId)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible d’annuler cette action.',
        )
        return
      }

      setPlants((prev) =>
        prev.map((p) => (p.id === plantBefore.id ? plantBefore : p)),
      )
      setEvents((prev) => prev.filter((e) => e.id !== addedEventId))
      mirrorCloud((uid) =>
        cloudUndoPlantAndEvent(uid, plantBefore, addedEventId),
      )
      showToast('Action annulée.')
    },
    [mirrorCloud, showToast],
  )

  const handleSavePlantForm = useCallback(
    async (values: PlantFormValues, editingPlant: Plant | null) => {
      try {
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
          const trimmedNickname = (values.nickname ?? '').trim()
          const updated: Plant = {
            ...editingPlant,
            name: values.name,
            nickname: trimmedNickname || undefined,
            botanicalName: values.botanicalName,
            illustrationKey: values.illustrationKey,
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
          setPlantNickname(updated.id, trimmedNickname)
          setPlants((prev) =>
            prev.map((p) => (p.id === updated.id ? updated : p)),
          )
          mirrorCloud((uid) => cloudSavePlant(uid, updated))
          showToast(`Fiche « ${updated.name} » mise à jour.`)
        } else {
          const trimmedNickname = (values.nickname ?? '').trim()
          const created: Plant = {
            id: createId('plant'),
            name: values.name,
            ...(trimmedNickname ? { nickname: trimmedNickname } : {}),
            botanicalName: values.botanicalName,
            photoId: nextPhotoId,
            illustrationKey: values.illustrationKey,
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
          setPlantNickname(created.id, trimmedNickname)
          setPlants((prev) => [...prev, created])
          mirrorCloud((uid) => cloudSavePlant(uid, created))
          showToast(`Plante « ${created.name} » ajoutée.`)
        }
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible d’enregistrer la plante sur cet appareil.',
        )
        throw err
      }
    },
    [mirrorCloud, showToast],
  )

  const handleToggleArchive = useCallback(
    async (plant: Plant) => {
      const updated: Plant = {
        ...plant,
        archived: !plant.archived,
        updatedAt: new Date().toISOString(),
      }
      try {
        await savePlant(updated)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible de mettre à jour cette plante.',
        )
        return
      }
      setPlants((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      mirrorCloud((uid) => cloudSavePlant(uid, updated))
      onCloseSelectedPlant?.()
      showToast(
        updated.archived
          ? `« ${updated.name} » archivée.`
          : `« ${updated.name} » restaurée.`,
      )
    },
    [mirrorCloud, onCloseSelectedPlant, showToast],
  )

  const handleSaveEditedEvent = useCallback(
    async (updatedEvent: PlantEvent) => {
      const nextEvents = events.map((e) =>
        e.id === updatedEvent.id ? updatedEvent : e,
      )
      try {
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
          mirrorCloud((uid) =>
            cloudSavePlantAndEvent(uid, recomputed, updatedEvent),
          )
        } else {
          mirrorCloud((uid) => cloudSaveEvent(uid, updatedEvent))
        }
        onCloseEditingEvent?.()
        showToast('Événement corrigé.')
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible de corriger cet événement.',
        )
      }
    },
    [events, mirrorCloud, onCloseEditingEvent, plants, showToast],
  )

  const handleDeleteEvent = useCallback(
    async (eventId: string) => {
      const target = events.find((e) => e.id === eventId)
      if (!target) return
      const nextEvents = events.filter((e) => e.id !== eventId)

      try {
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
          mirrorCloud((uid) =>
            cloudUndoPlantAndEvent(uid, recomputed, eventId),
          )
        } else {
          mirrorCloud((uid) => cloudDeleteEvent(uid, eventId))
        }
        onCloseEditingEvent?.()
        showToast('Événement supprimé.')
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible de supprimer cet événement.',
        )
      }
    },
    [events, mirrorCloud, onCloseEditingEvent, plants, showToast],
  )

  const handleAddManualEvent = useCallback(
    async (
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

      try {
        await savePlantAndEvent(recomputed, newEvent)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible d’ajouter cet événement.',
        )
        return
      }

      setEvents(nextEvents)
      setPlants((prev) =>
        prev.map((p) => (p.id === recomputed.id ? recomputed : p)),
      )
      mirrorCloud((uid) => cloudSavePlantAndEvent(uid, recomputed, newEvent))
      showToast('Événement ajouté à l’historique.')
    },
    [events, mirrorCloud, showToast],
  )

  const handleSavePotItem = useCallback(
    async (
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
        try {
          await savePotItem(updated)
        } catch (err) {
          showToast(
            err instanceof Error
              ? err.message
              : 'Impossible d’enregistrer l’article.',
          )
          return
        }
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
        try {
          await savePotItem(created)
        } catch (err) {
          showToast(
            err instanceof Error
              ? err.message
              : 'Impossible d’ajouter l’article.',
          )
          return
        }
        setPotItems((prev) => [created, ...prev])
        mirrorCloud((uid) => cloudSavePotItem(uid, created))
        showToast('Article ajouté à l’inventaire.')
      }
    },
    [mirrorCloud, potItems, showToast],
  )

  const handleDeletePotItem = useCallback(
    async (id: string) => {
      try {
        await deletePotItemById(id)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible de supprimer l’article.',
        )
        return
      }
      setPotItems((prev) => prev.filter((i) => i.id !== id))
      mirrorCloud((uid) => cloudDeletePotItem(uid, id))
      showToast('Article supprimé.')
    },
    [mirrorCloud, showToast],
  )

  const handleMarkPotAvailable = useCallback(
    async (item: PotItem) => {
      const updated: PotItem = {
        ...item,
        status: 'available',
        updatedAt: new Date().toISOString(),
      }
      try {
        await savePotItem(updated)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible de mettre à jour l’article.',
        )
        return
      }
      setPotItems((prev) =>
        prev.map((i) => (i.id === updated.id ? updated : i)),
      )
      mirrorCloud((uid) => cloudSavePotItem(uid, updated))
      showToast('Article passé en disponible.')
    },
    [mirrorCloud, showToast],
  )

  const handleSaveRepotting = useCallback(
    async (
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
        try {
          await saveRepotting(updated)
        } catch (err) {
          showToast(
            err instanceof Error
              ? err.message
              : 'Impossible de mettre à jour le rempotage.',
          )
          return
        }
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
        try {
          await saveRepotting(created)
        } catch (err) {
          showToast(
            err instanceof Error
              ? err.message
              : 'Impossible de créer le rempotage.',
          )
          return
        }
        setRepottings((prev) => [created, ...prev])
        mirrorCloud((uid) => cloudSaveRepotting(uid, created))
        showToast('Rempotage préparé.')
      }
    },
    [mirrorCloud, repottings, showToast],
  )

  const handleDeleteRepotting = useCallback(
    async (id: string) => {
      try {
        await deleteRepottingById(id)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible de supprimer ce rempotage.',
        )
        return
      }
      setRepottings((prev) => prev.filter((r) => r.id !== id))
      mirrorCloud((uid) => cloudDeleteRepotting(uid, id))
      showToast('Rempotage supprimé.')
    },
    [mirrorCloud, showToast],
  )

  const handleChangeRepottingStatus = useCallback(
    async (plan: RepottingPlan, status: 'to_prepare' | 'ready') => {
      const updated: RepottingPlan = {
        ...plan,
        status,
        updatedAt: new Date().toISOString(),
      }
      try {
        await saveRepotting(updated)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible de changer le statut.',
        )
        return
      }
      setRepottings((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)),
      )
      mirrorCloud((uid) => cloudSaveRepotting(uid, updated))
    },
    [mirrorCloud, showToast],
  )

  const handleCompleteRepotting = useCallback(
    async (
      plan: RepottingPlan,
      params: { completedDate: string; targetDiameterCm: number | null },
    ) => {
      const plant = plants.find((p) => p.id === plan.plantId)
      if (!plant) return

      const completion = applyRepottingCompletion({
        plan,
        plant,
        potItems,
        completedDate: params.completedDate,
        targetDiameterCm: params.targetDiameterCm,
      })

      const txPayload = {
        repotting: completion.repotting,
        plant: completion.plant,
        repottingEvent: completion.repottingEvent,
        updatedPotItems: completion.updatedPotItems,
      }

      try {
        await completeRepottingTransaction(txPayload)
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Impossible de finaliser le rempotage.',
        )
        return
      }

      setRepottings((prev) =>
        prev.map((r) =>
          r.id === completion.repotting.id ? completion.repotting : r,
        ),
      )
      setPlants((prev) =>
        prev.map((p) => (p.id === completion.plant.id ? completion.plant : p)),
      )
      setEvents((prev) => [completion.repottingEvent, ...prev])
      setPotItems(completion.nextPotItems)
      mirrorCloud((uid) => cloudCompleteRepotting(uid, txPayload))

      showToast(
        `Rempotage de ${plant.name} enregistré${params.targetDiameterCm ? ` (pot Ø ${params.targetDiameterCm} cm)` : ''}.`,
      )
    },
    [mirrorCloud, plants, potItems, showToast],
  )

  const handleExportBackup = useCallback(async () => {
    try {
      const payload = await createBackupPayload({
        plants,
        events,
        potItems,
        repottings,
        photos,
      })
      const filename = downloadBackupFile(payload)
      showToast(`Sauvegarde exportée (${filename}).`)
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Impossible d’exporter la sauvegarde.',
      )
    }
  }, [events, photos, plants, potItems, repottings, showToast])

  const handleConfirmImport = useCallback(
    async (
      backup: ValidatedBackup,
      cloudUser: User | null,
      cloudInitStatus?: CloudInitStatus | null,
    ) => {
      if (cloudUser && cloudInitStatus === 'conflict') {
        throw new Error(
          'Résolvez d’abord le conflit de synchronisation cloud avant d’importer une sauvegarde.',
        )
      }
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
      onCloseSelectedPlant?.()
      if (cloudUser) {
        await replaceCloudData(cloudUser.uid, {
          ...data,
          starterBannerDismissed,
        })
      }
      showToast('Sauvegarde restaurée avec succès.')
    },
    [onCloseSelectedPlant, showToast, starterBannerDismissed],
  )

  const getWaterNextDate = useCallback(
    (intervalDays: number) => addDays(today, intervalDays),
    [today],
  )

  return {
    loading,
    loadError,
    today,
    dueCount,
    plants,
    events,
    potItems,
    repottings,
    photos,
    starterBannerDismissed,
    localData,
    setPlants,
    setEvents,
    setPotItems,
    setRepottings,
    setPhotos,
    setStarterBannerDismissed,
    applyFullLocalState,
    handleDismissStarterBanner,
    commitCheckAction,
    getWaterNextDate,
    handleConfirmPostpone,
    handleUndo,
    handleSavePlantForm,
    handleToggleArchive,
    handleSaveEditedEvent,
    handleDeleteEvent,
    handleAddManualEvent,
    handleSavePotItem,
    handleDeletePotItem,
    handleMarkPotAvailable,
    handleSaveRepotting,
    handleDeleteRepotting,
    handleChangeRepottingStatus,
    handleCompleteRepotting,
    handleExportBackup,
    handleConfirmImport,
  }
}
