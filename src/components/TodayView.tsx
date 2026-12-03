import {
  CheckCircle2,
  Droplets,
  GlassWater,
  MapPin,
  Sprout,
  X,
} from 'lucide-react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import type { Plant } from '../types/models'
import {
  formatNextCheckLabel,
  formatRelativePast,
  getTodayParis,
} from '../utils/dates'
import { PlantAvatar } from './PlantAvatar'

interface TodayViewProps {
  plants: Plant[]
  photoUrls: Record<string, string>
  showStarterBanner: boolean
  onDismissStarterBanner: () => void
  onSelectPlant: (plant: Plant) => void
  onWatered: (plant: Plant) => void
  onSoilHumid: (plant: Plant) => void
  onReservoirFilled: (plant: Plant) => void
}

export function TodayView({
  plants,
  photoUrls,
  showStarterBanner,
  onDismissStarterBanner,
  onSelectPlant,
  onWatered,
  onSoilHumid,
  onReservoirFilled,
}: TodayViewProps) {
  const today = getTodayParis()
  const activePlants = plants.filter((p) => !p.archived)

  const duePlants = activePlants
    .filter((p) => !p.nextCheckDate || p.nextCheckDate <= today)
    .sort((a, b) => {
      if (!a.nextCheckDate && b.nextCheckDate) return -1
      if (a.nextCheckDate && !b.nextCheckDate) return 1
      if (a.nextCheckDate && b.nextCheckDate) {
        const cmp = a.nextCheckDate.localeCompare(b.nextCheckDate)
        if (cmp !== 0) return cmp
      }
      return a.name.localeCompare(b.name, 'fr')
    })

  const upcomingPlants = activePlants
    .filter((p) => p.nextCheckDate && p.nextCheckDate > today)
    .sort((a, b) => {
      const cmp = (a.nextCheckDate ?? '').localeCompare(b.nextCheckDate ?? '')
      return cmp !== 0 ? cmp : a.name.localeCompare(b.name, 'fr')
    })

  const renderPlantCard = (plant: Plant, isDueSection: boolean) => {
    const status = formatNextCheckLabel(plant.nextCheckDate, today)
    const photoUrl = plant.photoId ? photoUrls[plant.photoId] ?? null : null

    const lastWateredText = plant.lastWateredDate
      ? `Dernier arrosage : ${formatRelativePast(plant.lastWateredDate, today)}`
      : 'Dernier arrosage inconnu'

    const lastReservoirText =
      plant.wateringMode === 'reservoir' && plant.lastReservoirFillDate
        ? `Réserve remplie : ${formatRelativePast(plant.lastReservoirFillDate, today)}`
        : null

    return (
      <article
        key={plant.id}
        className={`card today-card ${isDueSection ? 'card-due' : ''}`}
      >
        <div className="plant-card-top">
          <button
            type="button"
            className="plant-card-trigger"
            onClick={() => onSelectPlant(plant)}
          >
            <PlantAvatar
              photoUrl={photoUrl}
              name={plant.name}
              artwork={getArtworkKeyForPlant(plant)}
              size={60}
            />
            <div className="plant-info">
              <div className="plant-name-row">
                <h3 className="plant-name">{plant.name}</h3>
              </div>

              <div className="meta-row">
                <span
                  className={`chip ${status.isDue ? 'chip-due' : 'chip-green'}`}
                >
                  {status.label}
                </span>
                <span
                  className={`chip ${plant.location ? '' : 'chip-muted'}`}
                >
                  <MapPin size={12} />
                  {plant.location || 'Emplacement à définir'}
                </span>
                {plant.wateringMode === 'reservoir' ? (
                  <span className="chip chip-teal">Pot à réserve</span>
                ) : null}
              </div>

              <p className="last-watered-line">
                <span>{lastWateredText}</span>
                {lastReservoirText ? <span>{lastReservoirText}</span> : null}
              </p>
            </div>
          </button>
        </div>

        <div className="criteria-box">
          <span className="criteria-label">Critère à vérifier</span>
          {plant.wateringCriteria || 'Vérifier l’humidité du terreau au toucher.'}
        </div>

        <div className="card-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onWatered(plant)}
          >
            <Droplets size={16} />
            Arrosée
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onSoilHumid(plant)}
          >
            <Sprout size={16} />
            Terreau encore humide
          </button>
          {plant.wateringMode === 'reservoir' ? (
            <button
              type="button"
              className="btn btn-teal card-actions-full"
              onClick={() => onReservoirFilled(plant)}
            >
              <GlassWater size={16} />
              Réserve remplie
            </button>
          ) : null}
        </div>
      </article>
    )
  }

  return (
    <>
      {showStarterBanner ? (
        <div className="info-banner" role="note">
          <p>
            <strong>Points de départ :</strong> les 5 fiches préchargées et leurs
            consignes sont modifiables selon votre appartement. Les rappels
            servent à vérifier le terreau, jamais à arroser automatiquement.
          </p>
          <button
            type="button"
            className="info-banner-close"
            onClick={onDismissStarterBanner}
            aria-label="Masquer le conseil"
          >
            <X size={16} />
          </button>
        </div>
      ) : null}

      <section className="section-block" aria-labelledby="due-heading">
        <div className="section-header">
          <h2 id="due-heading" className="section-title">
            Terreau à vérifier
            <span
              className={`count-pill ${duePlants.length > 0 ? 'attention' : ''}`}
            >
              {duePlants.length}
            </span>
          </h2>
        </div>

        {duePlants.length === 0 ? (
          <div className="empty-state">
            <CheckCircle2
              size={28}
              color="var(--green)"
              style={{ marginBottom: 6 }}
            />
            <h3>Tout est vérifié pour aujourd’hui</h3>
            <p>
              {activePlants.length === 0
                ? 'Ajoutez votre première plante dans l’onglet Plantes.'
                : 'Aucune plante à contrôler aujourd’hui. Les prochaines vérifications apparaissent ci-dessous.'}
            </p>
          </div>
        ) : (
          <div className="cards-grid">
            {duePlants.map((plant) => renderPlantCard(plant, true))}
          </div>
        )}
      </section>

      {upcomingPlants.length > 0 ? (
        <section className="section-block" aria-labelledby="upcoming-heading">
          <div className="section-header">
            <h2 id="upcoming-heading" className="section-title">
              Prochaines vérifications
              <span className="count-pill">{upcomingPlants.length}</span>
            </h2>
          </div>

          <div className="cards-grid">
            {upcomingPlants.map((plant) => renderPlantCard(plant, false))}
          </div>
        </section>
      ) : null}
    </>
  )
}
