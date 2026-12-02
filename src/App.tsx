import {
  CalendarCheck2,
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
  saveEvent,
  savePhoto,
  savePlant,
  savePlantAndEvent,
  savePotItem,
  saveRepotting,
  setMetaFlag,
  undoPlantAndEvent,
} from './db/storage'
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

    const onOnline = () => setIsOffline(false)
    const onOffline = () => setIsOffline(true)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    return () => {
      mounted = false
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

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
      showToast('Article ajouté à l’inventaire.')
    }
  }

  const handleDeletePotItem = async (id: string) => {
    await deletePotItemById(id)
    setPotItems((prev) => prev.filter((i) => i.id !== id))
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
      showToast('Rempotage préparé.')
    }
  }

  const handleDeleteRepotting = async (id: string) => {
    await deleteRepottingById(id)
    setRepottings((prev) => prev.filter((r) => r.id !== id))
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

    // Consume available items linked to this repotting or reserved for this plant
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

    await completeRepottingTransaction({
      repotting: updatedPlan,
      plant: updatedPlant,
      repottingEvent,
      updatedPotItems: itemsToPut,
    })

    setRepottings((prev) =>
      prev.map((r) => (r.id === updatedPlan.id ? updatedPlan : r)),
    )
    setPlants((prev) =>
      prev.map((p) => (p.id === updatedPlant.id ? updatedPlant : p)),
    )
    setEvents((prev) => [repottingEvent, ...prev])
    setPotItems(nextPotItems)

    showToast(
      `Rempotage de ${plant.name} enregistré${params.targetDiameterCm ? ` (pot Ø ${params.targetDiameterCm} cm)` : ''}.`,
    )
  }

  // Export & Import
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
    await replaceAllData({
      plants: backup.plants,
      events: backup.events,
      potItems: backup.potItems,
      repottings: backup.repottings,
      photos: backup.photos,
    })
    setPlants(backup.plants)
    setEvents(backup.events)
    setPotItems(backup.potItems)
    setRepottings(backup.repottings)
    setPhotos(backup.photos)
    setSelectedPlantId(null)
    showToast('Sauvegarde restaurée avec succès.')
  }

  const headerTitle =
    activeTab === 'today'
      ? 'Mes plantes'
      : activeTab === 'plants'
        ? 'Mes plantes'
        : 'Pots et rempotages'

  const headerSubtitle =
    activeTab === 'today'
      ? formatHeaderDateParis()
      : activeTab === 'plants'
        ? `${plants.filter((p) => !p.archived).length} plantes actives`
        : 'Inventaire, achats et rempotages'

  const showStarterBanner =
    !starterBannerDismissed &&
    plants.some((p) => p.isStarterGuide) &&
    events.length === 0

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-row">
          <div className="app-header-titles">
            <h1 className="app-brand">{headerTitle}</h1>
            <p className="app-subtitle">{headerSubtitle}</p>
          </div>
          <div className="header-actions">
            {isOffline ? (
              <span className="offline-pill" title="Mode hors ligne actif">
                <WifiOff size={13} />
                Hors ligne
              </span>
            ) : null}
            <button
              type="button"
              className="icon-btn"
              onClick={() => setShowSettings(true)}
              aria-label="Sauvegarde et aide iPhone"
            >
              <SlidersHorizontal size={19} />
            </button>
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
        counts={{
          plants: plants.length,
          events: events.length,
          photos: photos.length,
          potItems: potItems.length,
          repottings: repottings.length,
        }}
        onClose={() => setShowSettings(false)}
        onExport={handleExportBackup}
        onConfirmImport={handleConfirmImport}
      />
    </div>
  )
}

export default App
