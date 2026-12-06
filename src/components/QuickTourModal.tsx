import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  GlassWater,
  MapPin,
  RotateCcw,
  Sprout,
} from 'lucide-react'
import { useState } from 'react'
import { getArtworkKeyForPlant, getCareGuideForPlant } from '../data/careGuides'
import type { Plant } from '../types/models'
import { formatNextCheckLabel, formatRelativePast } from '../utils/dates'
import { BottomSheet } from './BottomSheet'
import { PlantAvatar } from './PlantAvatar'
import { PlantQuickGauges } from './PlantQuickGauges'

interface QuickTourModalProps {
  open: boolean
  duePlants: Plant[]
  today: string
  photoUrls: Record<string, string>
  onClose: () => void
  onWatered: (plant: Plant) => void
  onQuickHumid?: (plant: Plant) => void
  onSoilHumid: (plant: Plant) => void
  onReservoirFilled: (plant: Plant) => void
}

export function QuickTourModal({
  open,
  duePlants,
  today,
  photoUrls,
  onClose,
  onWatered,
  onQuickHumid,
  onSoilHumid,
  onReservoirFilled,
}: QuickTourModalProps) {
  const [skippedIds, setSkippedIds] = useState<string[]>([])
  const [initialTotal] = useState(() => duePlants.length)

  if (!open) return null

  const remainingPlants = duePlants.filter((p) => !skippedIds.includes(p.id))
  const currentPlant = remainingPlants[0] ?? null

  const effectiveTotal = Math.max(
    initialTotal,
    duePlants.length,
    remainingPlants.length,
  )
  const processedCount = Math.max(0, effectiveTotal - remainingPlants.length)
  const skippedStillDueCount = duePlants.filter((p) =>
    skippedIds.includes(p.id),
  ).length
  const verifiedCount = Math.max(0, processedCount - skippedStillDueCount)

  const stepNumber = currentPlant
    ? Math.min(effectiveTotal, processedCount + 1)
    : effectiveTotal
  const progressPercent =
    effectiveTotal > 0
      ? currentPlant
        ? Math.round((processedCount / effectiveTotal) * 100)
        : 100
      : 100

  const handleSkip = (plantId: string) => {
    setSkippedIds((prev) => (prev.includes(plantId) ? prev : [...prev, plantId]))
  }

  return (
    <BottomSheet open={open} title="Tournée express" onClose={onClose}>
      <div className="quick-tour-progress">
        <div className="quick-tour-progress-head">
          <span className="quick-tour-progress-label">
            {currentPlant
              ? 'Vérification en cours'
              : 'Toutes les plantes parcourues'}
          </span>
          <strong className="quick-tour-progress-count">
            {stepNumber} / {effectiveTotal}
          </strong>
        </div>
        <div
          className="quick-tour-progress-track"
          role="progressbar"
          aria-label="Progression de la tournée express"
          aria-valuenow={processedCount}
          aria-valuemin={0}
          aria-valuemax={effectiveTotal}
        >
          <div
            className={`quick-tour-progress-fill ${currentPlant ? '' : 'is-complete'}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {currentPlant ? (
        (() => {
          const photoUrl = currentPlant.photoId
            ? (photoUrls[currentPlant.photoId] ?? null)
            : null
          const status = formatNextCheckLabel(currentPlant.nextCheckDate, today)
          const guide = getCareGuideForPlant(currentPlant)
          const criteriaText =
            currentPlant.wateringCriteria?.trim() ||
            guide.soilDryCue ||
            'Vérifier l’humidité du terreau au toucher.'
          const lastWateredText = currentPlant.lastWateredDate
            ? `Dernier arrosage : ${formatRelativePast(currentPlant.lastWateredDate, today)}`
            : 'Dernier arrosage inconnu'

          return (
            <div className="quick-tour-stage">
              <div className="quick-tour-identity">
                <PlantAvatar
                  photoUrl={photoUrl}
                  name={currentPlant.name}
                  artwork={getArtworkKeyForPlant(currentPlant)}
                  size={72}
                />
                <div className="quick-tour-identity-body">
                  <h3 className="quick-tour-name">{currentPlant.name}</h3>
                  <div className="quick-tour-meta">
                    <span className="chip chip-due">{status.label}</span>
                    <span
                      className={`chip ${currentPlant.location ? '' : 'chip-muted'}`}
                    >
                      <MapPin size={12} aria-hidden="true" />
                      {currentPlant.location || 'Pièce à définir'}
                    </span>
                    {currentPlant.wateringMode === 'reservoir' ? (
                      <span className="chip chip-teal">Pot à réserve</span>
                    ) : null}
                  </div>
                  <div className="quick-tour-gauges-row">
                    <PlantQuickGauges plant={currentPlant} variant="micro" />
                    <span className="quick-tour-last-watered">
                      {lastWateredText}
                    </span>
                  </div>
                </div>
              </div>

              <div className="quick-tour-criteria" role="note">
                <div className="quick-tour-criteria-head">
                  <span className="quick-tour-criteria-label">
                    Critère terreau
                  </span>
                  {guide.soilDryCue ? (
                    <span className="quick-tour-dry-cue">{guide.soilDryCue}</span>
                  ) : null}
                </div>
                <p className="quick-tour-criteria-text">{criteriaText}</p>
              </div>

              <div className="quick-tour-primary-actions">
                <button
                  type="button"
                  className="btn btn-primary quick-tour-thumb-btn"
                  onClick={() => onWatered(currentPlant)}
                >
                  <Droplets size={18} aria-hidden="true" />
                  Arrosée
                </button>

                <button
                  type="button"
                  className="btn btn-secondary quick-tour-thumb-btn"
                  onClick={() =>
                    onQuickHumid
                      ? onQuickHumid(currentPlant)
                      : onSoilHumid(currentPlant)
                  }
                >
                  <Sprout size={18} aria-hidden="true" />
                  Humide +2 j
                </button>

                {currentPlant.wateringMode === 'reservoir' ? (
                  <button
                    type="button"
                    className="btn btn-teal quick-tour-thumb-btn quick-tour-thumb-full"
                    onClick={() => onReservoirFilled(currentPlant)}
                  >
                    <GlassWater size={18} aria-hidden="true" />
                    Réserve remplie
                  </button>
                ) : null}
              </div>

              <div className="quick-tour-secondary-actions">
                <button
                  type="button"
                  className="quick-tour-subtle-btn"
                  onClick={() => onSoilHumid(currentPlant)}
                >
                  <Clock size={14} aria-hidden="true" />
                  Autre délai
                </button>

                <button
                  type="button"
                  className="quick-tour-subtle-btn"
                  onClick={() => handleSkip(currentPlant.id)}
                >
                  Passer
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          )
        })()
      ) : (
        <div className="quick-tour-done" role="status" aria-live="polite">
          <div className="quick-tour-done-icon" aria-hidden="true">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="quick-tour-done-title">Tournée terminée ✓</h3>
          <p className="quick-tour-done-text">
            {skippedStillDueCount === 0
              ? 'Toutes vos plantes du jour ont été vérifiées. Vos prochains rappels sont à jour.'
              : `${verifiedCount} plante${verifiedCount > 1 ? 's' : ''} vérifiée${verifiedCount > 1 ? 's' : ''} · ${skippedStillDueCount} passée${skippedStillDueCount > 1 ? 's' : ''} pour plus tard.`}
          </p>

          <div className="quick-tour-done-actions">
            {skippedStillDueCount > 0 ? (
              <button
                type="button"
                className="btn btn-secondary quick-tour-thumb-btn"
                onClick={() => setSkippedIds([])}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Revoir les {skippedStillDueCount} passée
                {skippedStillDueCount > 1 ? 's' : ''}
              </button>
            ) : null}

            <button
              type="button"
              className="btn btn-primary quick-tour-thumb-btn"
              onClick={onClose}
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </BottomSheet>
  )
}
