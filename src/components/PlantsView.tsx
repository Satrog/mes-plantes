import { MapPin, PawPrint, Search, X } from 'lucide-react'
import {
  Suspense,
  lazy,
  memo,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
} from 'react'
import {
  getArtworkKeyForPlant,
  getCareGuideForPlant,
} from '../data/careGuides'
import type { Plant, PotItem, RepottingPlan } from '../types/models'
import { readCuttings, subscribeCuttings } from '../utils/cuttingsStorage'
import { getTodayParis } from '../utils/dates'
import { getPlantNickname } from '../utils/nicknamesStorage'
import { getHerbierTileStatus } from '../utils/viewHelpers'
import { BotanicalLeafArtwork } from './BotanicalArtwork'
import type { BotanySchoolTopic } from './BotanySchoolTab'
import type { PromoteCuttingPayload } from './CuttingsTab'
import { PlantQuickGauges } from './PlantQuickGauges'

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
  onSoilHumid?: (plant: Plant) => void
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

export const PlantsView = memo(function PlantsView({
  plants,
  today: todayProp,
  photoUrls,
  onSelectPlant,
  onAddPlant,
  onSoilHumid,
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
  const [guidesTopic, setGuidesTopic] = useState<BotanySchoolTopic>('boutures')
  const viewMode = controlledViewMode ?? internalViewMode
  const setViewMode = (mode: PlantsSubView) => {
    if (onViewModeChange) {
      onViewModeChange(mode)
    } else {
      setInternalViewMode(mode)
    }
  }

  const [searchQuery, setSearchQuery] = useState('')
  const deferredSearchQuery = useDeferredValue(searchQuery)
  const [activeCuttingsCount, setActiveCuttingsCount] = useState(
    () => readCuttings().filter((c) => c.stage !== 'potted').length,
  )
  const [failedPhotoUrls, setFailedPhotoUrls] = useState<
    Record<string, boolean>
  >({})

  useEffect(() => {
    return subscribeCuttings(() => {
      setActiveCuttingsCount(
        readCuttings().filter((c) => c.stage !== 'potted').length,
      )
    })
  }, [])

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

  const displayedPlants = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase()
    if (!q) return activePlants

    return activePlants.filter((plant) => {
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
  }, [activePlants, deferredSearchQuery])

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
          <span className="btn-emoji" aria-hidden="true">
            🌿
          </span>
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
          <span className="btn-emoji" aria-hidden="true">
            ✂️
          </span>
          Boutures{activeCuttingsCount > 0 ? ` (${activeCuttingsCount})` : ''}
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
          <span className="btn-emoji" aria-hidden="true">
            🩺
          </span>
          SOS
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
          <span className="btn-emoji" aria-hidden="true">
            🪴
          </span>
          Fournitures{potsAttentionCount > 0 ? ` (${potsAttentionCount})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'light'}
          className={`segmented-btn ${viewMode === 'light' ? 'active' : ''}`}
          title="Tester l’exposition de vos pièces et vérifier l’éclairage de chaque plante"
          onMouseEnter={() => void loadCareAccordions().catch(() => {})}
          onFocus={() => void loadCareAccordions().catch(() => {})}
          onClick={() => setViewMode('light')}
        >
          <span className="btn-emoji" aria-hidden="true">
            ☀️
          </span>
          Lumière
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'school'}
          className={`segmented-btn ${viewMode === 'school' ? 'active' : ''}`}
          title="Tous les guides pédagogiques : boutures, maladies, arrosage, lumière, rempotage et engrais"
          onPointerDown={() => void loadBotanySchoolTab().catch(() => {})}
          onMouseEnter={() => void loadBotanySchoolTab().catch(() => {})}
          onFocus={() => void loadBotanySchoolTab().catch(() => {})}
          onClick={() => setViewMode('school')}
        >
          <span className="btn-emoji" aria-hidden="true">
            🎓
          </span>
          Guides
        </button>
      </div>

      {viewMode === 'cards' ? (
        <>
          <h2 className="sr-only">Fiches des plantes</h2>

          <div className="herbier-controls herbier-controls-simple">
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

            <button
              type="button"
              className="btn btn-primary btn-sm herbier-add-btn"
              title="Ajouter une nouvelle plante à votre herbier"
              onClick={onAddPlant}
            >
              <span className="btn-emoji" aria-hidden="true">
                ➕
              </span>
              Ajouter
            </button>
          </div>

          {displayedPlants.length === 0 ? (
            <div className="empty-state">
              <h3>Aucune plante trouvée</h3>
            </div>
          ) : (
            <div className="botanical-grid">
              {displayedPlants.map((plant) => {
                const tileStatus = getHerbierTileStatus(
                  plant.nextCheckDate,
                  today,
                )
                const photoUrl = plant.photoId
                  ? (photoUrls[plant.photoId] ?? null)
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
          )}

          {archivedPlants.length > 0 ? (
            <details className="herbier-archived-details">
              <summary className="herbier-archived-summary">
                <span>
                  <span className="btn-emoji" aria-hidden="true">
                    📦
                  </span>{' '}
                  Archivées ({archivedPlants.length})
                </span>
              </summary>
              <div className="herbier-archived-list">
                {archivedPlants.map((plant) => (
                  <button
                    key={plant.id}
                    type="button"
                    className="herbier-archived-item"
                    onClick={() => onSelectPlant(plant)}
                  >
                    <span className="herbier-archived-name">
                      {plant.name}
                      {getPlantNickname(plant)
                        ? ` · « ${getPlantNickname(plant)} »`
                        : ''}
                    </span>
                    <span className="herbier-archived-action">
                      Ouvrir / restaurer →
                    </span>
                  </button>
                ))}
              </div>
            </details>
          ) : null}
        </>
      ) : viewMode === 'cuttings' ? (
        <Suspense
          fallback={
            <div className="empty-state" role="status" aria-live="polite">
              <p>Ouverture des boutures…</p>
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
              <p>Ouverture des fournitures…</p>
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
              onSoilHumid={onSoilHumid}
              onOpenGuidesTopic={(topic) => {
                setGuidesTopic(topic)
                setViewMode('school')
              }}
            />
          </Suspense>
        </>
      ) : viewMode === 'light' ? (
        <>
          <h2 className="sr-only">Lumière</h2>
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
              <p>Ouverture des guides…</p>
            </div>
          }
        >
          <BotanySchoolTab initialTopic={guidesTopic} />
        </Suspense>
      )}
    </>
  )
})
