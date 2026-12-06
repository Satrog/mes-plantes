import {
  CalendarCheck2,
  Cloud,
  Globe2,
  Leaf,
  Moon,
  Package,
  SlidersHorizontal,
  Sparkles,
  Sun,
  WifiOff,
} from 'lucide-react'
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  EventEditModal,
  FirstCheckDateModal,
  PostponeCheckModal,
} from './components/ActionModals'
import { CommitActivityWidget } from './components/CommitActivityWidget'
import type { PlantsSubView } from './components/PlantsView'
import { TodayView } from './components/TodayView'
import { useCloudSync } from './hooks/useCloudSync'
import { useModalHistory } from './hooks/useModalHistory'
import { usePlantsApp } from './hooks/usePlantsApp'
import { useTheme } from './hooks/useTheme'
import { useToast } from './hooks/useToast'
import type { ActiveTab, Plant, PlantEvent } from './types/models'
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
  <div className="empty-state" role="status" aria-live="polite">
    <p>Chargement…</p>
  </div>
)

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('today')
  const [plantsViewMode, setPlantsViewMode] = useState<PlantsSubView>('cards')
  const { theme, setTheme, toggleTheme } = useTheme()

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

  // Warm up deferred views/modals after initial paint while online so offline
  // transitions and tab switches stay instantaneous even before SW activation.
  useEffect(() => {
    if (app.loading || typeof window === 'undefined') return
    if (typeof navigator !== 'undefined' && !navigator.onLine) return

    const prefetchAll = () => {
      void loadPlantsView().catch(() => {})
      void loadPlantDiscoveryTab().catch(() => {})
      void loadHerbierOriginsTab().catch(() => {})
      void loadPotsView().catch(() => {})
      void loadPlantDetailModal().catch(() => {})
      void loadPlantFormModal().catch(() => {})
      void loadSettingsModal().catch(() => {})
      void import('./components/CareAccordions').catch(() => {})
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(prefetchAll, { timeout: 1200 })
      return () => window.cancelIdleCallback(idleId)
    }

    const timerId = window.setTimeout(prefetchAll, 200)
    return () => window.clearTimeout(timerId)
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

  const handleWatered = (plant: Plant) => {
    if (plant.checkIntervalDays != null) {
      void app.commitCheckAction({
        plant,
        actionType: 'watered',
        date: app.today,
        nextCheckDate: app.getWaterNextDate(plant.checkIntervalDays),
        saveIntervalDays: null,
      })
    } else {
      setFirstCheckModal({ plant, actionType: 'watered' })
    }
  }

  const handleReservoirFilled = (plant: Plant) => {
    if (plant.checkIntervalDays != null) {
      void app.commitCheckAction({
        plant,
        actionType: 'reservoir_filled',
        date: app.today,
        nextCheckDate: app.getWaterNextDate(plant.checkIntervalDays),
        saveIntervalDays: null,
      })
    } else {
      setFirstCheckModal({ plant, actionType: 'reservoir_filled' })
    }
  }

  const handleQuickHumid = (plant: Plant) => {
    void app.handleConfirmPostpone(plant, {
      days: 2,
      nextCheckDate: addDays(app.today, 2),
    })
  }

  const handleAdjustInterval = (plant: Plant, suggestedDays: number) => {
    void app.handleSavePlantForm(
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
  }

  const handleQuickAddSuggestion = (suggestion: PlantSuggestion) => {
    void app.handleSavePlantForm(
      {
        name: suggestion.label,
        botanicalName: suggestion.botanicalName,
        illustrationKey: suggestion.key,
        location: '',
        lightNeeds: suggestion.guide.lightBadge,
        wateringCriteria: suggestion.guide.soilDryCue,
        wateringMode: 'classic',
        checkIntervalDays: null,
        potDiameterCm: null,
        notes: '',
        photoChange: { kind: 'keep' },
      },
      null,
    )
    setActiveTab('plants')
    setPlantsViewMode('cards')
  }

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

  const headerSubtitle =
    activeTab === 'today'
      ? formatHeaderDateParis()
      : activeTab === 'plants'
        ? `${activePlantsList.length} plante${activePlantsList.length > 1 ? 's' : ''}${
            distinctRoomsCount > 0
              ? ` · ${distinctRoomsCount} pièce${distinctRoomsCount > 1 ? 's' : ''}`
              : ''
          }`
        : activeTab === 'discover'
          ? 'Suggestions pour votre herbier'
          : activeTab === 'origins'
            ? 'Histoire & provenance de vos plantes'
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
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-row">
            <div className="app-header-titles">
              <span className="app-brand-kicker" aria-hidden="true">
                {activeTab === 'today'
                  ? getTodayKicker()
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
                onClick={() => setActiveTab('today')}
              >
                <CalendarCheck2 size={17} />
                <span>Aujourd’hui</span>
                {app.dueCount > 0 ? (
                  <span className="desktop-nav-badge">{app.dueCount}</span>
                ) : null}
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'plants' ? 'active' : ''}`}
                aria-current={activeTab === 'plants' ? 'page' : undefined}
                onMouseEnter={() => void loadPlantsView().catch(() => {})}
                onFocus={() => void loadPlantsView().catch(() => {})}
                onClick={() => setActiveTab('plants')}
              >
                <Leaf size={17} />
                <span>Plantes</span>
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'discover' ? 'active' : ''}`}
                aria-current={activeTab === 'discover' ? 'page' : undefined}
                onMouseEnter={() => void loadPlantDiscoveryTab().catch(() => {})}
                onFocus={() => void loadPlantDiscoveryTab().catch(() => {})}
                onClick={() => setActiveTab('discover')}
              >
                <Sparkles size={17} />
                <span>Découvrir</span>
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'origins' ? 'active' : ''}`}
                aria-current={activeTab === 'origins' ? 'page' : undefined}
                onMouseEnter={() => void loadHerbierOriginsTab().catch(() => {})}
                onFocus={() => void loadHerbierOriginsTab().catch(() => {})}
                onClick={() => setActiveTab('origins')}
              >
                <Globe2 size={17} />
                <span>Origines</span>
              </button>

              <button
                type="button"
                className={`desktop-nav-item ${activeTab === 'pots' ? 'active' : ''}`}
                aria-current={activeTab === 'pots' ? 'page' : undefined}
                onMouseEnter={() => void loadPotsView().catch(() => {})}
                onFocus={() => void loadPotsView().catch(() => {})}
                onClick={() => setActiveTab('pots')}
              >
                <Package size={17} />
                <span>Pots</span>
                {potsAttentionCount > 0 ? (
                  <span className="desktop-nav-badge desktop-nav-badge-teal">
                    {potsAttentionCount}
                  </span>
                ) : null}
              </button>
            </nav>

            <div className="header-actions">
              {cloud.isOffline ? (
                <span className="offline-pill" title="Mode hors ligne actif">
                  <WifiOff size={13} aria-hidden="true" />
                  Hors ligne
                </span>
              ) : cloud.cloudUser ? (
                <button
                  type="button"
                  className={`chip ${cloud.cloudInitStatus === 'conflict' ? 'chip-due' : 'chip-green'} header-cloud-btn`}
                  onClick={() => setShowSettings(true)}
                  title="Synchronisation cloud active"
                >
                  <Cloud size={13} aria-hidden="true" />
                  {cloudBadgeLabel}
                </button>
              ) : null}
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
              >
                <SlidersHorizontal size={19} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        {app.loading ? (
          <div className="empty-state">
            <p>Réveil de l’herbier…</p>
          </div>
        ) : app.loadError ? (
          <div className="alert-error">{app.loadError}</div>
        ) : (
          <>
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

            {activeTab === 'today' ? (
              <TodayView
                plants={app.plants}
                events={app.events}
                photoUrls={cloud.photoUrls}
                repottings={app.repottings}
                potItems={app.potItems}
                showStarterBanner={showStarterBanner}
                onDismissStarterBanner={app.handleDismissStarterBanner}
                onSelectPlant={(plant) => setSelectedPlantId(plant.id)}
                onWatered={handleWatered}
                onQuickHumid={handleQuickHumid}
                onSoilHumid={(plant) => setPostponePlant(plant)}
                onReservoirFilled={handleReservoirFilled}
                onAdjustInterval={handleAdjustInterval}
                onOpenPots={() => setActiveTab('pots')}
              />
            ) : null}

            {activeTab === 'plants' ? (
              <Suspense fallback={VIEW_FALLBACK}>
                <PlantsView
                  plants={app.plants}
                  photoUrls={cloud.photoUrls}
                  viewMode={plantsViewMode}
                  onViewModeChange={setPlantsViewMode}
                  onSelectPlant={(plant) => setSelectedPlantId(plant.id)}
                  onAddPlant={() => {
                    setEditingPlant(null)
                    setShowPlantForm(true)
                  }}
                  onNotify={(msg) => showToast(msg)}
                />
              </Suspense>
            ) : null}

            {activeTab === 'discover' ? (
              <Suspense fallback={VIEW_FALLBACK}>
                <PlantDiscoveryTab
                  plants={activePlantsList}
                  onQuickAddSuggestion={handleQuickAddSuggestion}
                />
              </Suspense>
            ) : null}

            {activeTab === 'origins' ? (
              <Suspense fallback={VIEW_FALLBACK}>
                <HerbierOriginsTab
                  plants={activePlantsList}
                  photoUrls={cloud.photoUrls}
                  onSelectPlant={(plant) => setSelectedPlantId(plant.id)}
                />
              </Suspense>
            ) : null}

            {activeTab === 'pots' ? (
              <Suspense fallback={VIEW_FALLBACK}>
                <PotsView
                  plants={app.plants}
                  potItems={app.potItems}
                  repottings={app.repottings}
                  onSavePotItem={(id, vals) => void app.handleSavePotItem(id, vals)}
                  onDeletePotItem={(id) => void app.handleDeletePotItem(id)}
                  onMarkPotAvailable={(item) =>
                    void app.handleMarkPotAvailable(item)
                  }
                  onSaveRepotting={(id, vals) =>
                    void app.handleSaveRepotting(id, vals)
                  }
                  onDeleteRepotting={(id) => void app.handleDeleteRepotting(id)}
                  onChangeRepottingStatus={(plan, st) =>
                    void app.handleChangeRepottingStatus(plan, st)
                  }
                  onCompleteRepotting={(plan, p) =>
                    void app.handleCompleteRepotting(plan, p)
                  }
                  onNotify={(msg) => showToast(msg)}
                />
              </Suspense>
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
          onClick={() => setActiveTab('today')}
        >
          <span className="nav-icon-wrap">
            <CalendarCheck2 size={20} />
            {app.dueCount > 0 ? (
              <span className="nav-badge">{app.dueCount}</span>
            ) : null}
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
            <Leaf size={20} />
          </span>
          <span>Plantes</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'discover' ? 'active' : ''}`}
          aria-current={activeTab === 'discover' ? 'page' : undefined}
          onClick={() => setActiveTab('discover')}
        >
          <span className="nav-icon-wrap">
            <Sparkles size={20} />
          </span>
          <span>Découvrir</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'origins' ? 'active' : ''}`}
          aria-current={activeTab === 'origins' ? 'page' : undefined}
          onClick={() => setActiveTab('origins')}
        >
          <span className="nav-icon-wrap">
            <Globe2 size={20} />
          </span>
          <span>Origines</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'pots' ? 'active' : ''}`}
          aria-current={activeTab === 'pots' ? 'page' : undefined}
          onClick={() => setActiveTab('pots')}
        >
          <span className="nav-icon-wrap">
            <Package size={20} />
            {potsAttentionCount > 0 ? (
              <span className="nav-badge nav-badge-teal">
                {potsAttentionCount}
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
              setActiveTab('plants')
            }}
            onOpenPots={() => {
              setSelectedPlantId(null)
              setActiveTab('pots')
            }}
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
