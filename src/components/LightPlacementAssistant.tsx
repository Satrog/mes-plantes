import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Cloud,
  MapPin,
  Sun,
  SunMedium,
  XCircle,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { getArtworkKeyForPlant, type GaugeLevel } from '../data/careGuides'
import type { Plant } from '../types/models'
import {
  evaluateLightPlacement,
  ROOM_LIGHT_OPTIONS,
  type PlacementEntry,
} from '../utils/lightPlacement'
import { PlantAvatar } from './PlantAvatar'

interface LightPlacementAssistantProps {
  plants: Plant[]
  photoUrls?: Record<string, string>
  onSelectPlant?: (plant: Plant) => void
}

function renderLightIcon(level: GaugeLevel) {
  if (level === 1) return <Cloud size={17} aria-hidden="true" />
  if (level === 2) return <SunMedium size={17} aria-hidden="true" />
  return <Sun size={17} aria-hidden="true" />
}

export function LightPlacementAssistant({
  plants,
  photoUrls = {},
  onSelectPlant,
}: LightPlacementAssistantProps) {
  const [selectedLight, setSelectedLight] = useState<GaugeLevel>(2)

  const activePlants = useMemo(
    () => plants.filter((p) => !p.archived),
    [plants],
  )
  const groups = useMemo(
    () => evaluateLightPlacement(activePlants, selectedLight),
    [activePlants, selectedLight],
  )
  const selectedOption =
    ROOM_LIGHT_OPTIONS.find((opt) => opt.level === selectedLight) ??
    ROOM_LIGHT_OPTIONS[1]

  const renderGroup = (
    key: 'ideal' | 'caution' | 'avoid',
    title: string,
    entries: PlacementEntry[],
  ) => {
    if (entries.length === 0) return null

    const Icon =
      key === 'ideal'
        ? CheckCircle2
        : key === 'caution'
          ? AlertTriangle
          : XCircle

    return (
      <div className={`placement-group placement-group-${key}`}>
        <div className="placement-group-head">
          <span className="placement-group-title">
            <Icon size={15} aria-hidden="true" />
            {title}
          </span>
          <span className="placement-group-count">{entries.length}</span>
        </div>

        <div className="placement-list">
          {entries.map(({ plant, tip }) => {
            const photoUrl = plant.photoId
              ? (photoUrls[plant.photoId] ?? null)
              : null

            const content = (
              <>
                <PlantAvatar
                  photoUrl={photoUrl}
                  name={plant.name}
                  artwork={getArtworkKeyForPlant(plant)}
                  size={34}
                />
                <span className="placement-item-body">
                  <span className="placement-item-top">
                    <span className="placement-item-name">{plant.name}</span>
                    {plant.location ? (
                      <span className="placement-item-room">
                        <MapPin size={11} aria-hidden="true" />
                        {plant.location}
                      </span>
                    ) : null}
                  </span>
                  <span className="placement-item-tip">{tip}</span>
                </span>
                {onSelectPlant ? (
                  <ChevronRight
                    size={15}
                    className="placement-item-chevron"
                    aria-hidden="true"
                  />
                ) : null}
              </>
            )

            return onSelectPlant ? (
              <button
                key={plant.id}
                type="button"
                className="placement-item placement-item-btn"
                onClick={() => onSelectPlant(plant)}
              >
                {content}
              </button>
            ) : (
              <div key={plant.id} className="placement-item">
                {content}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <section
      className="placement-assistant"
      aria-labelledby="placement-assistant-heading"
    >
      <div className="placement-head">
        <span className="placement-head-icon" aria-hidden="true">
          <SunMedium size={18} />
        </span>
        <div>
          <h3 id="placement-assistant-heading" className="placement-title">
            Où placer mes plantes ?
          </h3>
          <p className="placement-sub">
            Choisissez la lumière d’un coin de votre appartement pour voir
            instantanément quelles plantes s’y plairont.
          </p>
        </div>
      </div>

      <div
        className="placement-light-picker"
        role="group"
        aria-label="Niveau de lumière de l’emplacement"
      >
        {ROOM_LIGHT_OPTIONS.map((option) => {
          const active = option.level === selectedLight
          return (
            <button
              key={option.level}
              type="button"
              className={`placement-light-btn ${active ? 'active' : ''}`}
              aria-pressed={active}
              onClick={() => setSelectedLight(option.level)}
            >
              <span className="placement-light-icon">
                {renderLightIcon(option.level)}
              </span>
              <span className="placement-light-label">{option.shortLabel}</span>
            </button>
          )
        })}
      </div>

      <p className="placement-hint" role="status" aria-live="polite">
        <strong>{selectedOption.label} :</strong> {selectedOption.hint}
      </p>

      {activePlants.length === 0 ? (
        <p className="placement-empty">
          Ajoutez vos plantes dans l’herbier pour obtenir des recommandations de
          placement personnalisées.
        </p>
      ) : (
        <div className="placement-results">
          {renderGroup('ideal', 'Idéal ici', groups.ideal)}
          {renderGroup('caution', 'Acceptable avec précaution', groups.caution)}
          {renderGroup('avoid', 'À éviter ici', groups.avoid)}
        </div>
      )}
    </section>
  )
}
