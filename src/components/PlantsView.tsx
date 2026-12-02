import { Copy, MapPin, Plus, Sun } from 'lucide-react'
import { useState } from 'react'
import type { Plant } from '../types/models'
import { copyToClipboard } from '../utils/clipboard'
import {
  formatNextCheckLabel,
  formatRecapNextCheck,
  getTodayParis,
} from '../utils/dates'
import { PlantAvatar } from './PlantAvatar'

interface PlantsViewProps {
  plants: Plant[]
  photoUrls: Record<string, string>
  onSelectPlant: (plant: Plant) => void
  onAddPlant: () => void
  onNotify: (message: string) => void
}

export function PlantsView({
  plants,
  photoUrls,
  onSelectPlant,
  onAddPlant,
  onNotify,
}: PlantsViewProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'recap'>('cards')
  const [showArchived, setShowArchived] = useState(false)

  const today = getTodayParis()
  const activePlants = plants
    .filter((p) => !p.archived)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  const archivedPlants = plants
    .filter((p) => p.archived)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

  const displayedPlants = showArchived ? archivedPlants : activePlants

  // Group active plants by location for the compact recap view
  const groupedByLocation = (() => {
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
  })()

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
      </div>

      {viewMode === 'cards' ? (
        <>
          <div className="toolbar-row">
            <div className="filter-row">
              <button
                type="button"
                className={`filter-pill ${!showArchived ? 'active' : ''}`}
                onClick={() => setShowArchived(false)}
              >
                Actives ({activePlants.length})
              </button>
              {archivedPlants.length > 0 ? (
                <button
                  type="button"
                  className={`filter-pill ${showArchived ? 'active' : ''}`}
                  onClick={() => setShowArchived(true)}
                >
                  Archivées ({archivedPlants.length})
                </button>
              ) : null}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onAddPlant}
            >
              <Plus size={15} />
              Ajouter
            </button>
          </div>

          {displayedPlants.length === 0 ? (
            <div className="empty-state">
              <h3>
                {showArchived
                  ? 'Aucune plante archivée'
                  : 'Aucune plante enregistrée'}
              </h3>
              <p>
                {showArchived
                  ? 'Les plantes archivées apparaîtront ici.'
                  : 'Ajoutez une plante pour suivre ses vérifications et son pot.'}
              </p>
            </div>
          ) : (
            <div className="section-block">
              {displayedPlants.map((plant) => {
                const status = formatNextCheckLabel(plant.nextCheckDate, today)
                const photoUrl = plant.photoId
                  ? photoUrls[plant.photoId] ?? null
                  : null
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
                        size={60}
                      />
                      <div className="plant-info">
                        <h3 className="plant-name">{plant.name}</h3>
                        {plant.botanicalName ? (
                          <p className="plant-botanical">{plant.botanicalName}</p>
                        ) : null}
                        <div className="meta-row">
                          <span
                            className={`chip ${plant.location ? '' : 'chip-muted'}`}
                          >
                            <MapPin size={12} />
                            {plant.location || 'Emplacement à définir'}
                          </span>
                          <span
                            className={`chip ${status.isDue ? 'chip-due' : 'chip-green'}`}
                          >
                            {status.label}
                          </span>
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
                              <Sun size={13} />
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
      ) : (
        <>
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
              <Copy size={15} />
              Copier le récap
            </button>
          </div>

          {groupedByLocation.length === 0 ? (
            <div className="empty-state">
              <h3>Aucune plante active</h3>
              <p>Ajoutez des plantes pour générer le récapitulatif.</p>
            </div>
          ) : (
            groupedByLocation.map(([location, group]) => (
              <section key={location} className="recap-group">
                <h3 className="recap-group-title">{location}</h3>
                <div className="recap-list">
                  {group.map((plant) => {
                    const nextInfo = formatNextCheckLabel(
                      plant.nextCheckDate,
                      today,
                    )
                    return (
                      <div
                        key={plant.id}
                        className="recap-row"
                        onClick={() => onSelectPlant(plant)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            onSelectPlant(plant)
                          }
                        }}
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
                      </div>
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </>
      )}
    </>
  )
}
