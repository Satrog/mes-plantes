import {
  CheckCircle2,
  Droplets,
  GlassWater,
  MapPin,
  Sprout,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import type { Plant } from '../types/models'
import {
  diffDays,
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
  const [justWateredId, setJustWateredId] = useState<string | null>(null)
  const pulseTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current)
      }
    }
  }, [])

  const triggerWaterPulse = (plantId: string) => {
    setJustWateredId(plantId)
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current)
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setJustWateredId(null)
    }, 950)
  }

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

  const renderDueCard = (plant: Plant) => {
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
      <article key={plant.id} className="card today-card card-due">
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
                  <MapPin size={12} aria-hidden="true" />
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
            onClick={() => {
              triggerWaterPulse(plant.id)
              onWatered(plant)
            }}
          >
            <Droplets size={16} aria-hidden="true" />
            Arrosée
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onSoilHumid(plant)}
          >
            <Sprout size={16} aria-hidden="true" />
            Terreau encore humide
          </button>
          {plant.wateringMode === 'reservoir' ? (
            <button
              type="button"
              className="btn btn-teal card-actions-full"
              onClick={() => {
                triggerWaterPulse(plant.id)
                onReservoirFilled(plant)
              }}
            >
              <GlassWater size={16} aria-hidden="true" />
              Réserve remplie
            </button>
          ) : null}
        </div>
      </article>
    )
  }

  const renderUpcomingRow = (plant: Plant) => {
    const photoUrl = plant.photoId ? photoUrls[plant.photoId] ?? null : null
    const daysUntil = plant.nextCheckDate
      ? Math.max(1, diffDays(today, plant.nextCheckDate))
      : 1

    return (
      <button
        key={plant.id}
        type="button"
        className={`upcoming-row ${justWateredId === plant.id ? 'just-watered' : ''}`}
        onClick={() => onSelectPlant(plant)}
      >
        <PlantAvatar
          photoUrl={photoUrl}
          name={plant.name}
          artwork={getArtworkKeyForPlant(plant)}
          size={44}
        />
        <span className="upcoming-row-main">
          <span className="upcoming-row-name">{plant.name}</span>
          {plant.location ? (
            <span className="upcoming-row-location">
              <MapPin size={12} aria-hidden="true" />
              {plant.location}
            </span>
          ) : null}
        </span>
        <span className="chip chip-green upcoming-row-pill">
          Dans {daysUntil} j
        </span>
      </button>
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
            <X size={16} aria-hidden="true" />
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
              aria-hidden="true"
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
            {duePlants.map((plant) => renderDueCard(plant))}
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

          <div className="upcoming-list">
            {upcomingPlants.map((plant) => renderUpcomingRow(plant))}
          </div>
        </section>
      ) : null}
    </>
  )
}
