import {
  Copy,
  Home,
  LayoutGrid,
  List,
  MapPin,
  PawPrint,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react'
import {
  Suspense,
  lazy,
  memo,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  getArtworkKeyForPlant,
  getCareGuideForPlant,
} from '../data/careGuides'
import type { Plant, PotItem, RepottingPlan } from '../types/models'
import { copyToClipboard } from '../utils/clipboard'
import { readCuttings, subscribeCuttings } from '../utils/cuttingsStorage'
import {
  formatNextCheckLabel,
  formatRecapNextCheck,
  getTodayParis,
} from '../utils/dates'
import { getPlantNickname } from '../utils/nicknamesStorage'
import {
  getLightSourceMeta,
  readRoomSpots,
  subscribeRoomSpots,
} from '../utils/roomsStorage'
import { getHerbierTileStatus } from '../utils/viewHelpers'
import { BotanicalLeafArtwork } from './BotanicalArtwork'
import type { PromoteCuttingPayload } from './CuttingsTab'
import { PlantAvatar } from './PlantAvatar'
import { PlantQuickGauges } from './PlantQuickGauges'
import type { ComponentProps } from 'react'

type PotsViewProps = ComponentProps<typeof import('./PotsView').PotsView>

const loadCareAccordions = () => import('./CareAccordions')
const CareAccordions = lazy(() =>
  loadCareAccordions().then((m) => ({ default: m.CareAccordions })),
)
const loadCuttingsTab = () => import('./CuttingsTab')
const CuttingsTab = lazy(() =>
  loadCuttingsTab().then((m) => ({ default: m.CuttingsTab })),
)
const loadBotanySchoolTab = () => import('./BotanySchoolTab')
const BotanySchoolTab = lazy(() =>
  loadBotanySchoolTab().then((m) => ({ default: m.BotanySchoolTab })),
)
const loadPotsView = () => import('./PotsView')
const PotsView = lazy(() =>
  loadPotsView().then((m) => ({ default: m.PotsView })),
)
const loadRoomsManagerModal = () => import('./RoomsManagerModal')
const RoomsManagerModal = lazy(() =>
  loadRoomsManagerModal().then((m) => ({ default: m.RoomsManagerModal })),
)

export type PlantsSubView =
  | 'cards'
  | 'cuttings'
  | 'pots'
  | 'sos'
  | 'light'
  | 'school'

interface PlantsViewProps {
  plants: Plant[]
  today?: string
  photoUrls: Record<string, string>
  onSelectPlant: (plant: Plant) => void
  onAddPlant: () => void
  onNotify: (message: string) => void
  viewMode?: PlantsSubView
  onViewModeChange?: (mode: PlantsSubView) => void
  initialCuttingMotherId?: string | null
  onClearInitialCuttingMother?: () => void
  initialDiagnosticPlantId?: string | null
  onPromoteCuttingToPlant?: (
    payload: PromoteCuttingPayload,
  ) => void | Promise<void>
  potItems?: PotItem[]
  repottings?: RepottingPlan[]
  potsAttentionCount?: number
  onSavePotItem?: PotsViewProps['onSavePotItem']
  onDeletePotItem?: PotsViewProps['onDeletePotItem']
  onMarkPotAvailable?: PotsViewProps['onMarkPotAvailable']
  onSaveRepotting?: PotsViewProps['onSaveRepotting']
  onDeleteRepotting?: PotsViewProps['onDeleteRepotting']
  onChangeRepottingStatus?: PotsViewProps['onChangeRepottingStatus']
  onCompleteRepotting?: PotsViewProps['onCompleteRepotting']
}

type FilterKey = 'active' | 'archived' | `room:${string}`

export const PlantsView = memo(function PlantsView({
  plants,
  today: todayProp,
  photoUrls,
  onSelectPlant,
  onAddPlant,
  onNotify,
  viewMode: controlledViewMode,
  onViewModeChange,
  initialCuttingMotherId,
  onClearInitialCuttingMother,
  initialDiagnosticPlantId,
  onPromoteCuttingToPlant,
  potItems = [],
  repottings = [],
  potsAttentionCount = 0,
  onSavePotItem,
  onDeletePotItem,
  onMarkPotAvailable,
  onSaveRepotting,
  onDeleteRepotting,
  onChangeRepottingStatus,
  onCompleteRepotting,
}: PlantsViewProps) {
  const [internalViewMode, setInternalViewMode] =
    useState<PlantsSubView>('cards')
  const viewMode = controlledViewMode ?? internalViewMode
  const setViewMode = (mode: PlantsSubView) => {
    if (onViewModeChange) {
      onViewModeChange(mode)
    } else {
      setInternalViewMode(mode)
    }
  }

  const [layoutMode, setLayoutMode] = useState<'grid' | 'rooms' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const deferredSearchQuery = useDeferredValue(searchQuery)
  const [activeFilter, setActiveFilter] = useState<FilterKey>('active')
  const [roomsOpen, setRoomsOpen] = useState(false)
  const [roomSpots, setRoomSpots] = useState(() => readRoomSpots())
  const [activeCuttingsCount, setActiveCuttingsCount] = useState(
    () => readCuttings().filter((c) => c.stage !== 'potted').length,
  )

  useEffect(() => {
    return subscribeCuttings(() => {
      setActiveCuttingsCount(
        readCuttings().filter((c) => c.stage !== 'potted').length,
      )
    })
  }, [])

  useEffect(() => {
    return subscribeRoomSpots(() => {
      setRoomSpots(readRoomSpots())
    })
  }, [])
  const [failedPhotoUrls, setFailedPhotoUrls] = useState<Record<string, boolean>>(
    {},
  )

  const today = todayProp ?? getTodayParis()
  const activePlants = useMemo(
    () =>
      plants
        .filter((p) => !p.archived)
        .sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [plants],
  )
  const archivedPlants = useMemo(
    () =>
      plants
        .filter((p) => p.archived)
        .sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [plants],
  )

  const roomFilters = useMemo(() => {
    const map = new Map<string, { normalized: string; label: string; count: number }>()
    for (const plant of activePlants) {
      const trimmed = plant.location.trim()
      if (!trimmed) continue
      const normalized = trimmed.toLowerCase()
      const existing = map.get(normalized)
      if (existing) {
        existing.count += 1
      } else {
        map.set(normalized, { normalized, label: trimmed, count: 1 })
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.label.localeCompare(b.label, 'fr'),
    )
  }, [activePlants])

  const effectiveFilter: FilterKey = useMemo(() => {
    if (activeFilter === 'archived' && archivedPlants.length === 0) {
      return 'active'
    }
    if (activeFilter.startsWith('room:')) {
      const targetRoom = activeFilter.slice(5)
      if (!roomFilters.some((r) => r.normalized === targetRoom)) {
        return 'active'
      }
    }
    return activeFilter
  }, [activeFilter, archivedPlants.length, roomFilters])

  const displayedPlants = useMemo(() => {
    const base = effectiveFilter === 'archived' ? archivedPlants : activePlants
    const q = deferredSearchQuery.trim().toLowerCase()

    return base.filter((plant) => {
      if (effectiveFilter.startsWith('room:')) {
        const targetRoom = effectiveFilter.slice(5)
        if (plant.location.trim().toLowerCase() !== targetRoom) return false
      }

      if (!q) return true
      const guide = getCareGuideForPlant(plant)
      const haystack = [
        plant.name,
        getPlantNickname(plant),
        plant.botanicalName,
        plant.location,
        plant.lightNeeds,
        plant.wateringCriteria,
        guide.family,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [effectiveFilter, activePlants, archivedPlants, deferredSearchQuery])

  const groupedByLocation = useMemo(() => {
    const map = new Map<string, Plant[]>()
    for (const plant of activePlants) {
      const key = plant.location.trim() || 'Emplacement à définir'
      const list = map.get(key) ?? []
      list.push(plant)
      map.set(key, list)
    }
    return Array.from(map.entries()).sort(([locA], [locB]) => {
      if (locA === 'Emplacement à définir') return 1
      if (locB === 'Emplacement à définir') return -1
      return locA.localeCompare(locB, 'fr')
    })
  }, [activePlants])

  const handleCopyRecap = async () => {
    const lines: string[] = ['MES PLANTES — RÉCAP POUR LE TABLEAU', '']
    for (const [location, group] of groupedByLocation) {
      lines.push(`📍 ${location}`)
      for (const plant of group) {
        const nextCheck = formatRecapNextCheck(plant.nextCheckDate, today)
        const light = plant.lightNeeds || 'Lumière non renseignée'
        const criteria = plant.wateringCriteria || 'Critère non renseigné'
        lines.push(
          `- ${plant.name} | Lumière : ${light} | Arrosage : ${criteria} | Prochaine vérif. : ${nextCheck}`,
        )
      }
      lines.push('')
    }

    const ok = await copyToClipboard(lines.join('\n').trim())
    onNotify(
      ok
        ? 'Récap copié dans le presse-papiers.'
        : 'Impossible de copier automatiquement.',
    )
  }

  return (
    <>
      <div
        className="segmented segmented-wrap"
        role="tablist"
        aria-label="Mode d’affichage"
      >
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'cards'}
          className={`segmented-btn ${viewMode === 'cards' ? 'active' : ''}`}
          title="Afficher la collection de toutes vos plantes"
          onClick={() => setViewMode('cards')}
        >
          Herbier ({activePlants.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'cuttings'}
          className={`segmented-btn ${viewMode === 'cuttings' ? 'active' : ''}`}
          title="Suivre vos boutures en cours jusqu’à l’empotage"
          onPointerDown={() => void loadCuttingsTab().catch(() => {})}
          onMouseEnter={() => void loadCuttingsTab().catch(() => {})}
          onFocus={() => void loadCuttingsTab().catch(() => {})}
          onClick={() => setViewMode('cuttings')}
        >
          Boutures{activeCuttingsCount > 0 ? ` (${activeCuttingsCount})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'pots'}
          className={`segmented-btn ${viewMode === 'pots' ? 'active' : ''}`}
          title="Suivre vos rempotages, votre stock de pots et vos achats"
          onPointerDown={() => void loadPotsView().catch(() => {})}
          onMouseEnter={() => void loadPotsView().catch(() => {})}
          onFocus={() => void loadPotsView().catch(() => {})}
          onClick={() => setViewMode('pots')}
        >
          Atelier{potsAttentionCount > 0 ? ` (${potsAttentionCount})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'sos'}
          className={`segmented-btn ${viewMode === 'sos' ? 'active' : ''}`}
          title="Diagnostiquer un symptôme sur une plante en difficulté"
          onMouseEnter={() => void loadCareAccordions().catch(() => {})}
          onFocus={() => void loadCareAccordions().catch(() => {})}
          onClick={() => setViewMode('sos')}
        >
          SOS
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'light'}
          className={`segmented-btn ${viewMode === 'light' ? 'active' : ''}`}
          title="Tester l’exposition de vos pièces et placer chaque plante à la bonne lumière"
          onMouseEnter={() => void loadCareAccordions().catch(() => {})}
          onFocus={() => void loadCareAccordions().catch(() => {})}
          onClick={() => setViewMode('light')}
        >
          Placement & Lumière
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'school'}
          className={`segmented-btn ${viewMode === 'school' ? 'active' : ''}`}
          title="Tous les guides pédagogiques : boutures, maladies & nuisibles, arrosage & climat Paris"
          onPointerDown={() => void loadBotanySchoolTab().catch(() => {})}
          onMouseEnter={() => void loadBotanySchoolTab().catch(() => {})}
          onFocus={() => void loadBotanySchoolTab().catch(() => {})}
          onClick={() => setViewMode('school')}
        >
          École de Botanique
        </button>
      </div>

      {viewMode === 'cards' ? (
        <>
          <h2 className="sr-only">Fiches des plantes</h2>

          {/* Compact unified herbarium toolbar: search + density toggle + Add + 1-tap room/tag filters */}
          <div className="herbier-controls">
            <div className="search-pill-wrap herbier-search">
              <Search
                size={17}
                className="search-pill-icon"
                aria-hidden="true"
              />
              <input
                type="search"
                className="search-pill-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Monstera, salon, lumière…"
                aria-label="Rechercher une plante"
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="search-pill-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div
              className="density-toggle herbier-density"
              role="group"
              aria-label="Disposition"
            >
              <button
                type="button"
                className={`density-btn ${layoutMode === 'grid' ? 'active' : ''}`}
                aria-pressed={layoutMode === 'grid'}
                onClick={() => setLayoutMode('grid')}
                aria-label="Affichage grille botanique"
                title="Grille herbier"
              >
                <LayoutGrid size={16} aria-hidden="true" />
                <span className="density-label">Herbier</span>
              </button>
              <button
                type="button"
                className={`density-btn ${layoutMode === 'rooms' ? 'active' : ''}`}
                aria-pressed={layoutMode === 'rooms'}
                onClick={() => setLayoutMode('rooms')}
                aria-label="Affichage par pièce"
                title="Regrouper par pièce"
              >
                <Home size={16} aria-hidden="true" />
                <span className="density-label">Par pièce</span>
              </button>
              <button
                type="button"
                className={`density-btn ${layoutMode === 'list' ? 'active' : ''}`}
                aria-pressed={layoutMode === 'list'}
                onClick={() => setLayoutMode('list')}
                aria-label="Affichage liste détaillée"
                title="Liste détaillée"
              >
                <List size={16} aria-hidden="true" />
                <span className="density-label">Liste</span>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-sm herbier-add-btn"
              title="Ajouter une nouvelle plante à votre herbier"
              onClick={onAddPlant}
            >
              <Plus size={15} aria-hidden="true" />
              Ajouter
            </button>

            <div
              className="filter-row herbier-filters"
              role="group"
              aria-label="Filtrer les plantes"
            >
              <button
                type="button"
                className={`filter-pill ${effectiveFilter === 'active' ? 'active' : ''}`}
                aria-pressed={effectiveFilter === 'active'}
                title="Afficher toutes les plantes actives de votre herbier"
                onClick={() => setActiveFilter('active')}
              >
                Toutes ({activePlants.length})
              </button>

              {roomFilters.map((room) => {
                const roomKey: FilterKey = `room:${room.normalized}`
                const isSelected = effectiveFilter === roomKey
                return (
                  <button
                    key={roomKey}
                    type="button"
                    className={`filter-pill filter-pill-room ${isSelected ? 'active' : ''}`}
                    aria-pressed={isSelected}
                    title={`Afficher uniquement les plantes dans ${room.label}`}
                    onClick={() =>
                      setActiveFilter((prev) =>
                        prev === roomKey ? 'active' : roomKey,
                      )
                    }
                  >
                    <MapPin size={13} aria-hidden="true" />
                    <span>{room.label}</span>
                    <span className="filter-pill-count">{room.count}</span>
                  </button>
                )
              })}

              {archivedPlants.length > 0 ? (
                <button
                  type="button"
                  className={`filter-pill ${effectiveFilter === 'archived' ? 'active' : ''}`}
                  aria-pressed={effectiveFilter === 'archived'}
                  title="Afficher les plantes archivées"
                  onClick={() => setActiveFilter('archived')}
                >
                  Archivées ({archivedPlants.length})
                </button>
              ) : null}

              <button
                type="button"
                className="filter-pill filter-pill-room"
                onPointerDown={() => void loadRoomsManagerModal().catch(() => {})}
                onClick={() => setRoomsOpen(true)}
                aria-label="Gérer les pièces de mon appartement et leur lumière"
                title="Créer les pièces de votre appartement et indiquer leur exposition (fenêtre ou lampe LED)"
              >
                <Home size={13} aria-hidden="true" />
                Mes pièces
              </button>

              {activePlants.length > 0 ? (
                <button
                  type="button"
                  className="filter-pill"
                  title="Copier un résumé texte de toutes vos plantes dans le presse-papiers"
                  onClick={() => void handleCopyRecap()}
                >
                  <Copy size={13} aria-hidden="true" />
                  Copier le mémo
                </button>
              ) : null}
            </div>
          </div>

          {roomsOpen ? (
            <Suspense fallback={null}>
              <RoomsManagerModal
                open
                plants={plants}
                onClose={() => setRoomsOpen(false)}
                onNotify={onNotify}
              />
            </Suspense>
          ) : null}

          {displayedPlants.length === 0 ? (
            <div className="empty-state">
              <h3>Aucune plante trouvée</h3>
              <p>
                {searchQuery || effectiveFilter !== 'active'
                  ? 'Essayez un autre filtre ou effacez la recherche.'
                  : 'Ajoutez une plante pour suivre ses vérifications et son pot.'}
              </p>
            </div>
          ) : layoutMode === 'grid' ? (
            /* Airy 2→4 column botanical gallery with 3 scannable watering states */
            <div className="botanical-grid">
              {displayedPlants.map((plant) => {
                const tileStatus = getHerbierTileStatus(
                  plant.nextCheckDate,
                  today,
                )
                const photoUrl = plant.photoId
                  ? photoUrls[plant.photoId] ?? null
                  : null
                const showPhoto = Boolean(photoUrl && !failedPhotoUrls[photoUrl])
                const artwork = getArtworkKeyForPlant(plant)
                const guide = getCareGuideForPlant(plant)

                return (
                  <button
                    key={plant.id}
                    type="button"
                    data-tile-state={tileStatus.state}
                    className={`botanical-tile state-${tileStatus.state} ${tileStatus.state === 'due' ? 'due' : ''}`}
                    onClick={() => onSelectPlant(plant)}
                  >
                    <div
                      className={`botanical-tile-stage state-${tileStatus.state}`}
                    >
                      {showPhoto && photoUrl ? (
                        <img
                          src={photoUrl}
                          alt={plant.name}
                          className="botanical-tile-photo"
                          loading="lazy"
                          onError={() =>
                            setFailedPhotoUrls((prev) => ({
                              ...prev,
                              [photoUrl]: true,
                            }))
                          }
                        />
                      ) : (
                        <BotanicalLeafArtwork kind={artwork} size={88} />
                      )}
                      <span
                        className={`tile-status-dot ${
                          tileStatus.state === 'due'
                            ? 'due'
                            : tileStatus.state === 'week'
                              ? 'week'
                              : 'ok'
                        }`}
                        title={tileStatus.dotTitle}
                      />
                    </div>
                    <div className="botanical-tile-name">{plant.name}</div>
                    {getPlantNickname(plant) ? (
                      <div className="botanical-tile-nickname">
                        « {getPlantNickname(plant)} »
                      </div>
                    ) : null}
                    {plant.botanicalName ? (
                      <div className="botanical-tile-latin">
                        {plant.botanicalName}
                      </div>
                    ) : null}
                    <div className="botanical-tile-meta">
                      <span className="botanical-tile-room">
                        <MapPin size={11} aria-hidden="true" />
                        <span className="botanical-tile-room-text">
                          {plant.location || 'À placer'}
                        </span>
                      </span>
                      {guide.petFriendly ? (
                        <span
                          className="tile-pet-icon"
                          title="Pet-friendly"
                          aria-label="Pet-friendly"
                        >
                          <PawPrint size={11} aria-hidden="true" />
                        </span>
                      ) : null}
                    </div>
                    <PlantQuickGauges plant={plant} variant="micro" />
                    <div
                      className={`botanical-tile-pill ${
                        tileStatus.state === 'due'
                          ? 'due'
                          : tileStatus.state === 'week'
                            ? 'week'
                            : 'calm'
                      }`}
                    >
                      {tileStatus.pillLabel}
                    </div>
                  </button>
                )
              })}
            </div>
          ) : layoutMode === 'rooms' ? (
            <div className="herbier-rooms-stack">
              {(() => {
                const roomSpotMap = new Map(
                  roomSpots.map((s) => [s.name.trim().toLowerCase(), s]),
                )
                const groups = new Map<
                  string,
                  { label: string; plants: Plant[] }
                >()
                for (const plant of displayedPlants) {
                  const rawLoc = plant.location.trim()
                  const key = rawLoc ? rawLoc.toLowerCase() : '__unassigned__'
                  const existing = groups.get(key)
                  if (existing) {
                    existing.plants.push(plant)
                  } else {
                    groups.set(key, {
                      label: rawLoc || 'Sans pièce attribuée',
                      plants: [plant],
                    })
                  }
                }
                const ordered = Array.from(groups.entries()).sort(([aK, a], [bK, b]) => {
                  if (aK === '__unassigned__') return 1
                  if (bK === '__unassigned__') return -1
                  return a.label.localeCompare(b.label, 'fr')
                })

                return ordered.map(([key, group]) => {
                  const matchedSpot = roomSpotMap.get(key)
                  const lightMeta = matchedSpot
                    ? getLightSourceMeta(matchedSpot.lightSource)
                    : null

                  return (
                    <section
                      key={key}
                      className="herbier-room-group"
                      aria-label={`Pièce ${group.label}`}
                    >
                      <div className="herbier-room-header">
                        <div className="herbier-room-title-row">
                          <MapPin size={15} aria-hidden="true" />
                          <h3 className="herbier-room-title">{group.label}</h3>
                          <span className="count-pill">
                            {group.plants.length}
                          </span>
                        </div>
                        {lightMeta ? (
                          <span className="chip chip-teal">
                            <Sun size={11} aria-hidden="true" />
                            {lightMeta.shortLabel}
                            {matchedSpot?.distanceNote
                              ? ` · ${matchedSpot.distanceNote}`
                              : ''}
                          </span>
                        ) : null}
                      </div>

                      <div className="botanical-grid">
                        {group.plants.map((plant) => {
                          const tileStatus = getHerbierTileStatus(
                            plant.nextCheckDate,
                            today,
                          )
                          const photoUrl = plant.photoId
                            ? photoUrls[plant.photoId] ?? null
                            : null
                          const showPhoto = Boolean(
                            photoUrl && !failedPhotoUrls[photoUrl],
                          )
                          const artwork = getArtworkKeyForPlant(plant)
                          const guide = getCareGuideForPlant(plant)

                          return (
                            <button
                              key={plant.id}
                              type="button"
                              data-tile-state={tileStatus.state}
                              className={`botanical-tile state-${tileStatus.state} ${tileStatus.state === 'due' ? 'due' : ''}`}
                              onClick={() => onSelectPlant(plant)}
                            >
                              <div
                                className={`botanical-tile-stage state-${tileStatus.state}`}
                              >
                                {showPhoto && photoUrl ? (
                                  <img
                                    src={photoUrl}
                                    alt={plant.name}
                                    className="botanical-tile-photo"
                                    loading="lazy"
                                    onError={() =>
                                      setFailedPhotoUrls((prev) => ({
                                        ...prev,
                                        [photoUrl]: true,
                                      }))
                                    }
                                  />
                                ) : (
                                  <BotanicalLeafArtwork
                                    kind={artwork}
                                    size={88}
                                  />
                                )}
                                <span
                                  className={`tile-status-dot ${
                                    tileStatus.state === 'due'
                                      ? 'due'
                                      : tileStatus.state === 'week'
                                        ? 'week'
                                        : 'ok'
                                  }`}
                                  aria-hidden="true"
                                />
                              </div>
                              <div className="botanical-tile-name">
                                {plant.name}
                              </div>
                              {plant.botanicalName ? (
                                <div className="botanical-tile-latin">
                                  {plant.botanicalName}
                                </div>
                              ) : null}
                              <div className="botanical-tile-meta">
                                <span className="botanical-tile-room">
                                  <MapPin size={11} aria-hidden="true" />
                                  <span className="botanical-tile-room-text">
                                    {plant.location || 'À placer'}
                                  </span>
                                </span>
                                {guide.petFriendly ? (
                                  <span
                                    className="tile-pet-icon"
                                    title="Pet-friendly"
                                    aria-label="Pet-friendly"
                                  >
                                    <PawPrint size={11} aria-hidden="true" />
                                  </span>
                                ) : null}
                              </div>
                              <PlantQuickGauges plant={plant} variant="micro" />
                              <div
                                className={`botanical-tile-pill ${
                                  tileStatus.state === 'due'
                                    ? 'due'
                                    : tileStatus.state === 'week'
                                      ? 'week'
                                      : 'calm'
                                }`}
                              >
                                {tileStatus.pillLabel}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </section>
                  )
                })
              })()}
            </div>
          ) : (
            <div className="cards-grid">
              {displayedPlants.map((plant) => {
                const status = formatNextCheckLabel(plant.nextCheckDate, today)
                const tileStatus = getHerbierTileStatus(
                  plant.nextCheckDate,
                  today,
                )
                const photoUrl = plant.photoId
                  ? photoUrls[plant.photoId] ?? null
                  : null
                const artwork = getArtworkKeyForPlant(plant)
                const guide = getCareGuideForPlant(plant)

                return (
                  <article key={plant.id} className="card">
                    <button
                      type="button"
                      className="plant-card-trigger"
                      onClick={() => onSelectPlant(plant)}
                    >
                      <PlantAvatar
                        photoUrl={photoUrl}
                        name={plant.name}
                        artwork={artwork}
                        size={60}
                      />
                      <div className="plant-info">
                        <h3 className="plant-name">{plant.name}</h3>
                        {plant.botanicalName ? (
                          <p className="plant-botanical">
                            {plant.botanicalName}
                          </p>
                        ) : null}
                        <div className="meta-row">
                          <span
                            className={`chip ${plant.location ? '' : 'chip-muted'}`}
                          >
                            <MapPin size={12} aria-hidden="true" />
                            {plant.location || 'Emplacement à définir'}
                          </span>
                          <span
                            className={`chip ${
                              tileStatus.state === 'due'
                                ? 'chip-due'
                                : tileStatus.state === 'week'
                                  ? 'chip-week'
                                  : 'chip-green'
                            }`}
                          >
                            {status.label}
                          </span>
                          {guide.petFriendly ? (
                            <span className="chip chip-green">
                              <PawPrint size={11} aria-hidden="true" />
                              Pet-friendly
                            </span>
                          ) : null}
                          {plant.wateringMode === 'reservoir' ? (
                            <span className="chip chip-teal">Pot à réserve</span>
                          ) : null}
                          <span className="chip">
                            {plant.potDiameterCm != null
                              ? `Ø ${plant.potDiameterCm} cm`
                              : 'Pot à mesurer'}
                          </span>
                        </div>
                        {plant.lightNeeds ? (
                          <p className="last-watered-line">
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                              }}
                            >
                              <Sun size={13} aria-hidden="true" />
                              {plant.lightNeeds}
                            </span>
                          </p>
                        ) : null}
                      </div>
                    </button>
                  </article>
                )
              })}
            </div>
          )}
        </>
      ) : viewMode === 'cuttings' ? (
        <Suspense
          fallback={
            <div className="empty-state" role="status" aria-live="polite">
              <p>Ouverture de l’atelier boutures…</p>
            </div>
          }
        >
          <CuttingsTab
            plants={plants}
            today={today}
            initialMotherPlantId={initialCuttingMotherId}
            onClearInitialMother={onClearInitialCuttingMother}
            onPromoteCuttingToPlant={onPromoteCuttingToPlant}
            onNotify={onNotify}
          />
        </Suspense>
      ) : viewMode === 'pots' ? (
        <Suspense
          fallback={
            <div className="empty-state" role="status" aria-live="polite">
              <p>Ouverture de l’atelier pots &amp; rempotages…</p>
            </div>
          }
        >
          <PotsView
            plants={plants}
            potItems={potItems}
            repottings={repottings}
            onSavePotItem={onSavePotItem ?? (() => {})}
            onDeletePotItem={onDeletePotItem ?? (() => {})}
            onMarkPotAvailable={onMarkPotAvailable ?? (() => {})}
            onSaveRepotting={onSaveRepotting ?? (() => {})}
            onDeleteRepotting={onDeleteRepotting ?? (() => {})}
            onChangeRepottingStatus={onChangeRepottingStatus ?? (() => {})}
            onCompleteRepotting={onCompleteRepotting ?? (() => {})}
            onNotify={onNotify}
          />
        </Suspense>
      ) : viewMode === 'sos' ? (
        <>
          <h2 className="sr-only">Diagnostic SOS</h2>
          <Suspense
            fallback={
              <div className="empty-state" role="status" aria-live="polite">
                <p>Chargement du diagnostic SOS…</p>
              </div>
            }
          >
            <CareAccordions
              mode="sos"
              plants={activePlants}
              photoUrls={photoUrls}
              initialDiagnosticPlantId={initialDiagnosticPlantId}
              onSelectPlant={onSelectPlant}
            />
          </Suspense>
        </>
      ) : viewMode === 'light' ? (
        <>
          <h2 className="sr-only">Placement et lumière</h2>
          <Suspense
            fallback={
              <div className="empty-state" role="status" aria-live="polite">
                <p>Chargement de l’assistant lumière…</p>
              </div>
            }
          >
            <CareAccordions
              mode="light"
              plants={activePlants}
              photoUrls={photoUrls}
              onSelectPlant={onSelectPlant}
            />
          </Suspense>
        </>
      ) : (
        <Suspense
          fallback={
            <div className="empty-state" role="status" aria-live="polite">
              <p>Ouverture de l’École de Botanique…</p>
            </div>
          }
        >
          <BotanySchoolTab />
        </Suspense>
      )}
    </>
  )
})
