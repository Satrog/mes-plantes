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
import { useMemo, useState } from 'react'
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
import { BotanicalLeafArtwork } from './BotanicalArtwork'
import { CareAccordions } from './CareAccordions'
import { PlantAvatar } from './PlantAvatar'
import { PlantQuickGauges } from './PlantQuickGauges'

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

  const displayedPlants = useMemo(() => {
    const base = activeFilter === 'archived' ? archivedPlants : activePlants
    const q = searchQuery.trim().toLowerCase()

    return base.filter((plant) => {
      if (activeFilter === 'due') {
        if (plant.nextCheckDate && plant.nextCheckDate > today) return false
      } else if (activeFilter === 'beginner') {
        if (getCareGuideForPlant(plant).level !== 'Débutant') return false
      } else if (activeFilter === 'pet_friendly') {
        if (!getCareGuideForPlant(plant).petFriendly) return false
      } else if (activeFilter === 'reservoir') {
        if (plant.wateringMode !== 'reservoir') return false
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
  }, [activeFilter, activePlants, archivedPlants, searchQuery, today])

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
          onClick={() => setViewMode('guide')}
        >
          Guide SOS
        </button>
      </div>

      {viewMode === 'cards' ? (
        <>
          <h2 className="sr-only">Fiches des plantes</h2>

          {/* Pill search bar inspired by Plantes Pour Tous, filtering live in place */}
          <div className="search-pill-wrap">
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
              placeholder="Trouver une plante, une pièce…"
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

          {/* Horizontal scrollable filter pills on mobile + density toggle + Add button */}
          <div className="toolbar-row">
            <div
              className="filter-row"
              style={{ flex: 1, minWidth: 0, maxWidth: '100%' }}
              role="group"
              aria-label="Filtrer les plantes"
            >
              {(
                [
                  ['active', `Toutes (${activePlants.length})`],
                  ['due', 'À vérifier'],
                  ['beginner', 'Débutant'],
                  ['pet_friendly', 'Pet-friendly'],
                  ['reservoir', 'À réserve'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill ${activeFilter === key ? 'active' : ''}`}
                  aria-pressed={activeFilter === key}
                  onClick={() => setActiveFilter(key)}
                >
                  {label}
                </button>
              ))}
              {archivedPlants.length > 0 ? (
                <button
                  type="button"
                  className={`filter-pill ${activeFilter === 'archived' ? 'active' : ''}`}
                  aria-pressed={activeFilter === 'archived'}
                  onClick={() => setActiveFilter('archived')}
                >
                  Archivées ({archivedPlants.length})
                </button>
              ) : null}
            </div>
          </div>

          <div className="toolbar-row">
            <div className="density-toggle" role="group" aria-label="Disposition">
              <button
                type="button"
                className={`density-btn ${layoutMode === 'grid' ? 'active' : ''}`}
                aria-pressed={layoutMode === 'grid'}
                onClick={() => setLayoutMode('grid')}
                aria-label="Affichage grille botanique"
                title="Grille botanique"
              >
                <LayoutGrid size={16} aria-hidden="true" />
                <span>Herbier</span>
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
                <span>Liste</span>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onAddPlant}
            >
              <Plus size={15} aria-hidden="true" />
              Ajouter
            </button>
          </div>

          {displayedPlants.length === 0 ? (
            <div className="empty-state">
              <h3>Aucune plante trouvée</h3>
              <p>
                {searchQuery || activeFilter !== 'active'
                  ? 'Essayez un autre filtre ou effacez la recherche.'
                  : 'Ajoutez une plante pour suivre ses vérifications et son pot.'}
              </p>
            </div>
          ) : layoutMode === 'grid' ? (
            /* Airy 2-column botanical gallery inspired by Plantes Pour Tous */
            <div className="botanical-grid">
              {displayedPlants.map((plant) => {
                const status = formatNextCheckLabel(plant.nextCheckDate, today)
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
                    className={`botanical-tile ${status.isDue ? 'due' : ''}`}
                    onClick={() => onSelectPlant(plant)}
                  >
                    <div className="botanical-tile-stage">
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
                        className={`tile-status-dot ${status.isDue ? 'due' : 'ok'}`}
                        title={status.label}
                      />
                    </div>
                    <div className="botanical-tile-name">{plant.name}</div>
                    {plant.botanicalName ? (
                      <div className="botanical-tile-latin">
                        {plant.botanicalName}
                      </div>
                    ) : null}
                    <div className="botanical-tile-meta">
                      <span>{plant.location || 'À placer'}</span>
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
                      className={`botanical-tile-pill ${status.isDue ? 'due' : ''}`}
                    >
                      {formatRecapNextCheck(plant.nextCheckDate, today)}
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="cards-grid">
              {displayedPlants.map((plant) => {
                const status = formatNextCheckLabel(plant.nextCheckDate, today)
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
                            className={`chip ${status.isDue ? 'chip-due' : 'chip-green'}`}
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
          <CareAccordions plants={activePlants} />
        </>
      )}
    </>
  )
}
