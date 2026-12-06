import {
  Copy,
  LayoutGrid,
  List,
  MapPin,
  PawPrint,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { Suspense, lazy, useMemo, useState } from 'react'
import {
  getArtworkKeyForPlant,
  getCareGuideForPlant,
} from '../data/careGuides'
import type { Plant } from '../types/models'
import { copyToClipboard } from '../utils/clipboard'
import {
  formatNextCheckLabel,
  formatRecapNextCheck,
  getTodayParis,
} from '../utils/dates'
import { getHerbierTileStatus } from '../utils/viewHelpers'
import { BotanicalLeafArtwork } from './BotanicalArtwork'
import { PlantAvatar } from './PlantAvatar'
import { PlantQuickGauges } from './PlantQuickGauges'

const loadCareAccordions = () => import('./CareAccordions')
const CareAccordions = lazy(() =>
  loadCareAccordions().then((m) => ({ default: m.CareAccordions })),
)

export type PlantsSubView = 'cards' | 'recap' | 'guide'

interface PlantsViewProps {
  plants: Plant[]
  photoUrls: Record<string, string>
  onSelectPlant: (plant: Plant) => void
  onAddPlant: () => void
  onNotify: (message: string) => void
  viewMode?: PlantsSubView
  onViewModeChange?: (mode: PlantsSubView) => void
}

type FilterKey =
  | 'active'
  | 'due'
  | 'beginner'
  | 'pet_friendly'
  | 'reservoir'
  | 'archived'
  | `room:${string}`

export function PlantsView({
  plants,
  photoUrls,
  onSelectPlant,
  onAddPlant,
  onNotify,
  viewMode: controlledViewMode,
  onViewModeChange,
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

  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterKey>('active')
  const [failedPhotoUrls, setFailedPhotoUrls] = useState<Record<string, boolean>>(
    {},
  )

  const today = getTodayParis()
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
    const q = searchQuery.trim().toLowerCase()

    return base.filter((plant) => {
      if (effectiveFilter === 'due') {
        if (plant.nextCheckDate && plant.nextCheckDate > today) return false
      } else if (effectiveFilter === 'beginner') {
        if (getCareGuideForPlant(plant).level !== 'Débutant') return false
      } else if (effectiveFilter === 'pet_friendly') {
        if (!getCareGuideForPlant(plant).petFriendly) return false
      } else if (effectiveFilter === 'reservoir') {
        if (plant.wateringMode !== 'reservoir') return false
      } else if (effectiveFilter.startsWith('room:')) {
        const targetRoom = effectiveFilter.slice(5)
        if (plant.location.trim().toLowerCase() !== targetRoom) return false
      }

      if (!q) return true
      const guide = getCareGuideForPlant(plant)
      const haystack = [
        plant.name,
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
  }, [effectiveFilter, activePlants, archivedPlants, searchQuery, today])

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
      <div className="segmented" role="tablist" aria-label="Mode d’affichage">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'cards'}
          className={`segmented-btn ${viewMode === 'cards' ? 'active' : ''}`}
          onClick={() => setViewMode('cards')}
        >
          Fiches ({activePlants.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'recap'}
          className={`segmented-btn ${viewMode === 'recap' ? 'active' : ''}`}
          onClick={() => setViewMode('recap')}
        >
          Récap tableau
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'guide'}
          className={`segmented-btn ${viewMode === 'guide' ? 'active' : ''}`}
          onMouseEnter={() => void loadCareAccordions().catch(() => {})}
          onFocus={() => void loadCareAccordions().catch(() => {})}
          onClick={() => setViewMode('guide')}
        >
          Guide SOS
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
                placeholder="Plante, pièce…"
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
                onClick={() => setActiveFilter('active')}
              >
                Toutes ({activePlants.length})
              </button>
              <button
                type="button"
                className={`filter-pill ${effectiveFilter === 'due' ? 'active' : ''}`}
                aria-pressed={effectiveFilter === 'due'}
                onClick={() => setActiveFilter('due')}
              >
                À vérifier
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

              {(
                [
                  ['beginner', 'Débutant'],
                  ['pet_friendly', 'Pet-friendly'],
                  ['reservoir', 'À réserve'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill ${effectiveFilter === key ? 'active' : ''}`}
                  aria-pressed={effectiveFilter === key}
                  onClick={() => setActiveFilter(key)}
                >
                  {label}
                </button>
              ))}

              {archivedPlants.length > 0 ? (
                <button
                  type="button"
                  className={`filter-pill ${effectiveFilter === 'archived' ? 'active' : ''}`}
                  aria-pressed={effectiveFilter === 'archived'}
                  onClick={() => setActiveFilter('archived')}
                >
                  Archivées ({archivedPlants.length})
                </button>
              ) : null}
            </div>
          </div>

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
      ) : viewMode === 'recap' ? (
        <>
          <h2 className="sr-only">Récapitulatif par emplacement</h2>

          <div className="toolbar-row">
            <p
              style={{
                margin: 0,
                fontSize: 13,
                color: 'var(--text-secondary)',
                flex: 1,
                minWidth: 160,
              }}
            >
              Vue compacte groupée par emplacement pour recopier ou organiser
              votre tableau.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => void handleCopyRecap()}
              disabled={activePlants.length === 0}
            >
              <Copy size={15} aria-hidden="true" />
              Copier le récap
            </button>
          </div>

          {groupedByLocation.length === 0 ? (
            <div className="empty-state">
              <h3>Aucune plante active</h3>
              <p>Ajoutez des plantes pour générer le récapitulatif.</p>
            </div>
          ) : (
            <div className="recap-grid">
              {groupedByLocation.map(([location, group]) => (
                <section key={location} className="recap-group">
                  <h3 className="recap-group-title">{location}</h3>
                  <div className="recap-list">
                    {group.map((plant) => {
                      const nextInfo = formatNextCheckLabel(
                        plant.nextCheckDate,
                        today,
                      )
                      return (
                        <button
                          key={plant.id}
                          type="button"
                          className="recap-row"
                          onClick={() => onSelectPlant(plant)}
                        >
                          <div className="recap-row-head">
                            <span className="recap-plant-name">{plant.name}</span>
                            <span
                              className={`recap-next ${nextInfo.isDue ? 'due' : ''}`}
                            >
                              {formatRecapNextCheck(plant.nextCheckDate, today)}
                            </span>
                          </div>
                          <div className="recap-line-detail">
                            <strong>Lumière :</strong>{' '}
                            {plant.lightNeeds || 'Non renseignée'}
                          </div>
                          <div className="recap-line-detail">
                            <strong>Arrosage :</strong>{' '}
                            {plant.wateringCriteria || 'Non renseigné'}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <h2 className="sr-only">Guide d’entretien et SOS</h2>
          <Suspense
            fallback={
              <div className="empty-state" role="status" aria-live="polite">
                <p>Chargement du guide…</p>
              </div>
            }
          >
            <CareAccordions
              plants={activePlants}
              photoUrls={photoUrls}
              onSelectPlant={onSelectPlant}
            />
          </Suspense>
        </>
      )}
    </>
  )
}
