import {
  CalendarCheck2,
  Cloud,
  CloudOff,
  Globe2,
  Leaf,
  Moon,
  Package,
  SlidersHorizontal,
  Sparkles,
  Sun,
  WifiOff,
  X,
} from 'lucide-react'
import {
  Suspense,
  lazy,
  memo,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  EventEditModal,
  FirstCheckDateModal,
  PostponeCheckModal,
} from './components/ActionModals'
import { CommitActivityWidget } from './components/CommitActivityWidget'
import type { PromoteCuttingPayload } from './components/CuttingsTab'
import type { PlantsSubView } from './components/PlantsView'
import { TodayView } from './components/TodayView'
import { useCloudSync } from './hooks/useCloudSync'
import { useModalHistory } from './hooks/useModalHistory'
import { usePlantsApp } from './hooks/usePlantsApp'
import { useTheme } from './hooks/useTheme'
import { useToast } from './hooks/useToast'
import type { ActiveTab, Plant, PlantEvent } from './types/models'
import { buildNextCopyName } from './utils/cuttingsStorage'
import { addDays, formatHeaderDateParis } from './utils/dates'
import { getTodayKicker } from './utils/editorial'
import type { PlantSuggestion } from './utils/plantDiscovery'

const loadPlantsView = () => import('./components/PlantsView')
const loadPlantDiscoveryTab = () => import('./components/PlantDiscoveryTab')
const loadHerbierOriginsTab = () => import('./components/HerbierOriginsTab')
const loadPotsView = () => import('./components/PotsView')
const loadPlantDetailModal = () => import('./components/PlantDetailModal')
const loadPlantFormModal = () => import('./components/PlantFormModal')
const loadSettingsModal = () => import('./components/SettingsModal')

function prefetchTabChunk(tab: ActiveTab) {
  if (tab === 'plants') void loadPlantsView().catch(() => {})
  else if (tab === 'discover') void loadPlantDiscoveryTab().catch(() => {})
  else if (tab === 'origins') void loadHerbierOriginsTab().catch(() => {})
  else if (tab === 'pots') void loadPotsView().catch(() => {})
}

const PlantsView = lazy(() =>
  loadPlantsView().then((m) => ({ default: m.PlantsView })),
)
const PlantDiscoveryTab = lazy(() =>
  loadPlantDiscoveryTab().then((m) => ({ default: m.PlantDiscoveryTab })),
)
const HerbierOriginsTab = lazy(() =>
  loadHerbierOriginsTab().then((m) => ({ default: m.HerbierOriginsTab })),
)
const PotsView = lazy(() =>
  loadPotsView().then((m) => ({ default: m.PotsView })),
)
const PlantDetailModal = lazy(() =>
  loadPlantDetailModal().then((m) => ({ default: m.PlantDetailModal })),
)
const PlantFormModal = lazy(() =>
  loadPlantFormModal().then((m) => ({ default: m.PlantFormModal })),
)
const SettingsModal = lazy(() =>
  loadSettingsModal().then((m) => ({ default: m.SettingsModal })),
)

const VIEW_FALLBACK = (
  <div
    className="empty-state view-fallback-skeleton"
    role="status"
    aria-live="polite"
  >
    <p>Chargement…</p>
  </div>
)

interface KeepAliveTabPanelProps {
  active: boolean
  children: ReactNode
}

/**
 * Keeps visited tab DOM/SVG trees mounted in memory for instant (<5ms) switches
 * while skipping React re-renders on hidden panels until they become active again.
 */
const KeepAliveTabPanel = memo(
  function KeepAliveTabPanel({ active, children }: KeepAliveTabPanelProps) {
    return (
      <div
        className="tab-panel-stage"
        hidden={!active}
        aria-hidden={!active || undefined}
      >
        {children}
      </div>
    )
  },
  (prev, next) => !prev.active && !next.active,
)

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('today')
  const [visitedTabs, setVisitedTabs] = useState<Record<ActiveTab, boolean>>({
    today: true,
    plants: false,
    discover: false,
    origins: false,
    pots: false,
  })
  const [plantsViewMode, setPlantsViewMode] = useState<PlantsSubView>('cards')
  const { theme, setTheme, toggleTheme } = useTheme()
  const scrollByTabRef = useRef<Partial<Record<ActiveTab, number>>>({})

  const handleSelectTab = useCallback(
    (nextTab: ActiveTab) => {
      if (nextTab === activeTab) {
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
        return
      }
      if (typeof window !== 'undefined') {
        scrollByTabRef.current[activeTab] = window.scrollY
      }
      prefetchTabChunk(nextTab)
      setVisitedTabs((prev) =>
        prev[nextTab] ? prev : { ...prev, [nextTab]: true },
      )
      startTransition(() => {
        setActiveTab(nextTab)
      })
    },
    [activeTab],
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const savedY = scrollByTabRef.current[activeTab] ?? 0
    const frameId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: savedY, behavior: 'auto' })
    })
    return () => window.cancelAnimationFrame(frameId)
  }, [activeTab])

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
  const [diagnosticPlantId, setDiagnosticPlantId] = useState<string | null>(null)
  const [localSyncBannerDismissed, setLocalSyncBannerDismissed] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return (
        window.localStorage.getItem('mes-plantes:local-sync-banner-dismissed:v1') ===
        '1'
      )
    } catch {
      return false
    }
  })

  const { toast, showToast } = useToast()

  const mirrorCloudRef = useRef<(fn: (uid: string) => Promise<void>) => void>(
    () => {},
  )
  const mirrorCloudProxy = useCallback(
    (fn: (uid: string) => Promise<void>) => {
      mirrorCloudRef.current(fn)
    },
    [],
  )

  const app = usePlantsApp({
    showToast,
    mirrorCloud: mirrorCloudProxy,
    onCloseSelectedPlant: useCallback(() => setSelectedPlantId(null), []),
    onClosePostponePlant: useCallback(() => setPostponePlant(null), []),
    onCloseEditingEvent: useCallback(() => setEditingEvent(null), []),
  })

  const cloud = useCloudSync({
    loading: app.loading,
    localData: app.localData,
    photos: app.photos,
    onApplyCloudPlants: app.setPlants,
    onApplyCloudEvents: app.setEvents,
    onApplyCloudPotItems: app.setPotItems,
    onApplyCloudRepottings: app.setRepottings,
    onApplyCloudPhotos: app.setPhotos,
    onApplyCloudStarterBannerDismissed: app.setStarterBannerDismissed,
    onApplyFullLocalState: app.applyFullLocalState,
    onConflictDetected: useCallback(() => {
      setShowSettings(false)
      showToast('Choix requis : données locales et cloud différentes.')
    }, [showToast]),
    onNotify: showToast,
  })

  useEffect(() => {
    mirrorCloudRef.current = cloud.mirrorCloud
  }, [cloud.mirrorCloud])

  // Warm up deferred views/modals in 2 staggered waves after initial paint
  // (also offline when Service Worker controls the page) so tab switches stay instant.
  useEffect(() => {
    if (app.loading || typeof window === 'undefined') return
    const hasSwCache =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.serviceWorker?.controller)
    if (typeof navigator !== 'undefined' && !navigator.onLine && !hasSwCache) {
      return
    }

    let wave2Timer: number | null = null
    const runPrefetch = () => {
      void loadPlantsView().catch(() => {})
      void loadPotsView().catch(() => {})
      void loadPlantDetailModal().catch(() => {})
      wave2Timer = window.setTimeout(() => {
        void loadPlantDiscoveryTab().catch(() => {})
        void loadHerbierOriginsTab().catch(() => {})
        void loadPlantFormModal().catch(() => {})
        void loadSettingsModal().catch(() => {})
        void import('./components/CareAccordions').catch(() => {})
      }, 350)
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(runPrefetch, { timeout: 1200 })
      return () => {
        window.cancelIdleCallback(idleId)
        if (wave2Timer !== null) window.clearTimeout(wave2Timer)
      }
    }

    const timerId = window.setTimeout(runPrefetch, 220)
    return () => {
      window.clearTimeout(timerId)
      if (wave2Timer !== null) window.clearTimeout(wave2Timer)
    }
  }, [app.loading])

  const selectedPlant = useMemo(
    () => app.plants.find((p) => p.id === selectedPlantId) ?? null,
    [app.plants, selectedPlantId],
  )

  useModalHistory([
    {
      id: 'plant-detail',
      open: Boolean(selectedPlant),
      onClose: () => setSelectedPlantId(null),
    },
    {
      id: 'plant-form',
      open: showPlantForm,
      onClose: () => setShowPlantForm(false),
    },
    {
      id: 'first-check',
      open: Boolean(firstCheckModal),
      onClose: () => setFirstCheckModal(null),
    },
    {
      id: 'postpone',
      open: Boolean(postponePlant),
      onClose: () => setPostponePlant(null),
    },
    {
      id: 'event-edit',
      open: Boolean(editingEvent),
      onClose: () => setEditingEvent(null),
    },
    {
      id: 'settings',
      open: showSettings,
      onClose: () => setShowSettings(false),
    },
  ])

  const handleSelectPlant = useCallback((plant: Plant) => {
    setSelectedPlantId(plant.id)
  }, [])

  const handleOpenPostponePlant = useCallback((plant: Plant) => {
    setPostponePlant(plant)
  }, [])

  const handleOpenAddPlant = useCallback(() => {
    setEditingPlant(null)
    setShowPlantForm(true)
  }, [])

  const handleOpenPotsTab = useCallback(() => {
    handleSelectTab('pots')
  }, [handleSelectTab])

  const {
    commitCheckAction,
    getWaterNextDate,
    today: appToday,
    handleConfirmPostpone,
    handleSavePlantForm: savePlantForm,
    handleSavePotItem: savePotItem,
    handleDeletePotItem: deletePotItem,
    handleMarkPotAvailable: markPotAvailable,
    handleSaveRepotting: saveRepotting,
    handleDeleteRepotting: deleteRepotting,
    handleChangeRepottingStatus: changeRepottingStatus,
    handleCompleteRepotting: completeRepotting,
  } = app

  const handleWatered = useCallback(
    (plant: Plant) => {
      if (plant.checkIntervalDays != null) {
        void commitCheckAction({
          plant,
          actionType: 'watered',
          date: appToday,
          nextCheckDate: getWaterNextDate(plant.checkIntervalDays),
          saveIntervalDays: null,
        })
      } else {
        setFirstCheckModal({ plant, actionType: 'watered' })
      }
    },
    [commitCheckAction, getWaterNextDate, appToday],
  )

  const handleReservoirFilled = useCallback(
    (plant: Plant) => {
      if (plant.checkIntervalDays != null) {
        void commitCheckAction({
          plant,
          actionType: 'reservoir_filled',
          date: appToday,
          nextCheckDate: getWaterNextDate(plant.checkIntervalDays),
          saveIntervalDays: null,
        })
      } else {
        setFirstCheckModal({ plant, actionType: 'reservoir_filled' })
      }
    },
    [commitCheckAction, getWaterNextDate, appToday],
  )

  const handleQuickHumid = useCallback(
    (plant: Plant) => {
      void handleConfirmPostpone(plant, {
        days: 2,
        nextCheckDate: addDays(appToday, 2),
      })
    },
    [handleConfirmPostpone, appToday],
  )

  const handleAdjustInterval = useCallback(
    (plant: Plant, suggestedDays: number) => {
      void savePlantForm(
        {
          name: plant.name,
          botanicalName: plant.botanicalName,
          illustrationKey: plant.illustrationKey ?? null,
          location: plant.location,
          lightNeeds: plant.lightNeeds,
          wateringCriteria: plant.wateringCriteria,
          wateringMode: plant.wateringMode,
          checkIntervalDays: suggestedDays,
          potDiameterCm: plant.potDiameterCm,
          notes: plant.notes,
          photoChange: { kind: 'keep' },
        },
        plant,
      )
    },
    [savePlantForm],
  )

  const [cuttingMotherPlantId, setCuttingMotherPlantId] = useState<
    string | null
  >(null)

  const handleClearInitialCuttingMother = useCallback(() => {
    setCuttingMotherPlantId(null)
  }, [])

  const plantsNamesRef = useRef<string[]>([])
  useEffect(() => {
    plantsNamesRef.current = app.plants.map((p) => p.name)
  }, [app.plants])

  const handleQuickAddSuggestion = useCallback(
    async (suggestion: PlantSuggestion) => {
      try {
        const nextName = buildNextCopyName(
          suggestion.label,
          plantsNamesRef.current,
        )
        await savePlantForm(
          {
            name: nextName,
            botanicalName: suggestion.botanicalName,
            illustrationKey: suggestion.artworkKey,
            location: '',
            lightNeeds: suggestion.guide.lightBadge,
            wateringCriteria: suggestion.guide.soilDryCue,
            wateringMode: 'classic',
            checkIntervalDays: suggestion.checkIntervalDays,
            potDiameterCm: null,
            notes: '',
            photoChange: { kind: 'keep' },
          },
          null,
        )
        setPlantsViewMode('cards')
        handleSelectTab('plants')
      } catch {
        showToast('Impossible d’ajouter cette plante pour le moment.')
      }
    },
    [savePlantForm, handleSelectTab, showToast],
  )

  const handleDuplicatePlant = useCallback(
    (plant: Plant) => {
      const nextName = buildNextCopyName(plant.name, plantsNamesRef.current)
      setSelectedPlantId(null)
      void savePlantForm(
        {
          name: nextName,
          botanicalName: plant.botanicalName,
          illustrationKey: plant.illustrationKey ?? null,
          location: plant.location,
          lightNeeds: plant.lightNeeds,
          wateringCriteria: plant.wateringCriteria,
          wateringMode: plant.wateringMode,
          checkIntervalDays: plant.checkIntervalDays,
          potDiameterCm: plant.potDiameterCm,
          notes: plant.notes,
          photoChange: { kind: 'keep' },
        },
        null,
      )
    },
    [savePlantForm],
  )

  const handleStartCutting = useCallback(
    (plant: Plant) => {
      setSelectedPlantId(null)
      setCuttingMotherPlantId(plant.id)
      setPlantsViewMode('cuttings')
      handleSelectTab('plants')
    },
    [handleSelectTab],
  )

  const handlePromoteCuttingToPlant = useCallback(
    async (payload: PromoteCuttingPayload) => {
      await savePlantForm(
        {
          name: payload.name,
          botanicalName: payload.botanicalName,
          illustrationKey: payload.illustrationKey,
          location: payload.location,
          lightNeeds: payload.lightNeeds,
          wateringCriteria: payload.wateringCriteria,
          wateringMode: 'classic',
          checkIntervalDays: null,
          potDiameterCm: null,
          notes: payload.notes,
          photoChange: { kind: 'keep' },
        },
        null,
      )
    },
    [savePlantForm],
  )

  const handleSavePotItem = useCallback(
    (id: string | null, vals: Parameters<typeof savePotItem>[1]) => {
      void savePotItem(id, vals)
    },
    [savePotItem],
  )

  const handleDeletePotItem = useCallback(
    (id: string) => {
      void deletePotItem(id)
    },
    [deletePotItem],
  )

  const handleMarkPotAvailable = useCallback(
    (item: Parameters<typeof markPotAvailable>[0]) => {
      void markPotAvailable(item)
    },
    [markPotAvailable],
  )

  const handleSaveRepotting = useCallback(
    (id: string | null, vals: Parameters<typeof saveRepotting>[1]) => {
      void saveRepotting(id, vals)
    },
    [saveRepotting],
  )

  const handleDeleteRepotting = useCallback(
    (id: string) => {
      void deleteRepotting(id)
    },
    [deleteRepotting],
  )

  const handleChangeRepottingStatus = useCallback(
    (
      plan: Parameters<typeof changeRepottingStatus>[0],
      st: Parameters<typeof changeRepottingStatus>[1],
    ) => {
      void changeRepottingStatus(plan, st)
    },
    [changeRepottingStatus],
  )

  const handleCompleteRepotting = useCallback(
    (
      plan: Parameters<typeof completeRepotting>[0],
      p: Parameters<typeof completeRepotting>[1],
    ) => {
      void completeRepotting(plan, p)
    },
    [completeRepotting],
  )

  const handleDiagnosePlant = useCallback(
    (plant: Plant) => {
      setSelectedPlantId(null)
      setDiagnosticPlantId(plant.id)
      setPlantsViewMode('guide')
      handleSelectTab('plants')
    },
    [handleSelectTab],
  )

  const dismissLocalSyncBanner = useCallback(() => {
    setLocalSyncBannerDismissed(true)
    try {
      window.localStorage.setItem(
        'mes-plantes:local-sync-banner-dismissed:v1',
        '1',
      )
    } catch {
      // Ignore storage errors
    }
  }, [])

  const activePlantsList = useMemo(
    () => app.plants.filter((p) => !p.archived),
    [app.plants],
  )

  const distinctRoomsCount = useMemo(() => {
    const rooms = new Set(
      activePlantsList
        .map((p) => p.location.trim().toLowerCase())
        .filter(Boolean),
    )
    return rooms.size
  }, [activePlantsList])

  const readyRepottingsCount = useMemo(
    () => app.repottings.filter((r) => r.status === 'ready').length,
    [app.repottings],
  )

  const openRepottingsCount = useMemo(
    () => app.repottings.filter((r) => r.status !== 'done').length,
    [app.repottings],
  )

  const toBuyCount = useMemo(
    () =>
      app.potItems
        .filter((i) => i.status === 'to_buy')
        .reduce((sum, i) => sum + i.quantity, 0),
    [app.potItems],
  )

  const potsAttentionCount = readyRepottingsCount + toBuyCount

  const todayHeaderDate = useMemo(
    () => formatHeaderDateParis(),
    // Recompute when Paris date changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [app.today],
  )

  const todayKicker = useMemo(
    () => getTodayKicker(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [app.today],
  )

  const headerTitle =
    activeTab === 'today'
      ? 'Aujourd’hui'
      : activeTab === 'plants'
        ? 'Mon herbier'
        : activeTab === 'discover'
          ? 'Découvrir'
          : activeTab === 'origins'
            ? 'Origines'
            : 'Atelier pots'

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${headerTitle} · Mes plantes`
    }
  }, [headerTitle])

  const headerSubtitle =
    activeTab === 'today'
      ? todayHeaderDate
      : activeTab === 'plants'
        ? `${activePlantsList.length} plante${activePlantsList.length > 1 ? 's' : ''}${
            distinctRoomsCount > 0
              ? ` · ${distinctRoomsCount} pièce${distinctRoomsCount > 1 ? 's' : ''}`
              : ''
          }`
        : activeTab === 'discover'
          ? 'Nouvelles espèces adaptées'
          : activeTab === 'origins'
            ? 'Provenance & biotopes'
            : `${openRepottingsCount} rempotage${openRepottingsCount > 1 ? 's' : ''} · ${toBuyCount} achat${toBuyCount > 1 ? 's' : ''}`

  const showStarterBanner =
    !app.starterBannerDismissed &&
    app.plants.some((p) => p.isStarterGuide) &&
    app.events.length === 0

  const cloudBadgeLabel =
    cloud.cloudInitStatus === 'conflict'
      ? 'Conflit'
      : cloud.syncState === 'syncing'
        ? 'Synchro…'
        : 'Cloud'

  return (
    <div className="app-shell" data-tab={activeTab}>
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-row">
            <div className="app-header-titles">
              <span className="app-brand-kicker" aria-hidden="true">
                {activeTab === 'today'
                  ? todayKicker
                  : activeTab === 'plants'
                    ? 'Votre jungle intérieure'
                    : activeTab === 'discover'
                      ? 'Nouvelles envies'
                      : activeTab === 'origins'
                        ? 'Carnet botanique'
                        : 'Côté terreau & pots'}
              </span>
              <h1 className="app-brand">{headerTitle}</h1>
              <p className="app-subtitle">{headerSubtitle}</p>
            </div>

            <nav
              className="desktop-nav"
              aria-label="Navigation principale (ordinateur)"
            >
              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'today' ? 'active' : ''}`}
                aria-current={activeTab === 'today' ? 'page' : undefined}
                title="Voir les plantes à vérifier aujourd’hui et le planning de la semaine"
                onClick={() => handleSelectTab('today')}
              >
                <CalendarCheck2 size={17} aria-hidden="true" />
                <span>Aujourd’hui</span>
                {app.dueCount > 0 ? (
                  <span className="desktop-nav-badge">
                    {app.dueCount}
                    <span className="sr-only"> à vérifier</span>
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'plants' ? 'active' : ''}`}
                aria-current={activeTab === 'plants' ? 'page' : undefined}
                title="Gérer votre herbier, vos boutures et le guide SOS & Lumière"
                onPointerDown={() => prefetchTabChunk('plants')}
                onMouseEnter={() => prefetchTabChunk('plants')}
                onFocus={() => prefetchTabChunk('plants')}
                onClick={() => handleSelectTab('plants')}
              >
                <Leaf size={17} aria-hidden="true" />
                <span>Plantes</span>
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'discover' ? 'active' : ''}`}
                aria-current={activeTab === 'discover' ? 'page' : undefined}
                title="Explorer 63 plantes d’intérieur et garder vos envies"
                onPointerDown={() => prefetchTabChunk('discover')}
                onMouseEnter={() => prefetchTabChunk('discover')}
                onFocus={() => prefetchTabChunk('discover')}
                onClick={() => handleSelectTab('discover')}
              >
                <Sparkles size={17} aria-hidden="true" />
                <span>Découvrir</span>
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'origins' ? 'active' : ''}`}
                aria-current={activeTab === 'origins' ? 'page' : undefined}
                title="Découvrir la provenance géographique et l’histoire de vos plantes"
                onPointerDown={() => prefetchTabChunk('origins')}
                onMouseEnter={() => prefetchTabChunk('origins')}
                onFocus={() => prefetchTabChunk('origins')}
                onClick={() => handleSelectTab('origins')}
              >
                <Globe2 size={17} aria-hidden="true" />
                <span>Origines</span>
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'pots' ? 'active' : ''}`}
                aria-current={activeTab === 'pots' ? 'page' : undefined}
                title="Suivre vos rempotages, votre stock de pots et vos achats"
                onPointerDown={() => prefetchTabChunk('pots')}
                onMouseEnter={() => prefetchTabChunk('pots')}
                onFocus={() => prefetchTabChunk('pots')}
                onClick={() => handleSelectTab('pots')}
              >
                <Package size={17} aria-hidden="true" />
                <span>Pots</span>
                {potsAttentionCount > 0 ? (
                  <span className="desktop-nav-badge desktop-nav-badge-teal">
                    {potsAttentionCount}
                    <span className="sr-only"> en attente</span>
                  </span>
                ) : null}
              </button>
            </nav>

            <div className="header-actions">
              {cloud.isOffline ? (
                <span
                  className="offline-pill"
                  role="status"
                  aria-live="polite"
                  title="Mode hors ligne actif : vos actions sont enregistrées localement"
                >
                  <WifiOff size={13} aria-hidden="true" />
                  Hors ligne
                </span>
              ) : cloud.cloudUser ? (
                <button
                  type="button"
                  className={`chip ${cloud.cloudInitStatus === 'conflict' ? 'chip-due' : 'chip-green'} header-cloud-btn`}
                  onClick={() => setShowSettings(true)}
                  title="Synchronisation cloud active — cliquez pour voir l’état ou gérer votre compte"
                >
                  <Cloud size={13} aria-hidden="true" />
                  {cloudBadgeLabel}
                </button>
              ) : (
                <button
                  type="button"
                  className="chip chip-due header-cloud-btn"
                  onPointerDown={() => void loadSettingsModal().catch(() => {})}
                  onClick={() => setShowSettings(true)}
                  title="Mode local uniquement — cliquez pour connecter Google et synchroniser vos appareils"
                  aria-label="Mode local uniquement — activer la synchronisation cloud"
                >
                  <CloudOff size={13} aria-hidden="true" />
                  Local
                </button>
              )}
              <button
                type="button"
                className="icon-btn theme-toggle-btn"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark'
                    ? 'Passer en mode clair'
                    : 'Passer en mode sombre'
                }
                title={
                  theme === 'dark'
                    ? 'Passer en mode clair'
                    : 'Passer en mode sombre'
                }
              >
                {theme === 'dark' ? (
                  <Sun size={18} aria-hidden="true" />
                ) : (
                  <Moon size={18} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                className="icon-btn"
                onMouseEnter={() => void loadSettingsModal().catch(() => {})}
                onFocus={() => void loadSettingsModal().catch(() => {})}
                onClick={() => setShowSettings(true)}
                aria-label="Synchro, sauvegarde et aide iPhone"
                title="Ouvrir les réglages : synchronisation Google, sauvegarde JSON et aide iPhone"
              >
                <SlidersHorizontal size={19} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="app-main" tabIndex={-1}>
        {app.loading ? (
          <div className="empty-state">
            <p>Réveil de l’herbier…</p>
          </div>
        ) : app.loadError ? (
          <div className="alert-error">{app.loadError}</div>
        ) : (
          <>
            {!cloud.isOffline &&
            !cloud.cloudUser &&
            !localSyncBannerDismissed ? (
              <div
                className="local-sync-banner"
                role="note"
                aria-label="Synchronisation multi-appareils"
              >
                <div className="local-sync-banner-copy">
                  <CloudOff size={15} aria-hidden="true" />
                  <span>
                    <strong>Mode local :</strong> connectez Google (1 clic) pour
                    retrouver plantes, pièces, boutures et envies sur téléphone
                    et ordinateurs.
                  </span>
                </div>
                <div className="local-sync-banner-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setShowSettings(true)}
                  >
                    Synchroniser
                  </button>
                  <button
                    type="button"
                    className="info-banner-close"
                    onClick={dismissLocalSyncBanner}
                    aria-label="Masquer le rappel de synchronisation"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {cloud.cloudInitStatus === 'conflict' && cloud.conflictSummary ? (
              <section
                className="alert-warning"
                role="region"
                aria-labelledby="cloud-conflict-title"
                data-testid="cloud-conflict-banner"
                style={{ marginBottom: 16 }}
              >
                <strong id="cloud-conflict-title">
                  Données locales et cloud différentes
                </strong>
                <p style={{ margin: '6px 0 10px' }}>
                  Cet appareil contient{' '}
                  <strong>{cloud.conflictSummary.localCount}</strong> plante(s)
                  {cloud.conflictSummary.localPlantNames.length > 0
                    ? ` (${cloud.conflictSummary.localPlantNames.slice(0, 3).join(', ')})`
                    : ''}{' '}
                  et votre compte cloud en contient{' '}
                  <strong>{cloud.conflictSummary.cloudCount}</strong>
                  {cloud.conflictSummary.cloudPlantNames.length > 0
                    ? ` (${cloud.conflictSummary.cloudPlantNames.slice(0, 3).join(', ')})`
                    : ''}
                  . Choisissez comment synchroniser sans perte involontaire :
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={cloud.resolvingConflict}
                    onClick={() => void cloud.resolveCloudConflict('merge')}
                  >
                    Fusionner (recommandé)
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={cloud.resolvingConflict}
                    onClick={() => void cloud.resolveCloudConflict('use_cloud')}
                  >
                    Garder le cloud
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={cloud.resolvingConflict}
                    onClick={() => void cloud.resolveCloudConflict('use_local')}
                  >
                    Garder cet appareil
                  </button>
                </div>
              </section>
            ) : null}

            {visitedTabs.today ? (
              <KeepAliveTabPanel active={activeTab === 'today'}>
                <TodayView
                  plants={app.plants}
                  events={app.events}
                  today={app.today}
                  photoUrls={cloud.photoUrls}
                  repottings={app.repottings}
                  potItems={app.potItems}
                  showStarterBanner={showStarterBanner}
                  onDismissStarterBanner={app.handleDismissStarterBanner}
                  onSelectPlant={handleSelectPlant}
                  onWatered={handleWatered}
                  onQuickHumid={handleQuickHumid}
                  onSoilHumid={handleOpenPostponePlant}
                  onReservoirFilled={handleReservoirFilled}
                  onAdjustInterval={handleAdjustInterval}
                  onOpenPots={handleOpenPotsTab}
                  onNotify={showToast}
                />
              </KeepAliveTabPanel>
            ) : null}

            {visitedTabs.plants ? (
              <KeepAliveTabPanel active={activeTab === 'plants'}>
                <Suspense fallback={VIEW_FALLBACK}>
                  <PlantsView
                    plants={app.plants}
                    today={app.today}
                    photoUrls={cloud.photoUrls}
                    viewMode={plantsViewMode}
                    onViewModeChange={setPlantsViewMode}
                    onSelectPlant={handleSelectPlant}
                    onAddPlant={handleOpenAddPlant}
                    onNotify={showToast}
                    initialCuttingMotherId={cuttingMotherPlantId}
                    onClearInitialCuttingMother={
                      handleClearInitialCuttingMother
                    }
                    initialDiagnosticPlantId={diagnosticPlantId}
                    onPromoteCuttingToPlant={handlePromoteCuttingToPlant}
                  />
                </Suspense>
              </KeepAliveTabPanel>
            ) : null}

            {visitedTabs.discover ? (
              <KeepAliveTabPanel active={activeTab === 'discover'}>
                <Suspense fallback={VIEW_FALLBACK}>
                  <PlantDiscoveryTab
                    plants={activePlantsList}
                    onQuickAddSuggestion={handleQuickAddSuggestion}
                  />
                </Suspense>
              </KeepAliveTabPanel>
            ) : null}

            {visitedTabs.origins ? (
              <KeepAliveTabPanel active={activeTab === 'origins'}>
                <Suspense fallback={VIEW_FALLBACK}>
                  <HerbierOriginsTab
                    plants={activePlantsList}
                    photoUrls={cloud.photoUrls}
                    onSelectPlant={handleSelectPlant}
                  />
                </Suspense>
              </KeepAliveTabPanel>
            ) : null}

            {visitedTabs.pots ? (
              <KeepAliveTabPanel active={activeTab === 'pots'}>
                <Suspense fallback={VIEW_FALLBACK}>
                  <PotsView
                    plants={app.plants}
                    potItems={app.potItems}
                    repottings={app.repottings}
                    onSavePotItem={handleSavePotItem}
                    onDeletePotItem={handleDeletePotItem}
                    onMarkPotAvailable={handleMarkPotAvailable}
                    onSaveRepotting={handleSaveRepotting}
                    onDeleteRepotting={handleDeleteRepotting}
                    onChangeRepottingStatus={handleChangeRepottingStatus}
                    onCompleteRepotting={handleCompleteRepotting}
                    onNotify={showToast}
                  />
                </Suspense>
              </KeepAliveTabPanel>
            ) : null}
            <CommitActivityWidget isOffline={cloud.isOffline} />
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Navigation principale">
        <button
          type="button"
          className={`nav-item ${activeTab === 'today' ? 'active' : ''}`}
          aria-current={activeTab === 'today' ? 'page' : undefined}
          onClick={() => handleSelectTab('today')}
        >
          <span className="nav-icon-wrap">
            <CalendarCheck2 size={20} aria-hidden="true" />
            {app.dueCount > 0 ? (
              <span className="nav-badge">
                {app.dueCount}
                <span className="sr-only"> à vérifier</span>
              </span>
            ) : null}
          </span>
          <span>Aujourd’hui</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'plants' ? 'active' : ''}`}
          aria-current={activeTab === 'plants' ? 'page' : undefined}
          onPointerDown={() => prefetchTabChunk('plants')}
          onClick={() => handleSelectTab('plants')}
        >
          <span className="nav-icon-wrap">
            <Leaf size={20} aria-hidden="true" />
          </span>
          <span>Plantes</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'discover' ? 'active' : ''}`}
          aria-current={activeTab === 'discover' ? 'page' : undefined}
          onPointerDown={() => prefetchTabChunk('discover')}
          onClick={() => handleSelectTab('discover')}
        >
          <span className="nav-icon-wrap">
            <Sparkles size={20} aria-hidden="true" />
          </span>
          <span>Découvrir</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'origins' ? 'active' : ''}`}
          aria-current={activeTab === 'origins' ? 'page' : undefined}
          onPointerDown={() => prefetchTabChunk('origins')}
          onClick={() => handleSelectTab('origins')}
        >
          <span className="nav-icon-wrap">
            <Globe2 size={20} aria-hidden="true" />
          </span>
          <span>Origines</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'pots' ? 'active' : ''}`}
          aria-current={activeTab === 'pots' ? 'page' : undefined}
          onPointerDown={() => prefetchTabChunk('pots')}
          onClick={() => handleSelectTab('pots')}
        >
          <span className="nav-icon-wrap">
            <Package size={20} aria-hidden="true" />
            {potsAttentionCount > 0 ? (
              <span className="nav-badge nav-badge-teal">
                {potsAttentionCount}
                <span className="sr-only"> en attente</span>
              </span>
            ) : null}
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
                onClick={() => {
                  const snapshot = toast.undo
                  if (snapshot) void app.handleUndo(snapshot)
                }}
              >
                Annuler
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {selectedPlant ? (
        <Suspense fallback={null}>
          <PlantDetailModal
            plant={selectedPlant}
            photoUrl={
              selectedPlant.photoId
                ? cloud.photoUrls[selectedPlant.photoId] ?? null
                : null
            }
            events={app.events}
            repottings={app.repottings}
            onClose={() => setSelectedPlantId(null)}
            onEdit={(plant) => {
              setEditingPlant(plant)
              setShowPlantForm(true)
            }}
            onToggleArchive={(plant) => void app.handleToggleArchive(plant)}
            onWatered={handleWatered}
            onQuickHumid={handleQuickHumid}
            onSoilHumid={(plant) => setPostponePlant(plant)}
            onReservoirFilled={handleReservoirFilled}
            onEditEvent={(ev) => setEditingEvent(ev)}
            onAddManualEvent={(plant, payload) =>
              void app.handleAddManualEvent(plant, payload)
            }
            onOpenCareGuide={() => {
              setSelectedPlantId(null)
              setPlantsViewMode('guide')
              handleSelectTab('plants')
            }}
            onOpenPots={() => {
              setSelectedPlantId(null)
              handleSelectTab('pots')
            }}
            onDuplicatePlant={handleDuplicatePlant}
            onStartCutting={handleStartCutting}
            onDiagnosePlant={handleDiagnosePlant}
            onAdjustInterval={handleAdjustInterval}
          />
        </Suspense>
      ) : null}

      {showPlantForm ? (
        <Suspense fallback={null}>
          <PlantFormModal
            open={showPlantForm}
            plant={editingPlant}
            existingPhotoUrl={
              editingPlant?.photoId
                ? cloud.photoUrls[editingPlant.photoId] ?? null
                : null
            }
            onClose={() => setShowPlantForm(false)}
            onSubmit={(values) => app.handleSavePlantForm(values, editingPlant)}
          />
        </Suspense>
      ) : null}

      <FirstCheckDateModal
        plant={firstCheckModal?.plant ?? null}
        actionType={firstCheckModal?.actionType ?? 'watered'}
        onClose={() => setFirstCheckModal(null)}
        onConfirm={(params) => {
          if (!firstCheckModal) return
          const target = firstCheckModal
          setFirstCheckModal(null)
          void app.commitCheckAction({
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
            void app.handleConfirmPostpone(postponePlant, params)
          }
        }}
      />

      <EventEditModal
        event={editingEvent}
        plantName={
          editingEvent
            ? app.plants.find((p) => p.id === editingEvent.plantId)?.name ?? ''
            : ''
        }
        onClose={() => setEditingEvent(null)}
        onSave={(updated) => void app.handleSaveEditedEvent(updated)}
        onDelete={(eventId) => void app.handleDeleteEvent(eventId)}
      />

      {showSettings ? (
        <Suspense fallback={null}>
          <SettingsModal
            open={showSettings}
            theme={theme}
            onSetTheme={setTheme}
            isOffline={cloud.isOffline}
            cloudUser={cloud.cloudUser}
            syncState={cloud.syncState}
            syncError={cloud.syncError}
            cloudInitStatus={cloud.cloudInitStatus}
            conflictSummary={cloud.conflictSummary}
            resolvingConflict={cloud.resolvingConflict}
            counts={{
              plants: app.plants.length,
              events: app.events.length,
              photos: app.photos.length,
              potItems: app.potItems.length,
              repottings: app.repottings.length,
            }}
            onClose={() => setShowSettings(false)}
            onSyncNow={cloud.handleSyncNow}
            onResolveCloudConflict={cloud.resolveCloudConflict}
            onExport={app.handleExportBackup}
            onConfirmImport={(backup) =>
              app.handleConfirmImport(
                backup,
                cloud.cloudUser,
                cloud.cloudInitStatus,
              )
            }
          />
        </Suspense>
      ) : null}
    </div>
  )
}

export default App
